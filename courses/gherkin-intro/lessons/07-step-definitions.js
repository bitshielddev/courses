// Part 4 · Binding steps in Python: lessons 15 and 16.
// From here the learner writes the Python. Cells and challenges use the "bare" project (the café
// and the test helpers, no step definitions, no environment.py), so each bundle carries its own
// read-only environment.py that puts a fresh café on context.cafe before every scenario.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 4 · Binding steps in Python';

  // A fresh café for every scenario, as lesson 3's bundles do.
  const ENV = g`=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`;

  // Test helpers prepended to a test body. probe() runs a feature the learner did not write
  // against their step definitions, then removes it so later tests do not see it.
  const PROBE = g`import pathlib

def probe(source, fault_name=None):
    path = pathlib.Path("features/zz_probe.feature")
    path.write_text(source)
    try:
        return run(str(path), fault_name=fault_name)
    finally:
        path.unlink()

`;

  // definitions() lists the learner's definitions that match a text, from the registry the last
  // run filled: [(definition, {argument name: value})]. Call run() first.
  const DEFS = g`import behave.runner

def definitions(step_type, text):
    registry = behave.runner.the_step_registry
    found = []
    for definition in registry.steps[step_type] + registry.steps["step"]:
        match = definition.match(text)
        if match is not None and type(match).__name__ != "MatchWithError":
            found.append((definition, {argument.name: argument.value for argument in match.arguments}))
    return found

`;

  // The When and Then steps several challenges share, read-only.
  const BOOKING_STEPS = g`=== features/steps/bookings.py (read-only) ===
from behave import when, then

from cafe import Refused


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'step-definitions',
      title: 'Step definitions and matching',
      category: part,
      minutes: 35,
      summary: 'Open the box under the step catalogue: how behave registers step definitions, how it picks one for each step, and the three ways the binding goes wrong.',
      topics: ['The step registry', 'Keyword-typed matching', 'parse fields', 'Undefined and ambiguous steps', 'Four matchers'],
      sections: [
        {
          title: 'The registry',
          body: [
            'Until now every step you wrote matched a definition in the café\'s step catalogue, and lesson 3 showed one being written. From this lesson on you write the Python. This part of the course is about that layer: how behave finds the function for a step, what goes wrong, and how to design the code between the café\'s words and the café.',
            'Before behave runs any scenario, it executes every `.py` file in `features/steps/`, in alphabetical order of file name. Each decorator, such as `@given("…")`, runs as Python reaches its line, and adds one entry to a single **step registry**: the step type, the pattern and the function. Only when every file has loaded does behave start on the features, looking each step up in the registry.',
            'Each steps file below prints a line as it loads. Run it and look at the order.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/outcomes.py ===
from behave import then

print("loading outcomes.py")


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/steps/bookings.py ===
from behave import given, when

from cafe import Refused

print("loading bookings.py")


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)
` + ENV, project: 'bare', expect: "loading bookings.py\nloading outcomes.py\nFeature: Booking a repair\n\n  Rule: A visitor holds at most 2 bookings in one session\n\n    Example: A third booking is refused\n      Given Sam has booked a slot for a lamp ... passed\n      And Sam has booked a slot for a kettle ... passed\n      When Sam books a slot for a toaster ... passed\n      Then the booking is refused because the booking limit is reached ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            'Both files loaded before the feature started, `bookings.py` first because it sorts first, whatever order the editor shows them in. The `Then` lives in `outcomes.py`, a file the feature never mentions. There is one registry for the whole run, so a definition in any steps file serves every feature.',
            'Every function is called `step_impl`. In ordinary Python each `def` rebinds the name and the earlier function is lost. Here that does not matter: the decorator handed the function to the registry before the name was rebound, and behave never looks at the name again. The catalogue gives its functions descriptive names, such as `step_has_booked`, which helps when one turns up in a traceback.',
            { compare: 'pytest finds tests by name: functions called `test_*` in files called `test_*.py`. behave ignores function names and file names alike and goes by the text in the decorator. A step definition is closer to a route in a web framework, where `@app.get("/bookings/{id}")` registers a function for every request whose path fits the pattern.' },
          ],
        },
        {
          title: 'Matching: the type first, then the whole text',
          body: [
            'For each step, behave first works out its **type**: `given`, `when` or `then`. `And` and `But` take the type of the step before them. Then it tries the definitions registered for that type, in the order they were registered, followed by any registered with `@step` (section 7). The first definition whose pattern matches the **whole** step text is the one that runs.',
            'So the keyword is part of the match. A `When` step is never matched by a `@given` definition, however well the text fits:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
=== features/steps/bookings.py ===
from behave import given, then


@given("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds 1 booking")
def step_impl(context, visitor):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == 1, f"{visitor} holds {len(held)} bookings"
` + ENV, project: 'bare', exits: 1 },
            'The definition exists and its pattern fits, and the step is still undefined. The snippet says what behave was looking for: a `@when`.',
            { aside: 'Cucumber ignores the keyword when it matches: one definition serves its text under `Given`, `When` or `Then`. behave and pytest-bdd do not. Moving a sentence from `Given` to `When` needs a different definition in behave. That rarely costs anything in a well-written feature, because lesson 5\'s rule already words the two differently: "Sam has booked" for a state, "Sam books" for an event.', title: 'In behave' },
            'The text has to match from its first character to its last. `@then("Sam holds 2 bookings")` does not match `Sam holds 2 bookings today`. The next section shows what a field does inside that whole-text match.',
          ],
        },
        {
          title: 'The parse matcher',
          body: [
            'behave\'s default matcher is called **parse**, after the Python library it uses. A parse pattern is the reverse of `str.format`: where `format` puts a value into `{item}`, `parse` takes one out. The forms you will use most:',
            { table: { head: ['Field', 'Matches', 'The function receives'], rows: [
              ['`{item}`', 'any text of at least one character, spaces included', 'a `str`'],
              ['`{count:d}`', 'an integer, in digits', 'an `int`'],
              ['`{item:w}`', 'one word: letters, digits and underscores', 'a `str`'],
              ['`{}`', 'like `{item}`, without a name', 'a positional argument'],
            ] } },
            'Underneath, parse turns the pattern into a regular expression and matches it against the whole text. You can watch it do that without behave. This cell runs a plain Python script:',
            { run: g`import parse

booking = parse.compile("{visitor} books a slot for a {item}")
print(booking._expression)
for text in [
    "Sam books a slot for a lamp",
    "Sam books a slot for a lamp at 10:30",
    "Sam books the 10:30 slot for a lamp",
]:
    result = booking.parse(text)
    print(repr(text), "->", result.named if result else None)

holding = parse.compile("{visitor} holds {count:d} bookings")
for text in ["Sam holds 2 bookings", "Sam holds two bookings", "Sam holds 2 bookings today"]:
    result = holding.parse(text)
    print(repr(text), "->", result.named if result else None)

unnamed = parse.parse("{} books the {} slot for a {}", "Lena books the 11:00 slot for a kettle")
print("unnamed fields ->", unnamed.fixed)
`, name: 'main.py', command: 'python', project: false, expect: "(?P<visitor>.+?) books a slot for a (?P<item>.+?)\n'Sam books a slot for a lamp' -> {'visitor': 'Sam', 'item': 'lamp'}\n'Sam books a slot for a lamp at 10:30' -> {'visitor': 'Sam', 'item': 'lamp at 10:30'}\n'Sam books the 10:30 slot for a lamp' -> None\n'Sam holds 2 bookings' -> {'visitor': 'Sam', 'count': 2}\n'Sam holds two bookings' -> None\n'Sam holds 2 bookings today' -> None\nunnamed fields -> ('Lena', '11:00', 'kettle')\n" },
            'Each plain field becomes `.+?`: one or more characters, as few as will do. But the pattern has to match the whole text, so the last field has no choice and takes everything that is left. That is how `item` became `lamp at 10:30`. A plain field accepts any text at all, so it can swallow words you meant to be part of the sentence. Fields without names come back as a tuple, in order, and behave passes them to the function by position.',
            'Here is the same thing inside behave. The step lists two items, the definition expects one, and nothing stops the field from taking both:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp and a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/bookings.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
` + ENV, project: 'bare', exits: 1 },
            'There are three ways to keep a field in its place. Give it a narrower form, such as `{item:w}`, which takes one word. Give it a type of your own, which says exactly what it accepts (lesson 16). Or, when the sentence really does list several things, bind it to a definition that takes a list (also lesson 16).',
            { pitfall: 'A loose field seldom fails where the mistake is. Here the step definition was wrong, and the error came from inside the café, about an item called "lamp and a kettle". When a failure mentions a value that looks like half a sentence, suspect a field that took too much.' },
            '`{count:d}` does two jobs: it matches only an integer, and it hands the function an `int`. Without `:d`, `count` is the string `"2"`, and `len(held) == count` is false even when Sam holds two bookings. The challenge "A number, not a string" is that bug.',
          ],
        },
        {
          title: 'Undefined steps',
          body: [
            'A step is **undefined** when no definition of its type matches its text. Lesson 3 showed what follows: the scenario is reported as an error, and behave prints a snippet for each missing step. The usual causes, in the order to check them:',
            { list: [
              'The keyword: the step is a `When` and the definition a `@given` (section 2).',
              'The words: a different verb, a missing article, "books" against "has booked".',
              'A field\'s form: `two` against `{count:d}`, which takes digits.',
              'The matcher: a parse-style pattern written after the module switched to another matcher (section 6).',
            ] },
            '`--dry-run` loads the steps and matches every step of every scenario, without running any of them. It is the quickest way to find undefined steps after a change of wording, and it never touches the system:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/bookings.py ===
from behave import given


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)
` + ENV, project: 'bare', args: ['--dry-run'], exits: 1 },
            'Nothing ran: the steps that matched are `untested`. The plain formatter stops each scenario at its first undefined step, but the count line has the whole story, four steps undefined. behave still exits with an error status, so a dry run in a build fails while any step is undefined.',
            'The **steps.missing** formatter turns the same information into a Python file, with one definition for each undefined step. Here it runs with `--dry-run`, and with behave\'s usual snippets and summary turned off, so that the file is all you see:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/bookings.py ===
from behave import given


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)
` + ENV, project: 'bare', format: 'steps.missing', args: ['--dry-run', '--no-snippets', '--no-summary'], exits: 1 },
            'Its header calls it a proof of concept, fairly: the file imports `given`, `when`, `then` and `step` but not the `StepNotImplementedError` it raises, and every pattern is the literal text of one step, so `toaster` and `kettle` get a definition each. Treat it as a list of what to write. The work is deciding which words of each sentence are fields.',
            { native: 'On your machine, `uv run behave --dry-run --no-snippets -f steps.missing` prints the same file.' },
          ],
        },
        {
          title: 'Ambiguous steps',
          body: [
            'The opposite problem is two definitions for one text. behave looks for it as each definition is registered, which means while the steps files load, before any feature runs. When a new pattern arrives, behave asks whether a definition already registered for the same type matches the **text of the new pattern**. If one does, it stops with `AmbiguousStep`:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/bookings.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("Sam has booked a slot for a lamp")
def step_impl(context):
    context.cafe.book("Sam", "lamp")


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
` + ENV, project: 'bare', fails: 'AmbiguousStep' },
            'The message names the new definition, the existing one and where the existing one is. No scenario ran: an ambiguous registry is a mistake in the binding, and behave refuses to guess.',
            'The check is narrower than it looks. It does not work out whether two patterns could ever match the same text. It asks one question: does the existing pattern match the new pattern\'s text? `{visitor} has booked a slot for a {item}` matches the text `Sam has booked a slot for a lamp`, so the second registration fails. Put the two definitions the other way round and the question changes: does `Sam has booked a slot for a lamp` match the text `{visitor} has booked a slot for a {item}`? It does not. Both load, and at run time the first match wins. The steps print which definition ran:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/bookings.py ===
from behave import given, when, then


@given("Sam has booked a slot for a lamp")
def step_impl(context):
    print("the definition for Sam's lamp")
    context.cafe.book("Sam", "lamp")


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    print(f"the general definition, with {visitor} and {item}")
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: Booking a repair\n\n  Rule: A visitor holds at most 2 bookings in one session\n\n    Example: A second booking is accepted\nthe definition for Sam's lamp\n      Given Sam has booked a slot for a lamp ... passed\nthe general definition, with Lena and kettle\n      And Lena has booked a slot for a kettle ... passed\n      When Sam books a slot for a kettle ... passed\n      Then Sam holds 2 bookings ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            '`--no-capture` lets the `print` calls through; each line appears just above the step that printed it. Sam\'s lamp ran the special definition and Lena\'s kettle the general one. Nothing warned you, and the result depends on the order of two functions in a file. Swap them back and nothing loads. Split them across two files and it depends on which file name sorts first.',
            { pitfall: 'Never depend on the order of definitions. Aim for one definition per text. When one case needs different handling, narrow the general definition\'s fields until the two no longer overlap, or, if the business agrees it is a different thing, word it differently in the feature.' },
            'Two more cases you will meet. Field names make no difference: `{name} has booked a slot for a {thing}` and `{visitor} has booked a slot for a {item}` are ambiguous, because either pattern matches the other\'s text. That is the usual result of copying a step from one steps file to another. And definitions made with `@step` are kept apart from the typed ones, so a `@given` and a `@step` with the same pattern both load, and the `@given` wins for every `Given` step.',
          ],
        },
        {
          title: 'Other matchers',
          body: [
            '`use_step_matcher(name)` changes the matcher for the definitions that follow it. These are the names behave 1.3 knows, printed from its own classes:',
            { run: g`from behave.matchers import StepMatcherFactory
from behave.cucumber_expression import StepMatcher4CucumberExpressions

factory = StepMatcherFactory()
print("built in:", sorted(factory.step_matcher_class_mapping))
print("default:", factory.default_matcher_name)
print("added on first use:", StepMatcher4CucumberExpressions.NAME)
`, name: 'main.py', command: 'python', project: false, expect: "built in: ['cfparse', 'parse', 're', 're0']\ndefault: parse\nadded on first use: cucumber_expressions\n" },
            '`re0` is a second regular-expression matcher, which this course does not use. The other four:',
            { table: { head: ['Matcher', 'Switch to it with', 'A field', 'Arguments arrive'], rows: [
              ['parse', 'nothing: it is the default', '`{count:d}`', 'by name, converted by the field\'s form'],
              ['cfparse', '`use_step_matcher("cfparse")`', '`{items:Item+}`', 'as parse, plus lists and optional values of your own types (lesson 16)'],
              ['re', '`use_step_matcher("re")`', '`(?P<count>\\d+)`', 'by group name, always as strings; `None` for an optional group that took no part'],
              ['Cucumber Expressions', '`use_step_matcher_for_cucumber_expressions()`', '`{int}`', 'by position, converted: `{int}` gives an `int`'],
            ] } },
            'One feature, three steps files, three matchers. They load in the order of their names, `a_`, `b_`, `c_`, and the steps print what they receive:',
            { run: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then Sam holds no bookings

    Example: A minute before closing
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
=== features/steps/a_window.py ===
from datetime import datetime, time, timedelta

from behave import given, use_step_matcher

from cafe import SESSION_DATE

use_step_matcher("re")


@given(r"it is (?:(?P<days>\d+) days|the day) before the session(?: at (?P<clock>\d\d:\d\d))?")
def step_impl(context, days, clock):
    print(f"days={days!r} clock={clock!r}")
    days = int(days) if days else 1
    hour, minute = map(int, clock.split(":")) if clock else (12, 0)
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(hour, minute)))
=== features/steps/b_bookings.py ===
from behave import when

from cafe import Refused


@when("{} books a slot for a {}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
    except Refused:
        pass
=== features/steps/c_holding.py ===
from behave import then
from behave.cucumber_expression import use_step_matcher_for_cucumber_expressions

use_step_matcher_for_cucumber_expressions()


@then("{word} holds {int} booking(s)")
def step_impl(context, visitor, count):
    print(f"visitor={visitor!r} count={count!r}")
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"


@then("{word} holds no bookings")
def step_impl(context, visitor):
    held = context.cafe.bookings_for(visitor)
    assert not held, f"{visitor} holds {len(held)} bookings"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: The booking window\n\n  Rule: Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Example: Fourteen days before, booking is open\ndays='14' clock=None\n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\nvisitor='Sam' count=1\n      Then Sam holds 1 booking ... passed\n\n    Example: Fifteen days before, booking has not opened\ndays='15' clock=None\n      Given it is 15 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds no bookings ... passed\n\n    Example: A minute before closing\ndays=None clock='17:59'\n      Given it is the day before the session at 17:59 ... passed\n      When Sam books a slot for a lamp ... passed\nvisitor='Sam' count=1\n      Then Sam holds 1 booking ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n3 scenarios passed, 0 failed, 0 skipped\n9 steps passed, 0 failed, 0 skipped\n" },
            'Read the printed values. The regular expression passed `days` as the string `\'14\'`, and `clock` as `None` where the optional part was missing, so the function converts them itself. The Cucumber Expression passed `\'Sam\'` and the `int` 1 by position: its parameters have no names, so the function may call them what it likes. `booking(s)` is optional text, so the same pattern also matches "2 bookings"; the challenge "One slot, two slots" relies on it.',
            'And `b_bookings.py`, which loads between the other two, uses a parse pattern without asking for it. behave puts the default matcher back after every steps file, so a switch never leaks into the next file. (Its fields have no names, so behave passes their values by position, as it does for Cucumber Expressions.)',
            'Within one file, though, a switch lasts to the end of the file, or to the next switch. A parse pattern written after `use_step_matcher("re")` is read as a regular expression, in which `{visitor}` stands for the text `{visitor}` itself. The step is undefined:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/bookings.py ===
from behave import given, when, then, use_step_matcher

use_step_matcher("re")


@given(r"(?P<visitor>\w+) has booked a slot for a (?P<item>\w+)")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when(r"(?P<visitor>\w+) books a slot for a (?P<item>\w+)")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    assert len(context.cafe.bookings_for(visitor)) == count
` + ENV, project: 'bare', exits: 1 },
            'Which to use: parse for almost everything. cfparse when a step takes a list, or an optional value of your own type. A regular expression when one sentence has optional parts or alternatives that are grammar rather than meaning, such as "the day before" for one day, as in the stretch challenge. Cucumber Expressions when a team wants the syntax Cucumber uses in other languages, or likes `(s)` for plurals.',
          ],
        },
        {
          title: '@step, and what needing it says',
          body: [
            '`@step` registers a definition for every type. behave tries it after the typed definitions, under any keyword:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam books a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/bookings.py ===
from behave import step, then


@step("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
` + ENV, project: 'bare', expect: "Feature: Booking a repair\n\n  Rule: A visitor holds at most 2 bookings in one session\n\n    Example: A second booking is accepted\n      Given Sam books a slot for a lamp ... passed\n      When Sam books a slot for a kettle ... passed\n      Then Sam holds 2 bookings ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n3 steps passed, 0 failed, 0 skipped\n" },
            'It passes, and it hides a problem in the feature. The `Given` says "Sam books", an event, where a context should describe a state: "Sam has booked". Lesson 5\'s rule exists because they are different things. A state can be set up by whatever route is cheapest; an event is the one thing the example is about. If one sentence fits under both keywords, the feature is not saying which it means.',
            'So when you find yourself reaching for `@step`, look at the wording first. Fix the `Given`, and the typed decorators follow. In a code review, a `@step` is a question about the feature, not about the Python.',
          ],
        },
        {
          title: 'Steps files by concept, not by feature',
          body: [
            'One registry means a steps file is a place for people, not for behave. What matters is where a reader looking for a step will look. Two ways to lay out the same steps:',
            { code: g`By feature                         By concept
features/steps/                    features/steps/
  booking_steps.py                   bookings.py       has booked, books, cancels, holds
  waiting_list_steps.py              waiting_list.py   joins, is offered, accepts
  door_list_steps.py                 door.py           checks in, arrives, the door list
  no_show_steps.py                   results.py        safety test, records, is recorded as
                                     time.py           days before, minutes pass`, lang: 'text', name: 'Two layouts' },
            'By feature looks tidy on the first day. Then the waiting list feature needs "Sam has booked a slot for a lamp", which lives in `booking_steps.py`, and someone copies it into `waiting_list_steps.py`. Either the copy is the same, and behave stops with `AmbiguousStep`, or it differs slightly, and the two drift apart until the same sentence means different things in different features.',
            'By concept, each step has one obvious home, and the file names read like the café\'s glossary. A new feature that reuses old sentences needs no new Python at all, which is the point of a shared vocabulary (lesson 13).',
            { tip: 'Keep each step definition short: convert the text, call something, and in a `Then`, assert. When two steps need the same logic, put it in a plain helper function that both call. Lesson 19 moves that logic down into a driver.' },
          ],
        },
      ],
      takeaways: [
        'Every `.py` file in `features/steps/` runs before any scenario, in alphabetical order, and every decorator adds to one registry. behave ignores function names and file names.',
        'A step matches by type first, then by a pattern over its whole text. `And` and `But` take the type of the step before them. The first definition that matches wins.',
        'A plain parse field matches any text, spaces included, and the last field takes whatever is left. `{count:d}` matches an integer and passes an `int`.',
        'Undefined means no definition of the step\'s type matches. `--dry-run` finds them all without running anything, and `-f steps.missing` drafts the file.',
        '`AmbiguousStep` fires at load only when an existing pattern matches a new pattern\'s text. Overlaps it misses are settled silently by order, so aim for one definition per text.',
        '`use_step_matcher` switches the matcher for the rest of one file, and behave resets it after each file. Needing `@step` usually means a `Given` is worded as an event.',
      ],
      quiz: [
        {
          q: 'The step `And Sam has booked a slot for a kettle` comes straight after a `Given`. Which of these definitions can match it?',
          code: g`@when("{visitor} has booked a slot for a {item}")    # A
def step_impl(context, visitor, item): ...

@given("{visitor} has booked a slot for a {item}")   # B
def step_impl(context, visitor, item): ...

@then("{visitor} has booked a slot for a {item}")    # C
def step_impl(context, visitor, item): ...`,
          options: [
            { t: 'B only', ok: true, why: 'An `And` takes the type of the step before it, here `given`, and behave only tries definitions of that type.' },
            { t: 'A, B and C, since the text fits all three', why: 'That is how Cucumber matches, ignoring the keyword. behave matches the step type first, so A and C are never tried for a `Given` step.' },
            { t: 'None of them: an `And` step needs `@step`', why: '`And` is not a type of its own. It continues the type of the previous step, and `@step` is only needed for a step whose type does not matter.' },
            { t: 'C: `And` continues the last keyword in the steps file', why: 'The type comes from the feature, from the step before the `And`, not from anything in the Python.' },
          ],
        },
        {
          q: 'Both definitions load. Which one runs for `Then the booking is refused because the electrical bench is full`?',
          code: g`@then("the booking is refused because the {bench} bench is full")   # registered first
def step_impl(context, bench): ...

@then("the booking is refused because {reason}")                     # registered second
def step_impl(context, reason): ...`,
          options: [
            { t: 'The first: both match, and the first one registered wins', ok: true, why: 'behave tries definitions in the order they were registered and runs the first that matches the whole text.' },
            { t: 'The second: it was registered last, so it replaced the first', why: 'Registering a pattern never replaces another. behave keeps both and tries them in order.' },
            { t: 'Neither: behave stops with `AmbiguousStep` as the file loads', why: 'The check asks whether the existing pattern matches the new pattern\'s text. The first pattern does not match the text `the booking is refused because {reason}`, so both load.' },
            { t: 'The more specific one, whichever comes first', why: 'behave has no idea of specificity. Swap the two and the general one is registered first; then the specific one fails to load with `AmbiguousStep`.' },
          ],
        },
        {
          kind: 'predict',
          q: 'The first two definitions have the same pattern; the second books nothing. behave runs the feature. What does the line counting scenarios say?',
          code: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/bookings.py ===
from behave import given, step, when, then

from cafe import Refused


@step("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    pass


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
` + ENV,
          project: 'bare',
          format: 'scenarios',
          exits: 1,
          answer: '0 scenarios passed, 1 failed, 0 skipped',
          hint: 'behave tries the definitions of the step\'s own type before any `@step` definition, whatever order they were registered in.',
          explain: 'The `@given` is tried before the `@step`, though it was registered second, so both `Given` steps run the one that books nothing. Sam holds no bookings, the toaster is accepted, and the `Then` fails.',
        },
        {
          q: 'With the parse matcher, what does `item` hold when this definition meets `Given Sam has booked a slot for a lamp at 10:30`?',
          code: g`@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item): ...`,
          options: [
            { t: '`"lamp at 10:30"`', ok: true, why: 'A plain field takes any text, spaces included, and as the last field it must take everything left to the end of the step.' },
            { t: '`"lamp"`', why: 'A plain field is not limited to one word. That would be `{item:w}`.' },
            { t: 'Nothing: the extra words make the step undefined', why: 'The field absorbs the extra words, which is exactly the trouble. The step matches, and the café then refuses an item called "lamp at 10:30".' },
            { t: '`"lamp"`, with `10:30` passed as a second argument', why: 'Only fields in the pattern become arguments, and this pattern has no field for a time.' },
          ],
        },
        {
          q: 'Two steps files load in this order. What happens when behave starts?',
          code: g`# features/steps/bookings.py
@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count): ...

# features/steps/limits.py
@then("{visitor} holds 2 bookings")
def step_impl(context, visitor): ...`,
          options: [
            { t: '`AmbiguousStep` as `limits.py` loads', ok: true, why: 'The existing pattern matches the new pattern\'s text, `{visitor} holds 2 bookings`: the visitor field takes `{visitor}` and the count is 2.' },
            { t: 'Both load, and `Sam holds 2 bookings` runs the one in `limits.py` because it is more specific', why: 'behave has no idea of specificity, and here the second definition never loads at all.' },
            { t: 'Both load, and the first match wins', why: 'That would be true the other way round, with the specific pattern registered first.' },
            { t: '`AmbiguousStep`, but only once a feature uses `Sam holds 2 bookings`', why: 'The check runs when the definition is registered, whether or not any feature uses the step.' },
          ],
        },
        {
          q: 'The step `Then Sam holds two bookings` is undefined, though this definition exists. Why?',
          code: g`@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count): ...`,
          options: [
            { t: '`{count:d}` matches an integer written in digits, and "two" is a word', ok: true, why: 'The field\'s form is part of the pattern. Text that does not fit it does not match, and the step is undefined.' },
            { t: 'Another function is also called `step_impl`', why: 'behave ignores function names. Every definition in the lesson is called `step_impl`.' },
            { t: 'A plain `{visitor}` field cannot match a name', why: 'A plain field matches any text of at least one character, names included.' },
            { t: '`Then` steps need `@step`', why: 'A `@then` definition is exactly what a `Then` step looks for.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these `@when` patterns match `When Lena books the 11:00 slot for a kettle`?',
          options: [
            { t: '`{visitor} books the {slot} slot for a {item}`', ok: true, why: 'Each field takes one part: Lena, 11:00 and kettle.' },
            { t: '`{visitor} books {booking}`', ok: true, why: 'A plain field takes any text, so `booking` is "the 11:00 slot for a kettle". It matches, and says almost nothing.' },
            { t: '`{} books the {} slot for a {}`', ok: true, why: 'Fields without names match like named ones; their values are passed by position.' },
            { t: '`{visitor:w} books the {slot:w} slot for a {item:w}`', why: '`w` takes letters, digits and underscores, and "11:00" has a colon.' },
            { t: '`{visitor} books a slot for a {item}`', why: 'The pattern\'s own words must appear: the step says "the 11:00 slot", not "a slot".' },
            { t: '`Lena books the {slot:d} slot for a kettle`', why: '`d` takes an integer, and "11:00" is not one.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'A definition has the pattern `{visitor} holds {count:d} bookings`. What does the function receive as `count` for `Sam holds 2 bookings`?',
          options: [
            { t: 'The `int` 2', ok: true, why: '`:d` both restricts the field to an integer and converts the text before the function is called.' },
            { t: 'The string `"2"`', why: 'That is what a plain `{count}` passes. Comparing it with `len(...)` is always false.' },
            { t: 'A `parse.Result` object', why: 'The result is unpacked by behave. Each field arrives as its own argument.' },
            { t: 'The `float` 2.0', why: '`d` is for integers. parse has `f` for numbers with a decimal point.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'bind-three-steps',
          title: 'Bind three steps',
          level: 'warm-up',
          project: 'bare',
          prompt: [
            'Noor and Ade agreed this example for R9, and none of its steps has a definition yet. Write the three in `results.py`. Use fields for the visitor, the repairer, the item, the result and the reason, so that the same definitions would serve Lena\'s kettle as well as Sam\'s lamp.',
            'The café: `context.cafe.book(visitor, item)` books a slot, and `context.cafe.record_result(visitor, item, result)` records a result. Both raise `Refused` when the café says no, and `str(refusal)` is the reason in the café\'s words.',
          ],
          starter: g`=== features/results.feature (read-only) ===
Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: An untested lamp cannot be recorded as fixed
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test
=== features/steps/results.py ===
from behave import given, when, then

from cafe import Refused
` + ENV,
          solution: g`=== features/results.feature (read-only) ===
Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: An untested lamp cannot be recorded as fixed
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test
=== features/steps/results.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{repairer} records {visitor}'s {item} as {result}")
def step_impl(context, repairer, visitor, item, result):
    try:
        context.cafe.record_result(visitor, item, result)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the result is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the result was recorded"
    assert context.refusal == reason, f"the result was refused because {context.refusal}"
` + ENV,
          hints: [
            'Run the tests: behave prints a snippet for each undefined step. Start from those, and replace the names and items with fields.',
            'The `When` has four fields: `@when("{repairer} records {visitor}\'s {item} as {result}")`. It should catch `Refused` and keep the reason on `context`, as the `When` in lesson 3 did.',
            'The `Then` is `@then("the result is refused because {reason}")`, with two assertions: that there was a refusal, and that its reason equals `reason`.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'It fails against a café that needs no safety test', body: g`must_run()
must_catch("no-safety-test", message="Against a café that needs no safety test the lamp is recorded as fixed, and your Then still passes. It must check that there was a refusal, and its reason.")` },
            { label: 'The same definitions serve Lena\'s kettle', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Lena's kettle\n    Given Lena has booked a slot for a kettle\n    When Noor records Lena's kettle as fixed\n    Then the result is refused because the kettle has not passed the safety test\n")
assert result.ok, "Lena's kettle, recorded by Noor, should pass with your definitions. Use fields, not names: " + result.why()` },
            { label: 'An accepted result fails the Then', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Tom's radio\n    Given Tom has booked a slot for a radio\n    When Ade records Tom's radio as fixed\n    Then the result is refused because the radio has not passed the safety test\n")
assert not result.undefined, "define all three steps first: " + result.why()
assert not result.ok, "A radio is not mains-powered, so the café records it as fixed, and your Then still passed. It must fail when there was no refusal."` },
          ],
        },
        {
          id: 'number-not-string',
          title: 'A number, not a string',
          level: 'warm-up',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'This example fails, and the failure message says that Sam holds 2 bookings, which is exactly what the example claims. Find out why. Then fix both outcome steps at the pattern, so that each function receives a number and no function converts text itself.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
      And the electrical bench has 4 free slots
=== features/steps/bookings.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} holds {count} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"


@then("the {bench} bench has {count} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == int(count), f"the {bench} bench has {len(free)} free slots"
` + ENV,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
      And the electrical bench has 4 free slots
=== features/steps/bookings.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
` + ENV,
          hints: [
            'The message prints `len(held)`, which is 2. What is `count`? Add `print(repr(count))` to the step and run again: the printed line appears with the failure.',
            '`count` is the string `"2"`, and `2 == "2"` is false in Python.',
            'Change both patterns to use `{count:d}`, and drop the `int(...)` in the free-slots step.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'It fails against a café that allows three bookings', body: g`must_run()
must_catch("limit-3")` },
            { label: 'The holds step receives an int', body: DEFS + g`run()
found = definitions("then", "Sam holds 2 bookings")
assert found, "no definition matches “Sam holds 2 bookings”"
values = found[0][1]
assert any(type(value) is int and value == 2 for value in values.values()), f"the step receives {values}; use {{count:d}} so that it receives the int 2"` },
            { label: 'The free-slots step receives an int', body: DEFS + g`run()
found = definitions("then", "the electrical bench has 4 free slots")
assert found, "no definition matches “the electrical bench has 4 free slots”"
values = found[0][1]
assert any(type(value) is int and value == 4 for value in values.values()), f"the step receives {values}; convert in the pattern with {{count:d}}, not in the function"` },
          ],
        },
        {
          id: 'greedy-capture',
          title: 'A field that takes too much',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'The second example fails with a refusal about an item the café has never heard of. Find out what the `When` received, then fix the binding so that both examples pass. The feature stays as it is: the wording is Noor\'s.',
            'A booking for a chosen slot is `context.cafe.book(visitor, item, slot)`.',
          ],
          starter: g`=== features/slots.feature (read-only) ===
Feature: Choosing a slot

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: The first free slot
      Given Lena has booked a slot for a kettle
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:30

    Example: A chosen slot
      When Sam books a slot for a lamp at 11:30
      Then Sam's lamp booking is at 11:30
=== features/steps/bookings.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"
    booking = context.cafe.booking(visitor, item)
    assert booking.slot == slot, f"the {item} booking is at {booking.slot}"
` + ENV,
          solution: g`=== features/slots.feature (read-only) ===
Feature: Choosing a slot

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: The first free slot
      Given Lena has booked a slot for a kettle
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:30

    Example: A chosen slot
      When Sam books a slot for a lamp at 11:30
      Then Sam's lamp booking is at 11:30
=== features/steps/bookings.py ===
from behave import given, when, then

from cafe import Refused


def attempt(context, action):
    """Run an action and keep the refusal, or None, for a Then to check."""
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item:w}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.cafe.book(visitor, item))


@when("{visitor} books a slot for a {item:w} at {slot}")
def step_impl(context, visitor, item, slot):
    attempt(context, lambda: context.cafe.book(visitor, item, slot))


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"
    booking = context.cafe.booking(visitor, item)
    assert booking.slot == slot, f"the {item} booking is at {booking.slot}"
` + ENV,
          hints: [
            'The refusal names the item the café was given. Which field took "lamp at 11:30", and why could it?',
            'You need a second `When` for a chosen slot, with a field for the slot. If you add it after the first, behave stops with `AmbiguousStep`: read why.',
            'Narrow the item field in both `When` patterns to one word, `{item:w}`, so the general one can no longer take the time. Then add `@when("{visitor} books a slot for a {item:w} at {slot}")`, which calls `book(visitor, item, slot)`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'A chosen slot works for anyone', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Tom chooses\n    When Tom books a slot for a jacket at 12:30\n    Then Tom's jacket booking is at 12:30\n")
assert result.ok, "Tom's jacket at 12:30 should be booked at 12:30: " + result.why()` },
            { label: 'Without a time, the first free slot', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Tom takes the next slot\n    Given Lena has booked a slot for a jacket\n    When Tom books a slot for a coat\n    Then Tom's coat booking is at 10:30\n")
assert result.ok, "a booking without a time should take the first free slot: " + result.why()` },
            { label: 'No definition takes the time as part of the item', body: DEFS + g`run()
found = definitions("when", "Sam books a slot for a lamp at 11:30")
greedy = [definition.pattern for definition, values in found if any(isinstance(value, str) and " at " in value for value in values.values())]
assert not greedy, f"“{greedy[0]}” still matches “Sam books a slot for a lamp at 11:30” with “lamp at 11:30” as the item. It only works while another definition comes first: narrow the field, for example to {{item:w}}."` },
          ],
        },
        {
          id: 'resolve-the-ambiguity',
          title: 'Resolve the ambiguity',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'Each feature got its own steps file, and each file got its own copy of the step for a booking that already exists. Now nothing runs: behave stops with `AmbiguousStep` while the files load. Read the message, then give the bookings steps one home.',
            'Move every step about bookings (has booked, books, the booking is refused) into `bookings.py`, the file for steps about bookings whichever feature uses them, with one definition for each. Leave the free-slots step in `bench_steps.py`.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Two bookings at the electrical bench
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      Then the electrical bench has 4 free slots
=== features/steps/bench_steps.py ===
from behave import given, then


@given("{name} has booked a slot for a {thing}")
def step_impl(context, name, thing):
    context.cafe.book(name, thing)


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/steps/bookings.py ===
# Steps about bookings, whichever feature uses them.
` + ENV,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Two bookings at the electrical bench
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      Then the electrical bench has 4 free slots
=== features/steps/bench_steps.py ===
from behave import then


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
=== features/steps/booking_steps.py ===
# Everything that was here is about bookings, so it lives in bookings.py.
=== features/steps/bookings.py ===
# Steps about bookings, whichever feature uses them.
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
` + ENV,
          hints: [
            'The message names two definitions with different field names. Why are they ambiguous anyway?',
            'Each pattern matches the other\'s text: field names make no difference. Keep one definition of "has booked", in `bookings.py`, and delete both copies.',
            'Cut the three definitions from `booking_steps.py` into `bookings.py`, with their imports, and delete the `@given` from `bench_steps.py`. A steps file with only a comment in it is fine.',
          ],
          tests: [
            { label: 'The steps load', body: g`result = run()
assert result.stage != "compile", "behave still stops while loading the steps:\n" + result.why()` },
            { label: 'Both features pass', body: g`must_run()` },
            { label: 'One definition for a booking that exists', body: DEFS + g`result = run()
assert result.stage != "compile", "the steps do not load yet"
found = definitions("given", "Sam has booked a slot for a lamp")
assert len(found) == 1, f"{len(found)} definitions match “Sam has booked a slot for a lamp”: {[str(definition.location) for definition, _ in found]}. Keep one."` },
            { label: 'It lives in bookings.py', body: DEFS + g`result = run()
assert result.stage != "compile", "the steps do not load yet"
found = definitions("given", "Sam has booked a slot for a lamp")
assert found, "no definition matches “Sam has booked a slot for a lamp”"
where = str(found[0][0].location)
assert where.startswith("features/steps/bookings.py"), f"the definition is at {where}; move it into features/steps/bookings.py"` },
            { label: 'The booking example still checks the limit', body: g`must_run()
must_catch("limit-3")` },
          ],
        },
        {
          id: 'one-slot-two-slots',
          title: 'One slot, two slots',
          level: 'core',
          project: 'bare',
          prompt: [
            'The second example ends in the singular, "1 free slot", and the definition in `slots.py` only knows the plural, so the step is undefined. Make **one function** serve both, without changing the feature.',
            'Any of this lesson\'s tools will do: two patterns stacked on one function, a Cucumber Expression with optional text, or a regular expression. Pick the one you would rather read in a year.',
          ],
          starter: g`=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: One booking at an empty bench
      Given Sam has booked a slot for a lamp
      Then the electrical bench has 5 free slots

    Example: The last slot but one
      Given the electrical bench has 2 free slots
      When Sam books a slot for a lamp
      Then the electrical bench has 1 free slot
=== features/steps/slots.py ===
from behave import then


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
=== features/steps/bookings.py (read-only) ===
from behave import given, when

from cafe import ITEMS, Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    # Other visitors take the earliest slots until only count are left.
    free = context.cafe.free_slots(bench)
    item = next(name for name, (where, _) in ITEMS.items() if where == bench)
    for number, slot in enumerate(free[: len(free) - count], 1):
        context.cafe.book(f"Visitor {number}", item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)
` + ENV,
          solution: g`=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: One booking at an empty bench
      Given Sam has booked a slot for a lamp
      Then the electrical bench has 5 free slots

    Example: The last slot but one
      Given the electrical bench has 2 free slots
      When Sam books a slot for a lamp
      Then the electrical bench has 1 free slot
=== features/steps/slots.py ===
from behave import then
from behave.cucumber_expression import use_step_matcher_for_cucumber_expressions

use_step_matcher_for_cucumber_expressions()


@then("the {word} bench has {int} free slot(s)")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
=== features/steps/bookings.py (read-only) ===
from behave import given, when

from cafe import ITEMS, Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    # Other visitors take the earliest slots until only count are left.
    free = context.cafe.free_slots(bench)
    item = next(name for name, (where, _) in ITEMS.items() if where == bench)
    for number, slot in enumerate(free[: len(free) - count], 1):
        context.cafe.book(f"Visitor {number}", item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)
` + ENV,
          solutionNote: 'A Cucumber Expression says it in one pattern. Stacking `@then("the {bench} bench has 1 free slot")` on the same function, with `count=1` as a default argument, works as well.',
          hints: [
            'A second function for the singular would pass the examples and fail the test that wants one function.',
            'Cucumber Expressions have optional text: `slot(s)` matches "slot" and "slots". Switch with `use_step_matcher_for_cucumber_expressions()`, imported from `behave.cucumber_expression`.',
            'With Cucumber Expressions the pattern is `"the {word} bench has {int} free slot(s)"`, and the values arrive by position: `def step_impl(context, bench, count)`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'One function serves both', body: DEFS + g`run()
one = definitions("then", "the electrical bench has 1 free slot")
many = definitions("then", "the electrical bench has 3 free slots")
assert one, "no definition matches “the electrical bench has 1 free slot”"
assert many, "no definition matches “the electrical bench has 3 free slots”"
assert {definition.func for definition, _ in one} == {definition.func for definition, _ in many}, "the singular and the plural run different functions; make one function serve both"` },
            { label: 'The singular checks the count', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: An empty bench\n    Then the textiles bench has 1 free slot\n")
assert not result.undefined, "“the textiles bench has 1 free slot” is still undefined: " + result.why()
assert not result.ok, "“the textiles bench has 1 free slot” passed on an empty bench, which has 6. The singular must compare the count too."` },
            { label: 'The plural checks the count', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: An empty bench\n    Then the bikes bench has 5 free slots\n")
assert not result.ok, "“the bikes bench has 5 free slots” passed on an empty bench, which has 6."` },
          ],
        },
        {
          id: 'when-a-regex-is-right',
          title: 'When a regex is right',
          level: 'stretch',
          project: 'bare',
          prompt: [
            'Three definitions in `window.py` say one thing: a moment before the session, counted in days, with "the day before" for one day, and optionally a time of day (noon when none is given). Replace them with **one** definition using the `re` matcher, so that the file says once what such a moment looks like.',
            'It must also accept "1 day before the session", which the feature does not use yet. The `When` and `Then` steps are in `bookings.py`, which you cannot change.',
          ],
          starter: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: A minute before closing
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: At closing time
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed

    Example: An evening two days before
      Given it is 2 days before the session at 20:00
      When Sam books a slot for a lamp
      Then the booking is accepted
=== features/steps/window.py ===
from datetime import datetime, time, timedelta

from behave import given

from cafe import SESSION_DATE


def set_clock(context, days, hour, minute):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(hour, minute)))


@given("it is {days:d} days before the session")
def step_impl(context, days):
    set_clock(context, days, 12, 0)


@given("it is {days:d} days before the session at {clock}")
def step_impl(context, days, clock):
    hour, minute = map(int, clock.split(":"))
    set_clock(context, days, hour, minute)


@given("it is the day before the session at {clock}")
def step_impl(context, clock):
    hour, minute = map(int, clock.split(":"))
    set_clock(context, 1, hour, minute)
` + BOOKING_STEPS + ENV,
          solution: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: A minute before closing
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: At closing time
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed

    Example: An evening two days before
      Given it is 2 days before the session at 20:00
      When Sam books a slot for a lamp
      Then the booking is accepted
=== features/steps/window.py ===
from datetime import datetime, time, timedelta

from behave import given, use_step_matcher

from cafe import SESSION_DATE

use_step_matcher("re")


@given(r"it is (?:(?P<days>\d+) days?|the day) before the session(?: at (?P<clock>\d{1,2}:\d\d))?")
def step_impl(context, days, clock):
    days = int(days) if days else 1
    hour, minute = map(int, clock.split(":")) if clock else (12, 0)
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(hour, minute)))
` + BOOKING_STEPS + ENV,
          solutionNote: 'Read the pattern in three parts: how many days (a number with `day` or `days`, or "the day"), the fixed words, then an optional time. The function fills in what the optional parts left as `None`. If the pattern grew a fourth alternative, three parse definitions would be the clearer choice again.',
          hints: [
            'Start with `use_step_matcher("re")` above the definition. behave anchors the pattern at both ends for you.',
            'Two alternatives for the days, `(?:(?P<days>\\d+) days?|the day)`, and an optional time, `(?: at (?P<clock>\\d{1,2}:\\d\\d))?`. A group that takes no part arrives as `None`.',
            'The whole pattern: `r"it is (?:(?P<days>\\d+) days?|the day) before the session(?: at (?P<clock>\\d{1,2}:\\d\\d))?"`. In the function, `days = int(days) if days else 1`, and noon when `clock` is `None`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'It pins the day booking opens', body: g`must_catch("opens-13")
must_catch("opens-15")` },
            { label: 'It pins the time booking closes', body: g`must_catch("closes-17")
must_catch("closes-1801")` },
            { label: 'One regular expression serves every phrasing', body: DEFS + g`run()
texts = ["it is 14 days before the session", "it is the day before the session at 17:59", "it is 2 days before the session at 20:00", "it is 1 day before the session at 18:00"]
functions = set()
for text in texts:
    found = definitions("given", text)
    assert len(found) == 1, f"{len(found)} definitions match “{text}”; write one that matches all four phrasings"
    definition = found[0][0]
    assert getattr(definition, "NAME", "") == "re", f"“{text}” is matched by a {getattr(definition, 'NAME', '?')} pattern; use the re matcher"
    functions.add(definition.func)
assert len(functions) == 1, "the phrasings run different functions; write one"` },
            { label: '“1 day before” is the day before', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: One day before, at closing time\n    Given it is 1 day before the session at 18:00\n    When Sam books a slot for a lamp\n    Then the booking is refused because booking has closed\n\n  Scenario: Three days before, at noon\n    Given it is 3 days before the session\n    When Sam books a slot for a lamp\n    Then the booking is accepted\n")
assert result.ok, "“1 day before the session at 18:00” should close booking, and “3 days before the session” should leave it open: " + result.why()` },
          ],
        },
      ],
    },
    {
      id: 'domain-types',
      title: 'Parameters and domain types',
      category: part,
      minutes: 35,
      summary: 'Turn the text of a step into the café\'s own values once, at the boundary: custom types for times, durations, benches and results, lists, tables and doc strings.',
      topics: ['register_type', 'Fixed sets of words', 'cfparse lists', 'context.table', 'context.text'],
      sections: [
        {
          title: 'Strings in, domain values out',
          body: [
            'Every value in a step arrives as text. The café\'s steps are full of values that mean something more exact: "17:59" is a time of day, "10 minutes" a duration, "not fixed" one of three results, "electrical" one of three benches. Without help, each step definition turns its text into a value itself:',
            { code: g`@given("it is the day before the session at {clock}")
def step_impl(context, clock):
    hour, minute = map(int, clock.split(":"))
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=1), time(hour, minute)))


@given("it is {clock} on the day of the session")
def step_impl(context, clock):
    hour, minute = clock.split(":")            # this copy forgot int()
    context.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))`, name: 'Before: every step parses its own time' },
            'Two steps, two parsers, already different, and both accept any text at all until they crash on "noon". A **custom type** moves the conversion to the boundary and does it once. The pattern says `{clock:Time}`, and the function receives a `datetime.time`. The type also decides which text the step accepts: "noon" is not a time, so the step does not match.',
            { compare: 'A path converter in a web framework does the same job: Flask\'s `/bookings/<int:number>` hands the view an `int`, and a request for `/bookings/abc` never reaches the view. Here the input is the feature\'s text, so the conversion belongs where the text is read.' },
          ],
        },
        {
          title: 'register_type',
          body: [
            'A type is a function from text to a value, with a regular expression in its `pattern` attribute saying which text it accepts. `parse.with_pattern` sets the attribute. `register_type(Time=parse_time)` gives the function a name that patterns can use, as `{clock:Time}`, in every steps file that loads after it.',
            'Two types for one example of R6: a time of day, and a bench, the category of item a station repairs. The bench\'s pattern is built from the café\'s own list of benches, so it cannot drift from the system. The steps print what they receive:',
            { run: g`=== features/no_shows.feature (read-only) ===
Feature: No-shows

  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes after the slot starts
      Given Sam has booked the 10:00 slot for a lamp
      When the clock reaches 10:10
      Then Sam is a no-show
      And the electrical bench has 6 free slots
=== features/steps/types.py ===
from datetime import time

import parse
from behave import register_type

from cafe import BENCHES


@parse.with_pattern(r"\d{1,2}:\d{2}")
def parse_time(text):
    hour, minute = map(int, text.split(":"))
    return time(hour, minute)


@parse.with_pattern("|".join(BENCHES))
def parse_bench(text):
    return text


register_type(Time=parse_time, Bench=parse_bench)
=== features/steps/visits.py ===
from datetime import datetime

from behave import given, then, when

from cafe import SESSION_DATE


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.cafe.book(visitor, item, slot)


@when("the clock reaches {clock:Time}")
def step_impl(context, clock):
    print(repr(clock))
    context.cafe.clock.set(datetime.combine(SESSION_DATE, clock))


@then("{visitor} is a no-show")
def step_impl(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" in statuses, f"{visitor}'s bookings are {statuses}"


@then("the {bench:Bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    print(repr(bench), repr(count))
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: No-shows\n\n  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show\n\n    Example: Ten minutes after the slot starts\n      Given Sam has booked the 10:00 slot for a lamp ... passed\ndatetime.time(10, 10)\n      When the clock reaches 10:10 ... passed\n      Then Sam is a no-show ... passed\n'electrical' 6\n      And the electrical bench has 6 free slots ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            'The types live in their own file, `types.py`, which sorts before `visits.py` and so is registered before any pattern uses it. The `When` received a `datetime.time` and passed it straight to `datetime.combine`, to set the café\'s clock to 10:10 on the day of the session. The bench arrived as a plain string, and its pattern accepts only the café\'s three benches. The third type in this section, a duration, is a challenge: "A duration type".',
            { tip: 'Put a project\'s types in one steps file whose name sorts first, as here, or register them at the top of the file that uses them, above every pattern that names them.' },
            'Text can fail to fit a type in two ways, and behave reports them differently. Here are both:',
            { run: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking closes at 18:00 the day before the session

    Example: A typing mistake in the time
      Given it is the day before the session at 17:69
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Not a time at all
      Given it is the day before the session at noon
      When Sam books a slot for a lamp
      Then the booking is accepted
=== features/steps/time.py ===
from datetime import datetime, time, timedelta

import parse
from behave import given, register_type

from cafe import SESSION_DATE


@parse.with_pattern(r"\d{1,2}:\d{2}")
def parse_time(text):
    hour, minute = map(int, text.split(":"))
    return time(hour, minute)


register_type(Time=parse_time)


@given("it is the day before the session at {clock:Time}")
def step_impl(context, clock):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=1), clock))
` + BOOKING_STEPS + ENV, project: 'bare', exits: 1 },
            '"17:69" fits the pattern, two digits, a colon and two more, so the step matched and behave called the converter, which raised a `ValueError`. behave reports that as an **error** in the step, with the converter\'s message. "noon" does not fit the pattern at all, so the step is **undefined**, as if no definition existed.',
            'Use both on purpose. Let the pattern describe the **shape** of the text, so that something that is plainly not a time never matches. Let the converter check the **value**, and raise `ValueError` with a message a reader will understand. A pattern so strict that it rejects "17:69" would turn a typing mistake into an undefined step, and behave\'s snippet would invite someone to write a second definition for it.',
          ],
        },
        {
          title: 'Fixed sets of words',
          body: [
            'R9 has three results: fixed, not fixed and needs a part. A plain `{result}` field takes any text, so a typing mistake in a feature reaches the café, which refuses it as an unknown result. The example then fails for a reason that has nothing to do with the rule it illustrates.',
            '`TypeBuilder.make_choice` from parse_type, which comes with behave, builds a type from a list of words. Text outside the list does not match:',
            { run: g`=== features/results.feature (read-only) ===
Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: An untested lamp can be recorded as not fixed
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as not fixed
      Then Sam's lamp is recorded as not fixed

    Example: A word that is not a result
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as repaired
      Then Sam's lamp is recorded as repaired
=== features/steps/results.py ===
from behave import given, register_type, then, when
from parse_type import TypeBuilder

parse_result = TypeBuilder.make_choice(["fixed", "not fixed", "needs a part"])
register_type(Result=parse_result)
print(parse_result.pattern)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{repairer} records {visitor}'s {item} as {result:Result}")
def step_impl(context, repairer, visitor, item, result):
    context.cafe.record_result(visitor, item, result)


@then("{visitor}'s {item} is recorded as {result:Result}")
def step_impl(context, visitor, item, result):
    booking = context.cafe.booking(visitor, item)
    assert booking.result == result, f"the {item} is recorded as {booking.result or 'nothing yet'}"
` + ENV, project: 'bare', exits: 1 },
            'The first line is the type\'s pattern, printed as the file loaded: the three words as alternatives. "not fixed" matched and reached the café as one value. "repaired" left the step undefined, so the mistake is reported where it was made, in the feature, before the café sees it.',
            'Not every closed list deserves a type. The three results are vocabulary: the glossary defines them, and a feature with a fourth word is simply mistyped. Which items the café repairs is different. That is a rule (R1), and an example that shows a bicycle being refused has to get its text through to the café. A type that only accepted known items would make that example impossible to write. Give types the shape of the words; leave the rules to the system.',
          ],
        },
        {
          title: 'Lists in a step',
          body: [
            'Sometimes a sentence lists things: "Sam books slots for a lamp, a jacket and a bike." The **cfparse** matcher adds cardinality to parse fields. Given a type for one item, `{items:Item+}` matches a comma-separated list of one or more and passes a Python list, `{items:Item*}` allows none, and `{item:Item?}` makes one item optional. cfparse builds the list types from `Item` by itself. You can try the three cardinalities without behave:',
            { run: g`import parse
from parse_type import cfparse


@parse.with_pattern(r"an? \w+")
def parse_item(text):
    return text.split(" ", 1)[1]


for pattern, text in [
    ("{items:Item+}", "a lamp, a kettle, a radio"),
    ("{items:Item+}", "a lamp"),
    ("{items:Item+}", ""),
    ("{items:Item*}", ""),
    ("{item:Item?}", "a lamp"),
    ("{item:Item?}", ""),
]:
    result = cfparse.Parser(pattern, extra_types={"Item": parse_item}).parse(text)
    print(f"{pattern:15} {text!r:30} ->", result.named if result else None)
`, name: 'main.py', command: 'python', project: false, expect: "{items:Item+}   'a lamp, a kettle, a radio'    -> {'items': ['lamp', 'kettle', 'radio']}\n{items:Item+}   'a lamp'                       -> {'items': ['lamp']}\n{items:Item+}   ''                             -> None\n{items:Item*}   ''                             -> {'items': []}\n{item:Item?}    'a lamp'                       -> {'item': 'lamp'}\n{item:Item?}    ''                             -> {'item': None}\n" },
            'cfparse separates items with commas, and English ends a list with "and". So the step takes the comma-separated part as the list and the last item as a field of its own:',
            { run: g`=== features/several.feature (read-only) ===
Feature: Booking several items

  Rule: A visitor holds at most 2 bookings in one session

    Example: Two items at once
      When Sam books slots for a lamp and a jacket
      Then Sam holds bookings for a lamp and a jacket

    Example: A third item is refused
      When Sam books slots for a lamp, a jacket and a bike
      Then Sam holds bookings for a lamp and a jacket
=== features/steps/items.py ===
import parse
from behave import register_type, then, use_step_matcher, when

from cafe import Refused

use_step_matcher("cfparse")


@parse.with_pattern(r"an? \w+")
def parse_item(text):
    return text.split(" ", 1)[1]


register_type(Item=parse_item)


@when("{visitor} books slots for {items:Item+} and {last:Item}")
def step_impl(context, visitor, items, last):
    print(repr(items), repr(last))
    for item in items + [last]:
        try:
            context.cafe.book(visitor, item)
        except Refused:
            break


@then("{visitor} holds bookings for {items:Item+} and {last:Item}")
def step_impl(context, visitor, items, last):
    held = [booking.item for booking in context.cafe.bookings_for(visitor)]
    assert held == items + [last], f"{visitor} holds bookings for {held}"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: Booking several items\n\n  Rule: A visitor holds at most 2 bookings in one session\n\n    Example: Two items at once\n['lamp'] 'jacket'\n      When Sam books slots for a lamp and a jacket ... passed\n      Then Sam holds bookings for a lamp and a jacket ... passed\n\n    Example: A third item is refused\n['lamp', 'jacket'] 'bike'\n      When Sam books slots for a lamp, a jacket and a bike ... passed\n      Then Sam holds bookings for a lamp and a jacket ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            '`items` arrived as a list of item names, already stripped of their articles by `parse_item`, one per comma-separated part. With two items, the list has one. The type for one item says only what an item looks like, "a" or "an" and a word, and whether the café repairs it is still the café\'s decision.',
            { pitfall: 'A list in a step is easy to overuse. "Sam books slots for a lamp, a jacket and a bike" is one event with three things in it, which is fine. A list of steps hidden inside one sentence ("Sam books, cancels and books again") is a script, and lesson 12 splits it into examples.' },
          ],
        },
        {
          title: 'People and things by name',
          body: [
            'A plain `{visitor}` field gives the step a string, which is often enough. A type can say more: that a visitor is a name with a capital letter, and that the value is a visitor, not just text.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: Nobody in particular
      Given a visitor has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/visitors.py ===
from dataclasses import dataclass

import parse
from behave import given, register_type, then, when


@dataclass(frozen=True)
class Visitor:
    name: str


@parse.with_pattern(r"[A-Z][a-z]+")
def parse_visitor(text):
    return Visitor(text)


register_type(Visitor=parse_visitor)


@given("{visitor:Visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor.name, item)


@when("{visitor:Visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor.name, item)


@then("{visitor:Visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    print(visitor, visitor == Visitor("Sam"))
    held = context.cafe.bookings_for(visitor.name)
    assert len(held) == count, f"{visitor.name} holds {len(held)} bookings"
` + ENV, project: 'bare', args: ['--no-capture'], exits: 1 },
            'Each step receives a `Visitor`. Two values made from the same name are equal, because the dataclass compares by value, so "Sam" means the same visitor in every step. And "a visitor" does not fit the pattern, so the binding itself holds the house rule from lesson 13: steps name people.',
            'Notice what the converter cannot do. It receives only the text: no `context`, no café. It cannot look Sam up in this scenario\'s world, and it must not try to remember Sam in a variable of its own, because that variable would outlive the scenario and leak into the next one. A converter returns a value. Finding the booking, the offer or the person that value refers to is the step\'s job, through `context`, which lesson 17 is about.',
          ],
        },
        {
          title: 'Tables into objects',
          body: [
            'A data table arrives in `context.table`. Its first row is the **headings**, and iterating over it gives the other rows. A row can be read by heading, `row["slot"]`, or turned into a dictionary with `row.as_dict()`. Every cell is a string: a table has no types, so convert the cells with the same functions your fields use.',
            { run: g`=== features/door.feature (read-only) ===
Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Bookings made out of order
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | kettle | 11:00 |
        | Sam     | lamp   | 10:00 |
      Then the door list shows:
        | slot  | visitor | item   |
        | 10:00 | Sam     | lamp   |
        | 11:00 | Lena    | kettle |
=== features/steps/door.py ===
from behave import given, then


@given("these bookings:")
def step_impl(context):
    context.table.require_columns(["visitor", "item", "slot"])
    print(context.table.headings)
    for row in context.table:
        print(dict(row.as_dict()))
        context.cafe.book(row["visitor"], row["item"], row["slot"])


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    names = ("slot", "visitor", "item", "status")
    actual = [[dict(zip(names, line))[column] for column in columns] for line in context.cafe.door_list()]
    expected = [row.cells for row in context.table]
    assert actual == expected, f"the door list is {actual}"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: The door list\n\n  Rule: The door list shows the day's bookings in slot order with each visitor's status\n\n    Example: Bookings made out of order\n['visitor', 'item', 'slot']\n{'visitor': 'Lena', 'item': 'kettle', 'slot': '11:00'}\n{'visitor': 'Sam', 'item': 'lamp', 'slot': '10:00'}\n      Given these bookings: ... passed\n        | visitor | item   | slot  |\n        | Lena    | kettle | 11:00 |\n        | Sam     | lamp   | 10:00 |\n      Then the door list shows: ... passed\n        | slot  | visitor | item   |\n        | 10:00 | Sam     | lamp   |\n        | 11:00 | Lena    | kettle |\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n" },
            'The `Then` reads its headings to decide which columns to compare, so a table may leave out `status` when the example is not about it (lesson 7). The `Given` starts with `require_columns`, which checks the headings before any row is used. Without it, a table that lacks a column fails at `row["slot"]` instead. Here are both messages, from a table built in plain Python:',
            { run: g`from behave.model import Table

# The table from a feature that left out the slot column.
table = Table(["visitor", "item"], rows=[["Lena", "kettle"], ["Sam", "lamp"]])
row = table[0]
print(dict(row.as_dict()))
try:
    row["slot"]
except KeyError as error:
    print("KeyError:", error)
try:
    table.require_columns(["visitor", "item", "slot"])
except AssertionError as error:
    print("AssertionError:", error)
`, name: 'main.py', command: 'python', project: false, expect: "{'visitor': 'Lena', 'item': 'kettle'}\nKeyError: '\"slot\" is not a row heading'\nAssertionError: REQUIRE COLUMN: slot (columns: visitor, item)\n" },
            'In a run, either one fails the step, and both name the column. `require_columns` says more: it lists the columns the table does have, which makes a misspelt heading obvious, and it sits at the top of the step, where it doubles as a statement of what the table must contain.',
            'A table that describes one thing, a key in the first column and its value in the second, is a **vertical** table. behave still takes the first row as headings, so the first key and value end up there. Put them back before reading it as a dictionary:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A chosen slot
      Given Sam has this booking:
        | item | lamp  |
        | slot | 10:30 |
      Then the electrical bench has 5 free slots
=== features/steps/bookings.py ===
from behave import given, then


@given("{visitor} has this booking:")
def step_impl(context, visitor):
    print(context.table.headings)
    fields = dict([context.table.headings] + [row.cells for row in context.table])
    print(fields)
    context.cafe.book(visitor, fields["item"], fields["slot"])


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
` + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: Booking a repair\n\n  Rule: A booking takes one free slot on the bench that repairs the item\n\n    Example: A chosen slot\n['item', 'lamp']\n{'item': 'lamp', 'slot': '10:30'}\n      Given Sam has this booking: ... passed\n        | item | lamp  |\n        | slot | 10:30 |\n      Then the electrical bench has 5 free slots ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n" },
            { aside: ['Gherkin itself has no idea of headings: a table is rows of cells. Here is what the reference parser compiles the example above to, every row alike:', { run: g`Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A chosen slot
      Given Sam has this booking:
        | item | lamp  |
        | slot | 10:30 |
      Then the electrical bench has 5 free slots
`, name: 'features/booking.feature', command: 'pickles', expect: "Pickle 1: A chosen slot\n  Context  Sam has this booking:\n           | item | lamp |\n           | slot | 10:30 |\n  Outcome  the electrical bench has 5 free slots\n1 pickle\n" }, 'Headings are an agreement between a table and its step definition, and behave builds that agreement in by taking the first row. A step that wants every row, such as one reading a vertical table, has to ask for the headings back.'], title: 'In behave' },
          ],
        },
        {
          title: 'Doc strings: context.text',
          body: [
            'A doc string arrives in `context.text` as a string, with the indentation up to its opening delimiter removed (lesson 7). The usual comparison is with something long, such as the confirmation in R8, and a plain `assert` that prints both texts leaves you to spot the difference yourself.',
            '`context.text` is a `str` that also has an `assert_equals(actual)` method, which fails with a line-by-line difference. To see it, this cell\'s `environment.py` puts a faulty café in place, one whose confirmation leaves out the room:',
            { run: g`=== features/confirmation.feature (read-only) ===
Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's lamp
      When Sam books a slot for a lamp
      Then Sam receives this confirmation:
        """
        Hello Sam,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: Back room
        Item: lamp
        """
=== features/steps/messages.py ===
from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} receives this confirmation:")
def step_impl(context, visitor):
    messages = context.cafe.messages_for(visitor)
    assert messages, f"{visitor} received no messages"
    context.text.assert_equals(messages[-1])
=== features/environment.py ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe


def before_all(context):
    # A faulty café: the confirmation leaves out the room.
    cafe.rules.RULES = replace(cafe.rules.RULES, confirmation_lines=("Time", "Item"))


def before_scenario(context, scenario):
    context.cafe = Cafe()
`, project: 'bare', exits: 1 },
            'The difference shows the lines around the change. The line marked `-` is in the feature and missing from the message; a line in the message and not in the feature would be marked `+`. (The `;` after the last line is part of behave\'s message, not of either text.) Delete the `before_all` hook and the example passes.',
          ],
        },
        {
          title: 'Relative dates as types',
          body: [
            'Rules about time need dates, and a feature with a calendar date in it is true for one day only. The café\'s features say "14 days before the session" and "the day before the session at 18:00". A type can turn those phrases into a `datetime`, anchored to the café\'s session date and never to the real today, so that every step about time understands the same phrases:',
            { run: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: At closing time
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed

    Example: On the day
      Given it is 09:30 on the day of the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
=== features/steps/moments.py ===
import re
from datetime import datetime, time, timedelta

import parse
from behave import given, register_type

from cafe import SESSION_DATE

BEFORE = r"(?:(\d+) days?|the day) before the session(?: at (\d{1,2}):(\d{2}))?"
ON_THE_DAY = r"(\d{1,2}):(\d{2}) on the day of the session"


@parse.with_pattern(r"(?:\d+ days?|the day) before the session(?: at \d{1,2}:\d{2})?|\d{1,2}:\d{2} on the day of the session")
def parse_moment(text):
    if match := re.fullmatch(BEFORE, text):
        days, hour, minute = match.groups()
        day = SESSION_DATE - timedelta(days=int(days or 1))
        return datetime.combine(day, time(int(hour or 12), int(minute or 0)))
    hour, minute = re.fullmatch(ON_THE_DAY, text).groups()
    return datetime.combine(SESSION_DATE, time(int(hour), int(minute)))


register_type(Moment=parse_moment)


@given("it is {now:Moment}")
def step_impl(context, now):
    print(now)
    context.cafe.clock.set(now)
` + BOOKING_STEPS + ENV, project: 'bare', args: ['--no-capture'], expect: "Feature: The booking window\n\n  Rule: Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Example: Fourteen days before, booking is open\n2026-05-30 12:00:00\n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then the booking is accepted ... passed\n\n    Example: At closing time\n2026-06-12 18:00:00\n      Given it is the day before the session at 18:00 ... passed\n      When Sam books a slot for a lamp ... passed\n      Then the booking is refused because booking has closed ... passed\n\n    Example: On the day\n2026-06-13 09:30:00\n      Given it is 09:30 on the day of the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then the booking is refused because booking has closed ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n3 scenarios passed, 0 failed, 0 skipped\n9 steps passed, 0 failed, 0 skipped\n" },
            'The `Given` is one line, because the type does the work, and any later step can take a `{when:Moment}` too: an offer that expires at a moment, a check-in at a moment. The pattern given to `with_pattern` says which phrases are moments; the converter matches the text again, with groups, to pick out the numbers.',
            'The dates printed belong to the café\'s session, 13 June 2026, whatever the date is where you run it. Lesson 21 builds on this: a clock the steps control, "24 hours pass" without waiting, and no `sleep`.',
          ],
        },
      ],
      takeaways: [
        'Convert text into the café\'s values once, at the boundary, with a registered type. Step functions then work with times, durations and results, not strings.',
        'A type is a function with a `pattern`. Text that does not fit the pattern leaves the step undefined; text that fits but cannot be converted makes the step an error, with the converter\'s message.',
        'A fixed set of words from the glossary deserves a choice type. A rule the café enforces does not: let the text reach the café, so an example can show the refusal.',
        'cfparse adds cardinality: `{items:Item+}` is a comma-separated list of one or more, built from the type for one item.',
        'Converters receive only text. Return values, such as a `Visitor`, and look up what they refer to in the step, through `context`.',
        '`context.table` gives headings and rows of strings; check required columns before using any row. `context.text` holds a doc string, and `assert_equals` prints a difference.',
      ],
      quiz: [
        {
          q: 'A type registered with `register_type(Time=parse_time)` is used as `{clock:Time}`. What does `parse_time` receive, and what should it return?',
          options: [
            { t: 'The matched text, such as `"17:59"`, and the value the step should get, such as `time(17, 59)`', ok: true, why: 'A converter turns the text its pattern matched into a domain value. The step function receives the value.' },
            { t: 'The whole step text, and `True` or `False` for whether it matches', why: 'Matching is done by the pattern attribute. The converter only sees the part its field matched, and returns a value.' },
            { t: '`context` and the text, and nothing: it sets `context.clock` itself', why: 'A converter gets no `context`. It runs while behave matches the step, before the step function, and must return a value.' },
            { t: 'The text, and the same text, checked', why: 'Then the step would still receive a string, and every step would still parse it. The point is to return the domain value.' },
          ],
        },
        {
          q: 'A step reads `Given it is the day before the session at noon`. Its only definition is `@given("it is the day before the session at {clock:Time}")`, and `Time`\'s pattern is `\\d{1,2}:\\d{2}`. What happens?',
          options: [
            { t: 'The step is undefined', ok: true, why: '"noon" does not fit the type\'s pattern, so the definition does not match, exactly as if it did not exist.' },
            { t: 'The step is an error with the converter\'s message', why: 'That happens when the text fits the pattern but the converter raises, as "17:69" does. Here the converter is never called.' },
            { t: 'The step passes with `clock` set to `None`', why: 'A field never matches nothing. Without a match there is no call at all.' },
            { t: 'behave stops with `AmbiguousStep`', why: 'Ambiguity is about two definitions matching. Here none does.' },
          ],
        },
        {
          q: 'Which matcher lets one field match "a lamp, a kettle" as a list of items?',
          options: [
            { t: 'cfparse, with a field such as `{items:Item+}`', ok: true, why: 'Cardinality fields are what cfparse adds to parse. It builds the list type from the type for one item.' },
            { t: 'parse, with `{items:Item}`', why: 'Plain parse has no cardinality. `{items:Item}` matches one item; with the pattern `an? \\w+` it would not match a list at all.' },
            { t: 're, with a named group', why: 'A regular expression can match the text, but it passes a string. Splitting it into a list is then up to the step.' },
            { t: 'Any of them: behave splits fields on commas', why: 'behave never splits a field by itself. Only cfparse\'s cardinality fields produce lists.' },
          ],
        },
        {
          kind: 'predict',
          q: 'What does this run print? Only the `print` calls are shown: the formatter and the summary are switched off.',
          code: g`=== features/door.feature ===
Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Two bookings
      Given these bookings:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:30 |
        | Lena    | kettle | 10:00 |
=== features/steps/door.py ===
from behave import given


@given("these bookings:")
def step_impl(context):
    for row in context.table:
        print(dict(row.as_dict()))
`,
          project: 'bare',
          format: 'null',
          args: ['--no-capture', '--no-summary'],
          answer: "{'visitor': 'Sam', 'item': 'lamp', 'slot': '10:30'}\n{'visitor': 'Lena', 'item': 'kettle', 'slot': '10:00'}",
          hint: 'The heading row is not one of the rows you iterate over, and a table has no types.',
          explain: 'The first row of the table supplies the keys and is not itself a row. Every value is a string, the slot included: a table has no types, so a step that needs a `time` converts the cell itself.',
        },
        {
          q: 'Five steps take a time of day. Where should "17:59" become a `time`?',
          options: [
            { t: 'In one registered type that all five patterns use', ok: true, why: 'Once, at the boundary: one conversion, one place that says what a time looks like, and steps that receive values.' },
            { t: 'In each step function, with `split(":")`', why: 'That is five parsers that will drift apart, and five steps that accept any text until they crash.' },
            { t: 'In the café, which should accept strings everywhere', why: 'The café works in its own values. Parsing the feature\'s wording is the binding\'s job, and the café should not know how features are worded.' },
            { t: 'In the feature, by writing `time(17, 59)`', why: 'The feature is for Noor to read. It says 17:59, as people do.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these are worth a custom type?',
          options: [
            { t: 'A time of day, such as 17:59', ok: true, why: 'It has a shape and a domain value, and many steps use it.' },
            { t: 'A duration, such as 90 minutes', ok: true, why: 'A `timedelta` is more useful than a number and a word, and "1 hour" and "90 minutes" should mean what they say in every step.' },
            { t: 'A repair result: fixed, not fixed or needs a part', ok: true, why: 'A fixed set of words from the glossary. A mistyped result is caught by the binding.' },
            { t: 'The reason in `the booking is refused because …`', why: 'It is compared word for word with what the café says. A type listing the reasons would copy the café\'s messages into the binding and hide a change in them.' },
            { t: 'Whether the café repairs an item', why: 'That is a rule the café enforces (R1). An example of a refused item has to reach the café, so the binding must not filter it out.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'A step reads a table of bookings, and someone heads a column `time` where the step expects `slot`. Which failure helps most?',
          options: [
            { t: 'One from `require_columns` at the top of the step: `REQUIRE COLUMN: slot (columns: visitor, item, time)`', ok: true, why: 'It names the missing column and lists the ones that are there, so the mistake is plain, and it comes from the line that states what the table must contain.' },
            { t: 'The `KeyError` from `row["slot"]` inside the loop', why: 'It does name the column, but not what the table has instead, and it comes from inside the loop rather than from a statement of what the step needs.' },
            { t: 'None: the step should use `row.get("slot")` and book the first free slot', why: 'Then a misspelt heading is silently ignored, and the example means something other than what its author wrote. A table is an agreement, and breaking it should be loud.' },
            { t: 'None: the step should skip the rows it cannot read', why: 'A step that quietly does less than the example says will pass for the wrong reason.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'a-time-type',
          title: 'A time type',
          level: 'warm-up',
          project: 'bare',
          prompt: [
            'The step in `time.py` parses its time inside the function, and it matches any text at all. Write a converter `parse_time` that turns "17:59" into a `datetime.time`, give it a pattern with `parse.with_pattern`, register it as `Time`, and use `{clock:Time}` in the step.',
            'The `When` and `Then` steps are in `bookings.py`, which you cannot change.',
          ],
          starter: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking closes at 18:00 the day before the session

    Example: A minute before closing
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: At closing time
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
=== features/steps/time.py ===
from datetime import datetime, time, timedelta

import parse
from behave import given, register_type

from cafe import SESSION_DATE


@given("it is the day before the session at {clock}")
def step_impl(context, clock):
    hour, minute = map(int, clock.split(":"))
    day_before = SESSION_DATE - timedelta(days=1)
    context.cafe.clock.set(datetime.combine(day_before, time(hour, minute)))
` + BOOKING_STEPS + ENV,
          solution: g`=== features/window.feature (read-only) ===
Feature: The booking window

  Rule: Booking closes at 18:00 the day before the session

    Example: A minute before closing
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: At closing time
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
=== features/steps/time.py ===
from datetime import datetime, time, timedelta

import parse
from behave import given, register_type

from cafe import SESSION_DATE


@parse.with_pattern(r"\d{1,2}:\d{2}")
def parse_time(text):
    hour, minute = map(int, text.split(":"))
    return time(hour, minute)


register_type(Time=parse_time)


@given("it is the day before the session at {clock:Time}")
def step_impl(context, clock):
    day_before = SESSION_DATE - timedelta(days=1)
    context.cafe.clock.set(datetime.combine(day_before, clock))
` + BOOKING_STEPS + ENV,
          hints: [
            'A converter is an ordinary function that takes the text and returns a value. `@parse.with_pattern(r"...")` above it sets the text it accepts.',
            'The pattern for a time is `r"\\d{1,2}:\\d{2}"`. Register it with `register_type(Time=parse_time)` before the step\'s decorator.',
            'Change the field to `{clock:Time}`, and use `clock` directly in `datetime.combine(day_before, clock)`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'They pin the closing time', body: g`must_run()
must_catch("closes-17")
must_catch("closes-1801")` },
            { label: 'The step receives a time', body: DEFS + g`from datetime import time
run()
found = definitions("given", "it is the day before the session at 17:59")
assert found, "no definition matches “it is the day before the session at 17:59”"
values = list(found[0][1].values())
assert time(17, 59) in values, f"the step receives {found[0][1]}; with {{clock:Time}} it should receive time(17, 59)"` },
            { label: 'Text that is not a time does not match', body: DEFS + g`run()
found = definitions("given", "it is the day before the session at noon")
assert not found, "“it is the day before the session at noon” still matches. Give parse_time a pattern, with parse.with_pattern, that accepts only a time such as 17:59."` },
          ],
        },
        {
          id: 'a-duration-type',
          title: 'A duration type',
          level: 'core',
          project: 'bare',
          prompt: [
            'Time passes in hours, in minutes, or in both, and `durations.py` has a definition for each of the first two. The third example says "2 hours and 10 minutes" and has none. Write a type `Duration` that turns all three forms into a `datetime.timedelta`, and replace the two definitions with one: `{duration:Duration} pass`.',
            'The type should also understand "1 hour" and "1 minute", which other steps will use. The other steps are in `visits.py`, which you cannot change.',
          ],
          starter: g`=== features/no_shows.feature (read-only) ===
Feature: No-shows

  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes after the slot starts
      Given Sam has booked the 10:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 10 minutes pass
      Then Sam is a no-show

    Example: Nine minutes after the slot starts
      Given Sam has booked the 10:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 9 minutes pass
      Then Sam is not a no-show

    Example: Ten minutes into a later slot
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 2 hours and 10 minutes pass
      Then Sam is a no-show
=== features/steps/durations.py ===
from behave import when


@when("{hours:d} hours pass")
def step_impl(context, hours):
    context.cafe.clock.advance(hours=hours)


@when("{minutes:d} minutes pass")
def step_impl(context, minutes):
    context.cafe.clock.advance(minutes=minutes)
=== features/steps/visits.py (read-only) ===
from datetime import datetime, time

from behave import given, then

from cafe import SESSION_DATE


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.cafe.book(visitor, item, slot)


@given("it is {clock} on the day of the session")
def step_impl(context, clock):
    hour, minute = map(int, clock.split(":"))
    context.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))


@then("{visitor} is a no-show")
def step_impl(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" in statuses, f"{visitor}'s bookings are {statuses}"


@then("{visitor} is not a no-show")
def step_impl(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" not in statuses, f"{visitor} is a no-show"
` + ENV,
          solution: g`=== features/no_shows.feature (read-only) ===
Feature: No-shows

  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes after the slot starts
      Given Sam has booked the 10:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 10 minutes pass
      Then Sam is a no-show

    Example: Nine minutes after the slot starts
      Given Sam has booked the 10:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 9 minutes pass
      Then Sam is not a no-show

    Example: Ten minutes into a later slot
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When 2 hours and 10 minutes pass
      Then Sam is a no-show
=== features/steps/durations.py ===
import re
from datetime import timedelta

import parse
from behave import register_type, when


@parse.with_pattern(r"\d+ hours?(?: and \d+ minutes?)?|\d+ minutes?")
def parse_duration(text):
    total = timedelta()
    for number, unit in re.findall(r"(\d+) (hour|minute)", text):
        total += timedelta(hours=int(number)) if unit == "hour" else timedelta(minutes=int(number))
    return total


register_type(Duration=parse_duration)


@when("{duration:Duration} pass")
def step_impl(context, duration):
    context.cafe.clock.now += duration
=== features/steps/visits.py (read-only) ===
from datetime import datetime, time

from behave import given, then

from cafe import SESSION_DATE


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.cafe.book(visitor, item, slot)


@given("it is {clock} on the day of the session")
def step_impl(context, clock):
    hour, minute = map(int, clock.split(":"))
    context.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))


@then("{visitor} is a no-show")
def step_impl(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" in statuses, f"{visitor}'s bookings are {statuses}"


@then("{visitor} is not a no-show")
def step_impl(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" not in statuses, f"{visitor} is a no-show"
` + ENV,
          solutionNote: 'The pattern accepts the shapes; the converter adds up whatever hours and minutes it finds. `context.cafe.clock.advance(minutes=…)` would do as well as adding the `timedelta` to `clock.now`.',
          hints: [
            'Start with the pattern. Two alternatives: hours with optional minutes after "and", or minutes alone. `s?` makes the plural optional.',
            'A pattern that works: `r"\\d+ hours?(?: and \\d+ minutes?)?|\\d+ minutes?"`.',
            'In the converter, `re.findall(r"(\\d+) (hour|minute)", text)` gives pairs such as `("2", "hour")` and `("10", "minute")`. Add up a `timedelta` for each, register it as `Duration`, and write `@when("{duration:Duration} pass")`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'They pin the ten minutes', body: g`must_run()
must_catch("no-show-5")
must_catch("no-show-15")` },
            { label: 'A Duration type is registered and converts each form', body: g`import re
from datetime import timedelta
from behave.matchers import ParseMatcher
run()
convert = ParseMatcher.TYPE_REGISTRY.get("Duration")
assert convert is not None, "register a type called Duration with register_type(Duration=...)"
pattern = getattr(convert, "pattern", None)
assert pattern, "give the converter a pattern with @parse.with_pattern(...)"
for text, expected in [("1 hour", timedelta(hours=1)), ("1 minute", timedelta(minutes=1)), ("90 minutes", timedelta(minutes=90)), ("2 hours", timedelta(hours=2)), ("2 hours and 10 minutes", timedelta(hours=2, minutes=10))]:
    assert re.fullmatch(pattern, text), f"the Duration pattern does not accept “{text}”"
    assert convert(text) == expected, f"Duration turns “{text}” into {convert(text)!r}, not {expected!r}"` },
            { label: 'One definition for time passing, receiving a timedelta', body: DEFS + g`from datetime import timedelta
run()
functions = set()
for text, expected in [("10 minutes pass", timedelta(minutes=10)), ("2 hours pass", timedelta(hours=2)), ("2 hours and 10 minutes pass", timedelta(hours=2, minutes=10))]:
    found = definitions("when", text)
    assert len(found) == 1, f"{len(found)} definitions match “{text}”; write one"
    definition, values = found[0]
    assert expected in values.values(), f"for “{text}” the step receives {values}; it should receive {expected!r}"
    functions.add(definition.func)
assert len(functions) == 1, "hours and minutes still run different functions; write one"` },
          ],
        },
        {
          id: 'table-to-bookings',
          title: 'From a table to bookings',
          level: 'core',
          project: 'bare',
          prompt: [
            'Write both table steps in `door.py`. `Given these bookings:` makes a booking for each row, with the columns `visitor`, `item` and `slot`; if a column is missing, it fails before booking anything, with a message that names the column. `Then the door list shows:` compares the door list with the table, using only the columns the table has, in the table\'s order.',
            'The café: `context.cafe.book(visitor, item, slot)`, and `context.cafe.door_list()`, which returns one tuple per booking: `(slot, visitor, item, status)`, in the order the door volunteer reads them.',
          ],
          starter: g`=== features/door.feature (read-only) ===
Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Bookings made out of order
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | kettle | 11:00 |
        | Sam     | lamp   | 10:00 |
        | Tom     | jacket | 10:30 |
      Then the door list shows:
        | slot  | visitor | item   |
        | 10:00 | Sam     | lamp   |
        | 10:30 | Tom     | jacket |
        | 11:00 | Lena    | kettle |
=== features/steps/door.py ===
from behave import given, then
` + ENV,
          solution: g`=== features/door.feature (read-only) ===
Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Bookings made out of order
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | kettle | 11:00 |
        | Sam     | lamp   | 10:00 |
        | Tom     | jacket | 10:30 |
      Then the door list shows:
        | slot  | visitor | item   |
        | 10:00 | Sam     | lamp   |
        | 10:30 | Tom     | jacket |
        | 11:00 | Lena    | kettle |
=== features/steps/door.py ===
from behave import given, then

COLUMNS = ("slot", "visitor", "item", "status")


@given("these bookings:")
def step_impl(context):
    context.table.require_columns(["visitor", "item", "slot"])
    for row in context.table:
        context.cafe.book(row["visitor"], row["item"], row["slot"])


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    rows = [dict(zip(COLUMNS, line)) for line in context.cafe.door_list()]
    actual = [[row[column] for column in columns] for row in rows]
    expected = [row.cells for row in context.table]
    assert actual == expected, "the door list is\n" + "\n".join(" | ".join(cells) for cells in actual)
` + ENV,
          hints: [
            'Iterate over `context.table` for the rows, and read cells by heading: `row["visitor"]`. `context.table.headings` lists the columns the table has.',
            '`context.table.require_columns(["visitor", "item", "slot"])` checks the headings before the loop and fails with a message naming the missing one.',
            'For the `Then`, turn each tuple into a dictionary with `dict(zip(("slot", "visitor", "item", "status"), line))`, pick the table\'s columns from each, and compare that list of lists with `[row.cells for row in context.table]`.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'It fails when the door list is in booking order', body: g`must_run()
must_catch("door-list-unsorted")` },
            { label: 'A table may name other columns, in any order', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Status and visitor\n    Given these bookings:\n      | slot  | item | visitor |\n      | 10:30 | coat | Tom     |\n      | 10:00 | lamp | Sam     |\n    Then the door list shows:\n      | visitor | status |\n      | Sam     | booked |\n      | Tom     | booked |\n")
assert result.ok, "a door list table with the columns visitor and status, and a bookings table with its columns in another order, should pass: " + result.why()` },
            { label: 'A wrong door list fails', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Wrong order\n    Given these bookings:\n      | visitor | item | slot  |\n      | Sam     | lamp | 10:00 |\n      | Tom     | coat | 10:30 |\n    Then the door list shows:\n      | visitor |\n      | Tom     |\n      | Sam     |\n")
assert not result.undefined, "define both table steps first: " + result.why()
assert not result.ok, "a door list in the wrong order passed; the Then must compare the rows"` },
            { label: 'A missing column is named', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: A column left out\n    Given these bookings:\n      | visitor | slot  |\n      | Sam     | 10:00 |\n")
assert not result.undefined, "define both table steps first: " + result.why()
assert not result.ok, "a bookings table without an item column passed"
assert "item" in result.why(), "the failure should name the missing column: " + result.why()` },
          ],
        },
        {
          id: 'three-results',
          title: 'Three results',
          level: 'core',
          project: 'bare',
          prompt: [
            'Write a type `Result` for the café\'s three results, fixed, not fixed and needs a part, so that any other word does not match. Then write the `When` and the `Then` in `results.py`, both using `{result:Result}`.',
            'The café: `context.cafe.record_result(visitor, item, result)` records a result and raises `Refused` when it refuses; `context.cafe.booking(visitor, item).result` is the result recorded so far. The other steps are in `bookings.py`, which you cannot change.',
          ],
          starter: g`=== features/results.feature (read-only) ===
Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: A tested lamp is recorded as fixed
      Given Sam has booked a slot for a lamp
      And Sam's lamp has passed the safety test
      When Ade records Sam's lamp as fixed
      Then Sam's lamp is recorded as fixed

    Example: An untested lamp cannot be recorded as fixed
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test

    Example: An untested lamp can still need a part
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as needs a part
      Then Sam's lamp is recorded as needs a part
=== features/steps/results.py ===
from behave import register_type, then, when
from parse_type import TypeBuilder

from cafe import Refused
=== features/steps/bookings.py (read-only) ===
from behave import given, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("{visitor}'s {item} has passed the safety test")
def step_impl(context, visitor, item):
    context.cafe.pass_safety_test(visitor, item)


@then("the result is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the result was recorded"
    assert context.refusal == reason, f"the result was refused because {context.refusal}"
` + ENV,
          solution: g`=== features/results.feature (read-only) ===
Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: A tested lamp is recorded as fixed
      Given Sam has booked a slot for a lamp
      And Sam's lamp has passed the safety test
      When Ade records Sam's lamp as fixed
      Then Sam's lamp is recorded as fixed

    Example: An untested lamp cannot be recorded as fixed
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test

    Example: An untested lamp can still need a part
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as needs a part
      Then Sam's lamp is recorded as needs a part
=== features/steps/results.py ===
from behave import register_type, then, when
from parse_type import TypeBuilder

from cafe import Refused

register_type(Result=TypeBuilder.make_choice(["fixed", "not fixed", "needs a part"]))


@when("{repairer} records {visitor}'s {item} as {result:Result}")
def step_impl(context, repairer, visitor, item, result):
    try:
        context.cafe.record_result(visitor, item, result)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor}'s {item} is recorded as {result:Result}")
def step_impl(context, visitor, item, result):
    recorded = context.cafe.booking(visitor, item).result
    assert recorded == result, f"the {item} is recorded as {recorded or 'nothing yet'}"
=== features/steps/bookings.py (read-only) ===
from behave import given, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("{visitor}'s {item} has passed the safety test")
def step_impl(context, visitor, item):
    context.cafe.pass_safety_test(visitor, item)


@then("the result is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the result was recorded"
    assert context.refusal == reason, f"the result was refused because {context.refusal}"
` + ENV,
          hints: [
            '`TypeBuilder.make_choice([...])` returns a converter whose pattern is the words as alternatives. Register it with `register_type(Result=...)`.',
            'The `When` catches `Refused` and keeps the reason in `context.refusal`, or `None`, because the read-only `Then` reads it.',
            'The `Then` is `@then("{visitor}\'s {item} is recorded as {result:Result}")`, comparing `context.cafe.booking(visitor, item).result` with `result`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'It fails against a café that needs no safety test', body: g`must_run()
must_catch("no-safety-test")` },
            { label: 'The three results match, and other words do not', body: DEFS + g`run()
for result in ["fixed", "not fixed", "needs a part"]:
    found = definitions("when", f"Ade records Sam's lamp as {result}")
    assert found, f"“Ade records Sam's lamp as {result}” does not match"
    assert result in found[0][1].values(), f"“Ade records Sam's lamp as {result}” should pass “{result}”; it passes {found[0][1]}"
assert not definitions("when", "Ade records Sam's lamp as repaired"), "“Ade records Sam's lamp as repaired” matches; the Result type should accept only the three results"` },
            { label: 'The Then uses the type too', body: DEFS + g`run()
assert definitions("then", "Sam's lamp is recorded as not fixed"), "“Sam's lamp is recorded as not fixed” does not match"
assert not definitions("then", "Sam's lamp is recorded as mended"), "“Sam's lamp is recorded as mended” matches; use {result:Result} in the Then as well"` },
            { label: 'The Then compares the result', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Not what was recorded\n    Given Lena has booked a slot for a coat\n    When Ade records Lena's coat as not fixed\n    Then Lena's coat is recorded as fixed\n")
assert not result.undefined, "define the When and the Then first: " + result.why()
assert not result.ok, "Lena's coat was recorded as not fixed, and “Then Lena's coat is recorded as fixed” passed"` },
          ],
        },
        {
          id: 'a-list-of-items',
          title: 'A list of items',
          level: 'stretch',
          project: 'bare',
          prompt: [
            'Sam brings several items and books them in one go. Write `items.py` with the cfparse matcher: a type `Item` for "a lamp" or "an iron" that gives the item\'s name without its article, a `When` that books each item in turn and keeps the first refusal, and a `Then` that checks the items Sam holds, in order.',
            'Lists end in "and", and cfparse separates items with commas, so take the comma-separated part as `{items:Item+}` and the last item as its own field. The refusal step is in `refusals.py`, which you cannot change: it reads `context.refusal`.',
          ],
          starter: g`=== features/several.feature (read-only) ===
Feature: Booking several items

  Rule: A visitor holds at most 2 bookings in one session

    Example: Two items at once
      When Sam books slots for a lamp and a jacket
      Then Sam holds bookings for a lamp and a jacket

    Example: A third item is refused
      When Sam books slots for a lamp, a jacket and a bike
      Then Sam holds bookings for a lamp and a jacket
      And the booking is refused because the booking limit is reached
=== features/steps/items.py ===
import parse
from behave import register_type, then, use_step_matcher, when

from cafe import Refused
=== features/steps/refusals.py (read-only) ===
from behave import then


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "every booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
` + ENV,
          solution: g`=== features/several.feature (read-only) ===
Feature: Booking several items

  Rule: A visitor holds at most 2 bookings in one session

    Example: Two items at once
      When Sam books slots for a lamp and a jacket
      Then Sam holds bookings for a lamp and a jacket

    Example: A third item is refused
      When Sam books slots for a lamp, a jacket and a bike
      Then Sam holds bookings for a lamp and a jacket
      And the booking is refused because the booking limit is reached
=== features/steps/items.py ===
import parse
from behave import register_type, then, use_step_matcher, when

from cafe import Refused

use_step_matcher("cfparse")


@parse.with_pattern(r"an? \w+")
def parse_item(text):
    return text.split(" ", 1)[1]


register_type(Item=parse_item)


@when("{visitor} books slots for {items:Item+} and {last:Item}")
def step_impl(context, visitor, items, last):
    context.refusal = None
    for item in items + [last]:
        try:
            context.cafe.book(visitor, item)
        except Refused as refusal:
            context.refusal = str(refusal)
            break


@then("{visitor} holds bookings for {items:Item+} and {last:Item}")
def step_impl(context, visitor, items, last):
    held = [booking.item for booking in context.cafe.bookings_for(visitor)]
    assert held == items + [last], f"{visitor} holds bookings for {held}"
=== features/steps/refusals.py (read-only) ===
from behave import then


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "every booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
` + ENV,
          hints: [
            'Switch with `use_step_matcher("cfparse")` at the top of the file, then write the `Item` type as you wrote `Time` in this lesson: `@parse.with_pattern(r"an? \\w+")` and a converter that drops the article.',
            'The `When` pattern is `"{visitor} books slots for {items:Item+} and {last:Item}"`. `items` arrives as a list; book `items + [last]` in order, and stop at the first `Refused`, keeping its reason.',
            'The `Then` uses the same two fields and compares `[booking.item for booking in context.cafe.bookings_for(visitor)]` with `items + [last]`. Set `context.refusal = None` at the start of the `When`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'They pin the limit to two, across benches', body: g`must_run()
must_catch("limit-3")
must_catch("limit-per-bench")` },
            { label: 'The items arrive as a list, from a cardinality field', body: DEFS + g`run()
found = definitions("when", "Sam books slots for a lamp, a jacket and a bike")
assert len(found) == 1, f"{len(found)} definitions match “Sam books slots for a lamp, a jacket and a bike”"
definition, values = found[0]
assert getattr(definition, "NAME", "") == "cfparse", "use the cfparse matcher and a field such as {items:Item+}"
items = []
for name, value in values.items():
    if value == "Sam":
        continue
    items += value if isinstance(value, list) else [value]
assert items == ["lamp", "jacket", "bike"], f"the step receives {values}; it should get the items lamp, jacket and bike, without their articles"` },
            { label: 'Four items work as well as three', body: PROBE + g`result = probe("Feature: Probe\n  Scenario: Four items with no limit\n    When Tom books slots for a kettle, a coat, a scooter and a radio\n    Then Tom holds bookings for a kettle, a coat, a scooter and a radio\n", fault_name="no-limit")
assert result.ok, "against a café with no limit, Tom should hold all four: " + result.why()` },
          ],
        },
      ],
    },
  );
})();
