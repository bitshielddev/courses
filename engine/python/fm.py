"""Runs Gherkin projects for Python compiler courses (engine/python/).

The worker writes the learner's files into a fresh work directory, then runs one entry script
that uses this module. A run cell calls main(); a challenge's test program calls behave(),
pickles() and the rest from its tests, and case() to report each test.

Everything runs in one interpreter for the life of the page, so before each behave run,
reset() puts back what a fresh process would have: behave's step registry and matchers, the
learner's modules, the environment and the import caches. Without it, a second run reuses the
first run's step functions (behave keeps an existing definition with the same pattern and
location) and results go stale.
"""

import contextlib
import importlib
import io
import os
import re
import sys
import traceback

WORK = os.path.realpath(os.getcwd())
_ENV = dict(os.environ)
sys.dont_write_bytecode = True

__all__ = [
    "Run", "Scenario", "Step", "behave", "document", "pickles", "parse_error", "pytest", "python",
    "read", "reset", "case", "main", "WORK",
]


# ---------- Resetting between runs ----------

def _ours(module):
    path = getattr(module, "__file__", None) or ""
    path = os.path.realpath(path) if path else ""
    return path.startswith(WORK + os.sep) or path == WORK


def reset():
    """Forget everything a previous run left behind."""
    for name in [name for name, module in list(sys.modules.items()) if name != "__main__" and _ours(module)]:
        del sys.modules[name]
    os.environ.clear()
    os.environ.update(_ENV)
    os.chdir(WORK)
    if WORK not in sys.path:
        sys.path.insert(0, WORK)
    importlib.invalidate_caches()
    if "behave" in sys.modules:
        import behave.runner
        import behave.matchers
        # The decorators in behave and in step modules are bound to this one registry object.
        registry = behave.runner.the_step_registry
        registry.clear()
        behave.matchers.get_step_matcher_factory().reset()
        # behave's main() puts a new, unused registry in behave.step_registry.registry, and the
        # steps formatters (steps.catalog, …) read that name when they are first imported. Point
        # it, and them, back at the registry the decorators fill.
        import behave.step_registry
        behave.step_registry.registry = registry
        steps_formatters = sys.modules.get("behave.formatter.steps")
        if steps_formatters is not None:
            steps_formatters.registry = registry
    # pytest-bdd keeps parsed features by path; a later run with a different file at the same
    # path would get the old one.
    pytest_bdd_features = sys.modules.get("pytest_bdd.feature")
    if pytest_bdd_features is not None and isinstance(getattr(pytest_bdd_features, "features", None), dict):
        pytest_bdd_features.features.clear()


# ---------- behave ----------

def _status(value):
    return getattr(value, "name", None) or str(value or "untested")


class Step:
    """One step as behave ran it: keyword, text, status and any error."""

    def __init__(self, step):
        self.keyword = step.keyword
        self.name = step.name
        self.step_type = step.step_type
        self.status = _status(step.status)
        self.error = str(step.error_message or "")
        self.location = str(step.location)
        self.table = [list(step.table.headings)] + [list(row.cells) for row in step.table.rows] if step.table else None
        self.text_argument = step.text

    @property
    def text(self):
        return f"{self.keyword} {self.name}"

    def __repr__(self):
        return f"<Step {self.text!r} {self.status}>"


class Scenario:
    """One scenario (or one row of an outline) as behave ran it. steps include the background's."""

    def __init__(self, scenario, feature):
        self.name = scenario.name
        self.status = _status(scenario.status)
        self.tags = ["@" + tag for tag in scenario.effective_tags]
        self.keyword = scenario.keyword
        self.location = str(scenario.location)
        self.feature = feature
        self.rule = scenario.rule.name if getattr(scenario, "rule", None) else None
        self.steps = [Step(step) for step in scenario.all_steps]

    def __repr__(self):
        return f"<Scenario {self.name!r} {self.status}>"


class Run:
    """The outcome of one behave run."""

    def __init__(self, code, output, errors, features):
        self.code = code
        self.output = output
        self.errors = errors
        self.features = [feature.name for feature in features]
        self.scenarios = [Scenario(scenario, feature.name) for feature in features for scenario in feature.walk_scenarios()]
        # A run that failed before any scenario started: a file did not parse, or a steps module
        # or environment.py did not load.
        self.stage = "compile" if code != 0 and not self.scenarios else "run"

    def _named(self, status):
        return [scenario.name for scenario in self.scenarios if scenario.status == status]

    passed = property(lambda self: self._named("passed"))
    failed = property(lambda self: self._named("failed"))
    errored = property(lambda self: self._named("error"))
    skipped = property(lambda self: self._named("skipped"))

    @property
    def undefined(self):
        return [step.text for scenario in self.scenarios for step in scenario.steps if step.status == "undefined"]

    @property
    def names(self):
        return [scenario.name for scenario in self.scenarios]

    @property
    def ok(self):
        """Every scenario ran and passed, and nothing was undefined."""
        return self.code == 0 and self.stage == "run" and not self.undefined and all(
            scenario.status in ("passed", "skipped") for scenario in self.scenarios)

    def scenario(self, name):
        for scenario in self.scenarios:
            if scenario.name == name:
                return scenario
        raise KeyError(f"no scenario called {name!r}; the run had {self.names}")

    def status(self, name):
        return self.scenario(name).status

    def why(self):
        """A short account of what went wrong, for a test's failure message."""
        if self.stage == "compile":
            return _last_lines(self.errors or self.output, 6)
        parts = []
        for scenario in self.scenarios:
            if scenario.status in ("failed", "error"):
                bad = next((step for step in scenario.steps if step.status in ("failed", "undefined", "error")), None)
                detail = f" at “{bad.text}” ({bad.status})" if bad else ""
                message = f": {_first_line(bad.error)}" if bad and bad.error else ""
                parts.append(f"“{scenario.name}” {scenario.status}{detail}{message}")
        if not self.scenarios:
            parts.append("no scenarios ran")
        return "; ".join(parts) or "the run passed"

    def __repr__(self):
        return f"<Run code={self.code} passed={len(self.passed)} failed={len(self.failed)} errored={len(self.errored)}>"


_collected = []


def _collector():
    """A behave formatter that keeps the features it was given, to read the results from."""
    from behave.formatter.base import Formatter

    class Collector(Formatter):
        name = "fm-collector"
        description = "Keeps the run's features for engine/python/fm.py."

        def feature(self, feature):
            _collected.append(feature)

    return Collector


def _first_line(text):
    lines = [line for line in str(text).splitlines() if line.strip()]
    for line in lines:
        if line.startswith(("AssertionError", "Assertion Failed", "ASSERT FAILED")):
            return line
    return lines[-1] if lines else ""


def _last_lines(text, count):
    lines = [line for line in str(text).splitlines() if line.strip()]
    return "\n".join(lines[-count:])


def _tidy(text):
    # behave 1.3 opens every run with "USING RUNNER: behave.runner:Runner", and its "Took" line
    # is the only part of the output that changes from run to run. Neither is shown.
    text = re.sub(r"^USING RUNNER: [^\n]*\n", "", text, flags=re.M)
    return re.sub(r"^Took \d+min [\d.]+s\n?", "", text, flags=re.M)


def behave(*args, setup=None, env=None, format="plain"):
    """Run behave in the work directory, as `behave <args>` would, and return a Run.

    setup is called after the reset and before behave starts, so a course can change the
    system under test (a faulty variant) for this run only. env adds environment variables.
    """
    reset()
    if env:
        os.environ.update({key: str(value) for key, value in env.items()})
    if setup:
        setup()
    from behave.__main__ import main as behave_main
    from behave.formatter import _registry
    _registry.register_as("fm-collector", _collector())
    _collected.clear()
    args = [str(arg) for arg in args]
    # --steps-catalog replaces behave's formatters with its own, which would write to our /dev/null.
    # It is short for these options, which keep their place after ours.
    if "--steps-catalog" in args:
        index = args.index("--steps-catalog")
        args[index:index + 1] = ["-f", "steps.catalog", "--dry-run", "--no-summary"]
    argv = ["--no-color", "--no-timings", "-f", "fm-collector", "-o", os.devnull]
    # behave pairs each -o with a -f in order, so a run that names its own formatters gets none of ours.
    if format and not any(arg in ("-f", "--format") or arg.startswith("--format=") for arg in args):
        argv += ["-f", format]
    argv += args
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        try:
            code = behave_main(argv)
        except SystemExit as stop:
            code = stop.code if isinstance(stop.code, int) else 1
        except Exception:
            traceback.print_exc()
            code = 1
    where = WORK + os.sep
    return Run(code or 0, _tidy(out.getvalue()).replace(where, ""), err.getvalue().replace(where, ""), list(_collected))


# ---------- The reference parser ----------

def read(path):
    with open(os.path.join(WORK, path), encoding="utf-8") as handle:
        return handle.read()


def document(path, text=None):
    """The syntax tree the reference parser (gherkin-official) builds, as a dict."""
    from gherkin.parser import Parser
    source = read(path) if text is None else text
    doc = Parser().parse(source)
    doc["uri"] = path
    return doc


def pickles(path, text=None):
    """The pickles the reference compiler makes from a feature file, as a list of dicts."""
    from gherkin.pickles.compiler import Compiler
    from gherkin.stream.id_generator import IdGenerator
    return Compiler(IdGenerator()).compile(document(path, text))


def parse_error(path, text=None):
    """The reference parser's error message for a file, or None if it parses."""
    from gherkin.errors import CompositeParserException, ParserException
    try:
        document(path, text)
    except CompositeParserException as error:
        return "\n".join(str(item) for item in error.errors)
    except ParserException as error:
        return str(error)
    return None


def _show_pickles(path):
    found = pickles(path)
    lines = []
    for index, pickle in enumerate(found, 1):
        tags = " ".join(tag["name"] for tag in pickle["tags"])
        lines.append(f"Pickle {index}: {pickle['name']}" + (f"   {tags}" if tags else ""))
        for step in pickle["steps"]:
            lines.append(f"  {step.get('type', 'Unknown'):<8} {step['text']}")
            argument = step.get("argument") or {}
            if "dataTable" in argument:
                for row in argument["dataTable"]["rows"]:
                    lines.append("           | " + " | ".join(cell["value"] for cell in row["cells"]) + " |")
            if "docString" in argument:
                media = argument["docString"].get("mediaType")
                lines.append('           """' + (media or ""))
                lines.extend("           " + line for line in argument["docString"]["content"].split("\n"))
                lines.append('           """')
    lines.append(f"{len(found)} pickle{'' if len(found) == 1 else 's'}")
    return "\n".join(lines) + "\n"


def _show_tokens(path):
    from gherkin.token_scanner import TokenScanner
    from gherkin.token_matcher import TokenMatcher
    from gherkin.token_formatter_builder import TokenFormatterBuilder
    from gherkin.parser import Parser
    text = Parser(TokenFormatterBuilder()).parse(TokenScanner(read(path)), TokenMatcher())
    return text if text.endswith("\n") else text + "\n"


def _show_document(path):
    doc = document(path)
    lines = []

    def at(node):
        location = node.get("location") or {}
        return f"line {location.get('line', '?')}"

    def steps(node, indent):
        for step in node.get("steps", []):
            lines.append(f"{indent}Step ({step['keywordType']}) {step['keyword'].strip()} {step['text']}   {at(step)}")

    def scenario_like(child, indent):
        if "background" in child:
            node = child["background"]
            lines.append(f"{indent}Background: {node['name']}   {at(node)}")
            steps(node, indent + "  ")
        elif "scenario" in child:
            node = child["scenario"]
            tags = " ".join(tag["name"] for tag in node.get("tags", []))
            lines.append(f"{indent}{node['keyword']}: {node['name']}   {at(node)}" + (f"   {tags}" if tags else ""))
            steps(node, indent + "  ")
            for block in node.get("examples", []):
                lines.append(f"{indent}  Examples: {block['name']}   {at(block)} ({len(block.get('tableBody', []))} rows)")
        elif "rule" in child:
            node = child["rule"]
            lines.append(f"{indent}Rule: {node['name']}   {at(node)}")
            for inner in node.get("children", []):
                scenario_like(inner, indent + "  ")

    feature = doc.get("feature")
    if feature:
        tags = " ".join(tag["name"] for tag in feature.get("tags", []))
        lines.append(f"Feature: {feature['name']}   {at(feature)}" + (f"   {tags}" if tags else ""))
        if feature.get("description", "").strip():
            lines.append("  (description)")
        for child in feature.get("children", []):
            scenario_like(child, "  ")
    if doc.get("comments"):
        lines.append(f"{len(doc['comments'])} comment{'' if len(doc['comments']) == 1 else 's'}")
    return "\n".join(lines) + "\n"


# ---------- pytest and plain Python ----------

def pytest(*args):
    """Run pytest in the work directory; returns (exit code, output)."""
    reset()
    import pytest as _pytest
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        code = _pytest.main(["-p", "no:cacheprovider", "-q", *[str(arg) for arg in args]])
    return int(code), re.sub(r" in [\d.]+s\b", "", out.getvalue())


def python(path="main.py"):
    """Run a Python file as a script; returns (exit code, stage)."""
    reset()
    import runpy
    try:
        compile(read(path), path, "exec")
    except SyntaxError:
        traceback.print_exc(limit=0)
        return 1, "compile"
    try:
        runpy.run_path(os.path.join(WORK, path), run_name="__main__")
    except SystemExit as stop:
        return (stop.code if isinstance(stop.code, int) else (0 if stop.code is None else 1)), "run"
    except BaseException:
        kind, value, tb = sys.exc_info()
        frames = [frame for frame in traceback.extract_tb(tb) if frame.filename.startswith(WORK)]
        lines = ["Traceback (most recent call last):\n"] + traceback.format_list(frames) + traceback.format_exception_only(kind, value)
        sys.stderr.write("".join(lines).replace(WORK + os.sep, ""))
        return 1, "run"
    return 0, "run"


# ---------- Entry points ----------

def main(options):
    """Run one cell: print what the learner should see; return (exit code, stage)."""
    command = options.get("command") or "behave"
    args = options.get("args") or []
    path = options.get("path") or "features"
    try:
        if command == "behave":
            # Two shorter views for questions: "summary" is behave's four count lines and the
            # lists of failing scenarios, "scenarios" only the line that counts scenarios.
            view = options.get("format", "plain")
            run = behave(*args, format="null" if view in ("summary", "scenarios") else view)
            if run.stage == "compile":
                # A file that did not parse or load: behave prints why on stdout. It is an error.
                sys.stderr.write(run.output + run.errors)
            elif view == "scenarios":
                sys.stdout.write("".join(line + "\n" for line in run.output.splitlines() if re.match(r"^\d+ scenarios? passed", line)))
            elif view == "summary":
                sys.stdout.write(run.output)
            else:
                # behave prints snippets for undefined steps on stderr. They are part of the report.
                sys.stdout.write(run.output + run.errors)
            return run.code, run.stage
        if command in ("pickles", "tokens", "ast"):
            error = parse_error(path)
            if error:
                sys.stderr.write(error + "\n")
                return 1, "compile"
            show = {"pickles": _show_pickles, "tokens": _show_tokens, "ast": _show_document}[command]
            sys.stdout.write(show(path))
            return 0, "run"
        if command == "python":
            return python(path if path != "features" else "main.py")
        if command == "pytest":
            code, output = pytest(*args)
            sys.stdout.write(output)
            return code, "run"
    except Exception:
        traceback.print_exc()
        return 1, "run"
    sys.stderr.write(f"Unknown command {command!r}\n")
    return 1, "run"




def case(index, body, marker):
    """Run one test of a challenge and report it on stdout with the marker lines the driver reads."""
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            body()
        passed = True
        message = None
    except AssertionError as error:
        passed = False
        message = str(error) or "an assertion failed"
    except Exception as error:
        passed = False
        message = f"{type(error).__name__}: {error}"
        frames = [frame for frame in traceback.extract_tb(error.__traceback__) if frame.filename.startswith(WORK + os.sep)]
        if frames:
            message += f" (line {frames[-1].lineno} of {frames[-1].filename[len(WORK) + 1:]})"
    if message:
        escaped = message.replace("\\", "\\\\").replace("\n", "\\n").replace("\r", "")
        sys.stdout.write(f"\n{marker} F {index} {escaped}\n")
    sys.stdout.write(f"\n{marker} R {index} {int(passed)}\n")
