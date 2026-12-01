"""Helpers for the course's challenge tests. Every test program starts with `from checks import *`.

The four kinds of test the course uses:

    must_run()                         the learner's features pass against the real café
    must_catch("limit-3")              ...and fail against a café with one planted fault
    must_have_same_pickles(old_text)   a refactored file compiles to the same test cases
    scenarios(), steps(), rules()      facts about the parsed file, for shape and wording

Each takes an optional path; without one, it uses the learner's feature files (every
.feature file under features/).
"""

import glob
import os
from dataclasses import replace
from datetime import time

import fm
from fm import behave, document, parse_error, pickles, read

# name: (what is wrong with this café, the rule-book change that makes it so)
FAULTS = {
    "any-bench": ("an item can be booked at any bench with a free slot", {"match_bench_to_item": False}),
    "limit-1": ("a visitor can hold only 1 booking", {"booking_limit": 1}),
    "limit-3": ("a visitor can hold 3 bookings", {"booking_limit": 3}),
    "no-limit": ("there is no limit on bookings", {"booking_limit": 99}),
    "limit-per-bench": ("the limit is counted for each bench separately", {"limit_per_bench": True}),
    "cancelled-count": ("cancelled bookings still count towards the limit", {"cancelled_bookings_count": True}),
    "opens-13": ("booking opens 13 days before the session", {"opens_days_before": 13}),
    "opens-15": ("booking opens 15 days before the session", {"opens_days_before": 15}),
    "closes-17": ("booking closes at 17:00 the day before", {"closes_at": time(17, 0)}),
    "closes-19": ("booking closes at 19:00 the day before", {"closes_at": time(19, 0)}),
    "closes-1801": ("booking closes at 18:01 the day before", {"closes_at": time(18, 1)}),
    "change-1h": ("bookings can be changed up to 1 hour before the slot", {"change_hours_before": 1}),
    "change-3h": ("bookings can be changed only up to 3 hours before the slot", {"change_hours_before": 3}),
    "offer-12h": ("an offered slot is held for 12 hours", {"offer_hours": 12}),
    "offer-48h": ("an offered slot is held for 48 hours", {"offer_hours": 48}),
    "offer-to-last": ("a freed slot is offered to the last visitor on the waiting list", {"offer_to_first": False}),
    "no-show-5": ("a visitor is a no-show 5 minutes after the slot starts", {"no_show_minutes": 5}),
    "no-show-15": ("a visitor is a no-show 15 minutes after the slot starts", {"no_show_minutes": 15}),
    "no-show-keeps-slot": ("a no-show's slot is not released", {"release_no_show_slot": False}),
    "walk-ins-first": ("walk-ins are seen before checked-in booked visitors", {"booked_before_walk_ins": False}),
    "walk-ins-by-name": ("walk-ins are seen in order of name, not arrival", {"walk_ins_in_arrival_order": False}),
    "no-room": ("the confirmation leaves out the room", {"confirmation_lines": ("Time", "Item")}),
    "no-time": ("the confirmation leaves out the time", {"confirmation_lines": ("Room", "Item")}),
    "no-item": ("the confirmation leaves out the item", {"confirmation_lines": ("Time", "Room")}),
    "no-safety-test": ("a mains item can be recorded as fixed without a safety test", {"safety_test_required": False}),
    "door-list-unsorted": ("the door list is in the order bookings were made", {"door_list_in_slot_order": False}),
    "strikes-1": ("one no-show blocks the next booking", {"no_show_sessions": 1}),
    "strikes-3": ("it takes three no-shows in a row to block a booking", {"no_show_sessions": 3}),
    "strikes-any": ("any two no-shows block a booking, not only two in a row", {"no_shows_in_a_row": False}),
}


def fault(name):
    """A setup function that puts one faulty rule in place for a run."""
    if name not in FAULTS:
        raise KeyError(f"no fault called {name!r}")
    overrides = FAULTS[name][1]

    def setup():
        import cafe.rules
        cafe.rules.RULES = replace(cafe.rules.Rules(), **overrides)

    return setup


def run(*args, fault_name=None, env=None, format="plain"):
    """Run behave on the learner's features (or on the paths in args), with an optional fault."""
    return behave(*args, setup=fault(fault_name) if fault_name else None, env=env, format=format)


def must_run(*args, env=None, message=None):
    """Assert that the features pass against the real café, with every step defined."""
    result = run(*args, env=env)
    if not result.scenarios and result.stage == "run":
        raise AssertionError(message or "no scenarios ran")
    assert result.ok, message or result.why()
    return result


def failing(fault_name, *args, env=None):
    """The scenarios that fail against a faulty café. A scenario stopped by an undefined step
    is not counted: it checked nothing."""
    result = run(*args, fault_name=fault_name, env=env)
    return [
        scenario.name for scenario in result.scenarios
        if scenario.status in ("failed", "error") and not any(step.status == "undefined" for step in scenario.steps)
    ]


def catches(fault_name, *args, env=None):
    """True if the features pass against the real café and some scenario fails against the faulty one."""
    return run(*args, env=env).ok and bool(failing(fault_name, *args, env=env))


def must_catch(fault_name, *args, env=None, message=None):
    """Assert that the features pass against the real café and fail against one with a planted fault."""
    clean = run(*args, env=env)
    assert clean.ok, f"The examples must pass against the real café before they can show that they catch a mistake: {clean.why()}"
    what = FAULTS[fault_name][0]
    assert failing(fault_name, *args, env=env), message or f"Every example still passes against a café where {what}. Add an example that would fail there."


def must_not_catch(fault_name, *args, env=None, message=None):
    assert not failing(fault_name, *args, env=env), message or f"An example fails against a café where {FAULTS[fault_name][0]}, which this example should not depend on."


# ---------- The learner's files ----------

def features():
    """The learner's feature files: every .feature under features/, sorted."""
    return sorted(os.path.relpath(path, fm.WORK) for path in glob.glob(os.path.join(fm.WORK, "features", "**", "*.feature"), recursive=True))


def _one(path):
    if path:
        return path
    found = features()
    assert found, "there is no feature file"
    return found[0]


def text(path=None):
    return read(_one(path))


def must_parse(path=None):
    """Assert that the file parses with the reference parser and with behave."""
    path = _one(path)
    error = parse_error(path)
    assert error is None, f"the reference parser rejects it: {error}"
    result = run(path)
    assert result.stage == "run", f"behave rejects it: {result.why()}"


def doc(path=None):
    return document(_one(path))


class Scenario:
    """A scenario or outline from the syntax tree, with the rule it sits under."""

    def __init__(self, node, rule):
        self.node = node
        self.name = node["name"]
        self.keyword = node["keyword"]
        self.tags = [tag["name"] for tag in node.get("tags", [])]
        self.rule = rule
        self.steps = [Step(step) for step in node.get("steps", [])]
        self.examples = node.get("examples", [])
        self.description = node.get("description", "")

    def kinds(self):
        """The keyword types of the steps: Context, Action, Outcome, Conjunction, Unknown."""
        return [step.kind for step in self.steps]

    def actions(self):
        """The steps that are actions, counting And and But after a When."""
        return [step for step, kind in zip(self.steps, _effective(self.kinds())) if kind == "Action"]

    def outcomes(self):
        return [step for step, kind in zip(self.steps, _effective(self.kinds())) if kind == "Outcome"]

    def contexts(self):
        return [step for step, kind in zip(self.steps, _effective(self.kinds())) if kind == "Context"]

    def __repr__(self):
        return f"<Scenario {self.name!r} under {self.rule!r}>"


class Step:
    def __init__(self, node):
        self.keyword = node["keyword"].strip()
        self.kind = node["keywordType"]
        self.text = node["text"]
        self.table = [[cell["value"] for cell in row["cells"]] for row in node["dataTable"]["rows"]] if node.get("dataTable") else None
        self.doc_string = node["docString"]["content"] if node.get("docString") else None
        self.media_type = node["docString"].get("mediaType") if node.get("docString") else None
        self.line = node["location"]["line"]

    def __repr__(self):
        return f"<Step {self.keyword} {self.text!r}>"


def _effective(kinds):
    """And and But take the type of the step before them."""
    result, last = [], "Unknown"
    for kind in kinds:
        if kind in ("Conjunction", "Unknown"):
            result.append(last)
        else:
            result.append(kind)
            last = kind
    return result


def scenarios(path=None):
    """Every scenario and outline in the file, in order, with the name of its rule (or None)."""
    found = []
    feature = doc(path).get("feature") or {}
    for child in feature.get("children", []):
        if "scenario" in child:
            found.append(Scenario(child["scenario"], None))
        if "rule" in child:
            for inner in child["rule"].get("children", []):
                if "scenario" in inner:
                    found.append(Scenario(inner["scenario"], child["rule"]["name"]))
    return found


def scenario(name, path=None):
    for item in scenarios(path):
        if item.name == name:
            return item
    raise AssertionError(f"there is no scenario called {name!r}; the file has {[s.name for s in scenarios(path)]}")


def rules(path=None):
    """{rule name: [names of its examples]}, in order."""
    found = {}
    feature = doc(path).get("feature") or {}
    for child in feature.get("children", []):
        if "rule" in child:
            found[child["rule"]["name"]] = [inner["scenario"]["name"] for inner in child["rule"].get("children", []) if "scenario" in inner]
    return found


def backgrounds(path=None):
    """[(rule name or None, [step texts])] for each background in the file."""
    found = []
    feature = doc(path).get("feature") or {}
    for child in feature.get("children", []):
        if "background" in child:
            found.append((None, [step["text"] for step in child["background"]["steps"]]))
        if "rule" in child:
            for inner in child["rule"].get("children", []):
                if "background" in inner:
                    found.append((child["rule"]["name"], [step["text"] for step in inner["background"]["steps"]]))
    return found


def feature_node(path=None):
    return doc(path).get("feature") or {}


def steps(path=None):
    """Every step in the file (backgrounds included), as Step objects."""
    found = []
    feature = feature_node(path)

    def take(node):
        found.extend(Step(step) for step in node.get("steps", []))

    for child in feature.get("children", []):
        for key in ("background", "scenario"):
            if key in child:
                take(child[key])
        if "rule" in child:
            for inner in child["rule"].get("children", []):
                for key in ("background", "scenario"):
                    if key in inner:
                        take(inner[key])
    return found


def step_texts(path=None):
    return [step.text for step in steps(path)]


def wording(path=None):
    """The words a reader reads: names, descriptions and step text, in lower case."""
    feature = feature_node(path)
    parts = [feature.get("name", ""), feature.get("description", "")]
    for item in scenarios(path):
        parts += [item.name, item.description] + [step.text for step in item.steps]
    parts += [text for _, texts in backgrounds(path) for text in texts]
    return "\n".join(parts).lower()


def banned(words, path=None):
    """The words from the list that the file uses."""
    import re
    found = wording(path)
    return [word for word in words if re.search(rf"(?<![a-z]){re.escape(word.lower())}(?![a-z])", found)]


# ---------- Pickles ----------

def test_cases(path=None, source=None):
    """The file's pickles, reduced to what runs: (name, tags, [(type, text, argument)])."""
    found = []
    for pickle in pickles(_one(path) if source is None else "inline.feature", source):
        rows = []
        for step in pickle["steps"]:
            argument = step.get("argument") or {}
            if "dataTable" in argument:
                value = tuple(tuple(cell["value"] for cell in row["cells"]) for row in argument["dataTable"]["rows"])
            elif "docString" in argument:
                value = (argument["docString"]["content"], argument["docString"].get("mediaType"))
            else:
                value = None
            rows.append((step.get("type"), step["text"], value))
        found.append((pickle["name"], tuple(sorted(tag["name"] for tag in pickle["tags"])), tuple(rows)))
    return found


def must_have_same_pickles(expected_source, path=None, message=None, names=True):
    """Assert that the file compiles to the same test cases as expected_source.
    With names=False, scenario names may differ."""
    mine = test_cases(path)
    theirs = test_cases(source=expected_source)
    if not names:
        mine = [case[1:] for case in mine]
        theirs = [case[1:] for case in theirs]
    if mine == theirs:
        return
    if len(mine) != len(theirs):
        raise AssertionError(message or f"it compiles to {len(mine)} test cases; the original compiles to {len(theirs)}")
    for index, (a, b) in enumerate(zip(mine, theirs), 1):
        if a != b:
            raise AssertionError(message or f"test case {index} differs:\n  yours:    {a}\n  original: {b}")


__all__ = [name for name in dir() if not name.startswith("_") and name not in ("glob", "os", "replace", "time", "Scenario", "Step")]
