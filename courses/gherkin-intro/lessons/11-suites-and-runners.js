// Part 6 · BDD in the workflow: lessons 23 and 24.
// Lesson 23 runs the suite the way a team does: settings in pyproject.toml, suites chosen by tag,
// reports for CI, and the upkeep that keeps the features worth reading. Lesson 24 runs the same
// feature under pytest-bdd (the "bare" project, with the step definitions in each bundle) and
// says when Gherkin is the wrong tool.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 6 · BDD in the workflow';

  // ---------- Lesson 23 ----------

  // The project's settings: a plain run leaves out slow and unfinished examples.
  const defaultsToml = g`[project]
name = "cafe-booking"
version = "0.1.0"

[tool.behave]
default_tags = ["not @slow", "not @wip"]
`;

  // One feature with every kind of tag the suites use. The @wip example's last step has no
  // definition yet: someone is still writing it.
  const suiteFeature = g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    @slow
    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

  Rule: A visitor holds at most 2 bookings in one session

    @smoke
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    @smoke
    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @wip
    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam's lamp booking is cancelled
`;

  const waitingFeature = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    Example: An offer that is not accepted in time moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
`;

  const suiteBundle = g`=== pyproject.toml ===
` + defaultsToml + g`=== features/booking.feature (read-only) ===
` + suiteFeature;

  // The CI file the smoke-suite challenge edits, and the lesson shows.
  const ciFile = expression => g`name: Café examples

on:
  push:
  pull_request:
  schedule:
    - cron: "0 2 * * *"

jobs:
  per-commit:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install behave==1.3.3
      - run: behave --tags "` + expression + g`"

  before-merge:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install behave==1.3.3
      - run: behave --junit

  nightly:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install behave==1.3.3
      - run: behave --tags "@slow"
`;

  // by-capability: the three files named for pieces of work, as they were.
  const storyFiles = {
    'features/story-142-pick-a-slot.feature': g`Feature: Story 142 · Pick a slot on a form

  Example: A lamp goes to the electrical bench
    When Sam books a slot for a lamp
    Then Sam's lamp booking is at 10:00

  Example: A chosen slot that is taken
    Given Lena has booked the 10:30 slot for a kettle
    When Sam books the 10:30 slot for a lamp
    Then the booking is refused because the 10:30 slot is taken

  Example: Moving to a free slot
    Given Sam has booked the 10:00 slot for a lamp
    When Sam moves the lamp booking to 11:30
    Then Sam's lamp booking is at 11:30
`,
    'features/sprint-7-fixes.feature': g`Feature: Sprint 7 fixes

  Example: A cancelled booking does not count
    Given Sam has booked a slot for a lamp
    And Sam has cancelled the kettle booking
    When Sam books a slot for a toaster
    Then Sam holds 2 bookings

  Example: Cancelling too late
    Given Sam has booked the 12:00 slot for a lamp
    And it is 10:01 on the day of the session
    When Sam cancels the lamp booking
    Then the cancellation is refused because it is too late to cancel
`,
    'features/book-88-third-booking-bug.feature': g`Feature: BOOK-88 · Third booking was accepted

  Example: A third booking is refused
    Given Sam has booked a slot for a lamp
    And Sam has booked a slot for a kettle
    When Sam books a slot for a toaster
    Then the booking is refused because the booking limit is reached
`,
  };
  const storyBundle = Object.entries(storyFiles).map(([path, text]) => `=== ${path} ===\n${text}`).join('');

  const bookingByCapability = g`Feature: Booking a repair

  Visitors book a slot at the bench that repairs their item, and hold at most two.

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A chosen slot that is taken
      Given Lena has booked the 10:30 slot for a kettle
      When Sam books the 10:30 slot for a lamp
      Then the booking is refused because the 10:30 slot is taken

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
`;

  const changingByCapability = g`Feature: Changing a booking

  Visitors can cancel a booking or move it to another slot, until shortly before it starts.

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Moving to a free slot
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30

    Example: Cancelling too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`;

  // honest-quarantine: the R5 feature after someone "fixed" a flaky example.
  const quarantineToml = g`[project]
name = "cafe-booking"
version = "0.1.0"

[tool.behave]
default_tags = ["not @wip"]
`;

  const hiddenFlake = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    @skip
    Example: An offer that is not accepted in time moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      # Then Tom is offered the 10:00 slot
      # And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot
`;

  const honestFlake = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    @quarantine
    Example: An offer that is not accepted in time moves on
      Quarantined because it fails about one CI run in ten through the JSON driver.
      Ade is finding out why. It runs every night in the quarantine job.

      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot
`;

  // ---------- Lesson 24 ----------

  // The feature that runs unchanged under both runners.
  const portableFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
      And Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings
`;

  const cafeFixture = g`import pytest

from cafe import Cafe


@pytest.fixture
def cafe():
    """A fresh café for each example, as environment.py gave behave."""
    return Cafe()
`;

  const stepsFor = path => g`from pytest_bdd import given, parsers, scenarios, then, when

from cafe import Refused

scenarios("` + path + g`")


@given(parsers.parse("{visitor} has booked a slot for a {item}"))
def has_booked(cafe, visitor, item):
    cafe.book(visitor, item)


@when(parsers.parse("{visitor} books a slot for a {item}"), target_fixture="refusal")
def books(cafe, visitor, item):
    try:
        cafe.book(visitor, item)
    except Refused as refusal:
        return str(refusal)
    return None


@then("the booking is accepted")
def accepted(refusal):
    assert refusal is None, f"the booking was refused because {refusal}"


@then(parsers.parse("the booking is refused because {reason}"))
def refused_because(refusal, reason):
    assert refusal is not None, "the booking was accepted"
    assert refusal == reason, f"the booking was refused because {refusal}"


@then(parsers.parse("{visitor} holds {count:d} bookings"))
def holds(cafe, visitor, count):
    held = cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)}"
`;
  const portableSteps = stepsFor('features/booking.feature');

  const portableBundle = g`=== features/booking.feature (read-only) ===
` + portableFeature + g`=== conftest.py ===
` + cafeFixture + g`=== test_booking.py ===
` + portableSteps;

  // A feature only the reference parser accepts: an outline written with Scenario, and a doc
  // string fenced with backticks (which cannot sit inside a g`…` template).
  const fence = '```';
  const referenceFeature = g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then the booking is <outcome>

      Examples:
        | days | outcome  |
        | 14   | accepted |
        | 15   | refused  |

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation
      When Sam books a slot for a lamp
      Then Sam receives this confirmation:
        ` + fence + g`
        Hello Sam,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: Back room
        Item: lamp
        ` + fence + g`
`;

  const referenceSteps = g`from datetime import datetime, time, timedelta

from pytest_bdd import given, parsers, scenarios, then, when

from cafe import SESSION_DATE, Refused

scenarios("features/booking-and-confirmation.feature")


@given(parsers.parse("it is {days:d} days before the session"))
def days_before(cafe, days):
    cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@when(parsers.parse("{visitor} books a slot for a {item}"), target_fixture="refusal")
def books(cafe, visitor, item):
    try:
        cafe.book(visitor, item)
    except Refused as refusal:
        return str(refusal)
    return None


@then("the booking is accepted")
def accepted(refusal):
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused")
def refused(refusal):
    assert refusal is not None, "the booking was accepted"


@then(parsers.parse("{visitor} receives this confirmation:"))
def receives_confirmation(cafe, visitor, docstring):
    messages = cafe.messages_for(visitor)
    assert messages and messages[-1] == docstring, f"{visitor} received {messages}"
`;

  // A scenario that starts with And, continuing its background. The reference parser and behave
  // accept it; pytest-bdd refuses it.
  const andFeature = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Background:
      Given Sam has booked a slot for a radio
      And the electrical bench is full

    Example: The first visitor on the list is offered the slot
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot
`;

  // fixture-for-context: R3 under pytest-bdd.
  const windowFeature = g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  const windowGivens = g`from datetime import datetime, time, timedelta

import pytest
from pytest_bdd import given, parsers, scenarios, then, when

from cafe import SESSION_DATE, Cafe, Refused

scenarios("features/booking-window.feature")


@pytest.fixture
def cafe():
    return Cafe()


@given(parsers.parse("it is {days:d} days before the session"))
def days_before(cafe, days):
    cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@given(parsers.parse("it is the day before the session at {hour:d}:{minute:d}"))
def day_before_at(cafe, hour, minute):
    cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=1), time(hour, minute)))
`;

  // port-the-steps: R2 under pytest-bdd, with two visitors.
  const limitFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A cancelled booking does not count
      Given Lena has booked a slot for a jacket
      And Lena has cancelled the coat booking
      When Lena books a slot for a bike
      Then Lena holds 2 bookings
`;

  const portStarter = g`import pytest
from pytest_bdd import given, parsers, scenarios, then, when

from cafe import Cafe

scenarios("features/bookings-held.feature")


@pytest.fixture
def cafe():
    return Cafe()


# The four step definitions go here.
`;

  // pytest-instead: a feature nobody outside the team reads.
  const jsonFeature = g`Feature: JSON interface

  Scenario: Book a slot
    Given a new café
    When the client sends:
      """
      {"action": "book", "visitor": "Sam", "item": "lamp"}
      """
    Then the response is:
      """
      {"ok": true, "booking": {"visitor": "Sam", "item": "lamp", "bench": "electrical", "slot": "10:00", "status": "booked"}}
      """

  Scenario: An item the café does not repair
    Given a new café
    When the client sends:
      """
      {"action": "book", "visitor": "Sam", "item": "sofa"}
      """
    Then the response is:
      """
      {"ok": false, "refused": "the café does not repair a sofa"}
      """

  Scenario: Free slots
    Given a new café
    When the client sends:
      """
      {"action": "free-slots", "bench": "bikes"}
      """
    Then the response is:
      """
      {"ok": true, "slots": ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30"]}
      """

  Scenario: An unknown action
    Given a new café
    When the client sends:
      """
      {"action": "dance"}
      """
    Then the response is:
      """
      {"ok": false, "error": "unknown action 'dance'"}
      """
`;

  // Test code that runs pytest against a café with one planted fault, through a plugin
  // module that changes the rule book before any test module imports the café.
  const pytestAgainst = g`import pathlib


def pytest_against(name):
    overrides = FAULTS[name][1]
    pathlib.Path("fm_fault.py").write_text(
        "from dataclasses import replace\nimport cafe.rules\n"
        f"cafe.rules.RULES = replace(cafe.rules.Rules(), **{overrides!r})\n")
    import pytest_bdd.feature
    pytest_bdd.feature.features.clear()  # pytest-bdd keeps parsed features by path
    try:
        return pytest("-p", "fm_fault")
    finally:
        pathlib.Path("fm_fault.py").unlink()

`;

  // The same, with a broken JSON interface: `change` is Python that edits `response`.
  const pytestAgainstApi = g`import pathlib


def pytest_against_api(change):
    pathlib.Path("fm_fault.py").write_text(
        "import json\nimport cafe.api\nreal = cafe.api.handle\n"
        "def handle(cafe, request):\n"
        "    response = json.loads(real(cafe, request))\n"
        f"    {change}\n"
        "    return json.dumps(response)\n"
        "cafe.api.handle = handle\n")
    import pytest_bdd.feature
    pytest_bdd.feature.features.clear()  # pytest-bdd keeps parsed features by path
    try:
        return pytest("-p", "fm_fault")
    finally:
        pathlib.Path("fm_fault.py").unlink()

`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'suites-and-living-docs',
      title: 'Suites, CI and living documentation',
      category: part,
      minutes: 30,
      summary: 'Run the examples where they earn their keep: settings everyone shares, suites chosen by tag, reports a CI server can read. Then keep the files worth reading, which is the harder half.',
      topics: ['pyproject.toml', 'Suites by tag', 'Reports for CI', 'Living documentation', 'Upkeep'],
      sections: [
        {
          title: 'Configuration in pyproject.toml',
          body: [
            'Until now every run has been `behave` with options typed after it. A team\'s suite has settings that everyone should share: which examples a plain run leaves out, which reports it writes, which driver it goes through. If they live only in people\'s heads and shell histories, a developer\'s run and the CI server\'s run quietly test different things.',
            'behave reads its settings from a configuration file in the directory it runs in. In a Python project that file is `pyproject.toml`, and behave\'s part of it is the `[tool.behave]` table. Here it says that a plain run leaves out examples tagged `@slow` and `@wip`:',
            { run: suiteBundle, expect: `Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then the booking is accepted ... passed

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp ... passed
      And it is 9:00 on the day of the session ... passed
      When Sam cancels the lamp booking ... passed
      Then the cancellation is accepted ... passed

    Example: Cancelling exactly 2 hours before

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 1 skipped
3 scenarios passed, 0 failed, 2 skipped
11 steps passed, 0 failed, 6 skipped
` },
            'Nobody typed `--tags`, and two examples were left out: the slow one and the unfinished one. They are listed by name with no steps, and counted as skipped. The unfinished example ends with a step that has no definition yet, and it did not break the run, because it never ran.',
            '`default_tags` is a list of tag expressions, and an example runs only if it matches every one of them. `["not @slow", "not @wip"]` means the same as `["not @slow and not @wip"]`; separate entries are easier to change one at a time.',
            'The defaults apply only when the command line names no tags. Ask for something on the command line and it replaces them completely:',
            { run: suiteBundle, args: ['--tags', '@slow'], format: 'progress', expect: `features/booking.feature  .SSSS

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 2 skipped
1 scenario passed, 0 failed, 4 skipped
2 steps passed, 0 failed, 15 skipped
` },
            'The progress formatter prints one character per example: `.` for passed, `S` for skipped. The slow example ran, and the four others were skipped, including the three that the defaults would have run. That is how a nightly job asks for the slow examples alone.',
            { pitfall: [
              'TOML has real lists, and behave insists on one. Written as a plain string, the setting stops the run before any example starts:',
              { run: g`=== pyproject.toml ===
[tool.behave]
default_tags = "not @slow and not @wip"
=== features/booking.feature (read-only) ===
` + suiteFeature, fails: 'ConfigParamTypeError' },
            ] },
            'Some settings are not behave\'s at all but the suite\'s own, such as which driver the steps go through. Lesson 19 ran the same features through the café\'s Python objects and through its JSON interface. Which one a run uses is a setting, and behave keeps a table for settings like that: `[tool.behave.userdata]`. Its values reach the hooks and steps in the dictionary `context.config.userdata`.',
            { run: g`=== pyproject.toml ===
[tool.behave.userdata]
driver = "json"
=== features/environment.py (read-only) ===
from driver import CafeDriver, JsonDriver

DRIVERS = {"python": CafeDriver, "json": JsonDriver}


def before_all(context):
    name = context.config.userdata.get("driver", "python")
    assert name in DRIVERS, f"there is no {name} driver: use python or json"
    context.make_driver = DRIVERS[name]


def before_scenario(context, scenario):
    context.driver = context.make_driver()
=== features/steps/booking_steps.py (read-only) ===
from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    held = context.driver.bookings(visitor)
    assert (item, slot) in held, f"{visitor} holds {held}"
=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
`, project: 'drivers', expect: `Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp ... passed
      Then Sam's lamp booking is at 10:00 ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
2 steps passed, 0 failed, 0 skipped
` },
            'That run went through the JSON driver, because the file says so. For one run, `-D name=value` on the command line overrides the file. Here a typing mistake reaches the hook, which refuses it by name:',
            { run: g`=== pyproject.toml ===
[tool.behave.userdata]
driver = "json"
=== features/environment.py (read-only) ===
from driver import CafeDriver, JsonDriver

DRIVERS = {"python": CafeDriver, "json": JsonDriver}


def before_all(context):
    name = context.config.userdata.get("driver", "python")
    assert name in DRIVERS, f"there is no {name} driver: use python or json"
    context.make_driver = DRIVERS[name]


def before_scenario(context, scenario):
    context.driver = context.make_driver()
=== features/steps/booking_steps.py (read-only) ===
from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    held = context.driver.bookings(visitor)
    assert (item, slot) in held, f"{visitor} holds {held}"
=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
`, project: 'drivers', args: ['-D', 'driver=jason'], fails: 'HOOK-ERROR' },
            'behave stopped before running any example. It words that `ABORTED: By user.`, though no user did anything. A hook that checks its settings and fails with a sentence costs three lines, and saves someone an afternoon. Without the check, the mistake surfaces as a `KeyError` deep in a step, or worse, as a run through the wrong driver that passes.',
            'Here are the settings this lesson uses. Each is shown working in a cell, the reports in the section after next:',
            { table: { head: ['In `pyproject.toml`', 'What it does'], rows: [
              ['`default_tags = [...]` under `[tool.behave]`', 'Tag expressions a plain run must match, all of them. Any `--tags` on the command line replaces them'],
              ['`junit = true` and `junit_directory = "reports"`', 'Write a JUnit XML report for each feature file into that folder'],
              ['`format = [...]` and `outfiles = [...]`', 'Extra formatters, each paired with the file it writes to'],
              ['the `[tool.behave.userdata]` table', 'The suite\'s own settings, read as `context.config.userdata`. `-D name=value` on the command line overrides one'],
            ] } },
            { native: 'On your machine, `uv run behave` in the project folder reads the same `pyproject.toml`; there is nothing to point it at. If a setting seems to be ignored, `uv run behave -v --dry-run` prints which configuration files behave loaded and the settings it read from them, before it runs anything.' },
            { compare: 'This is the `[tool.pytest.ini_options]` of behave: settings in the project file, options on the command line for one run. `-D` plays the part that `--driver=json` plays in a pytest suite with a custom option in `conftest.py`, without the code to declare it.' },
          ],
        },
        {
          title: 'Suites by tag',
          body: [
            'A suite that takes twenty minutes is not run before every commit, whatever the team agreed. So teams cut the suite into slices by tag, and run each slice where its cost is worth paying:',
            { table: { head: ['Suite', 'Runs', 'Tag expression', 'What it is for'], rows: [
              ['Smoke', 'on every commit, in a minute or less', '`@smoke and not @wip`', 'the examples whose failure would mean the café cannot take bookings at all'],
              ['Everything', 'before a change is merged', 'the defaults: `not @slow`, `not @wip`', 'every rule, every example that runs in memory'],
              ['Slow', 'every night', '`@slow`', 'the few examples that go through the whole system, which lesson 19 kept to a handful'],
            ] } },
            'In this page every example runs in memory in a few milliseconds, so `@slow` is only a label here. On the team\'s machines, the example tagged with it books a lamp through the web form and a real database, and takes seconds.',
            'The CI server holds the three commands. Here they are in a GitHub Actions file. It is never run in this page; it shows where the expressions end up:',
            { code: ciFile('@smoke and not @wip'), lang: 'yaml', name: '.github/workflows/examples.yml' },
            'Notice that the job before merge types no tags at all. It gets the defaults from `pyproject.toml`, the same file a developer\'s plain run reads, so the two cannot drift apart.',
            'The smoke job repeats `not @wip`, which is already in the defaults: a command-line expression replaces the defaults, so it has to say it again. behave offers a way not to repeat yourself. Inside `--tags`, the text `{config.tags}` stands for the expressions from the file:',
            { run: suiteBundle, args: ['--tags', '@smoke and {config.tags}'], format: 'progress', expect: `features/booking.feature  S.S.S

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 1 skipped
2 scenarios passed, 0 failed, 3 skipped
7 steps passed, 0 failed, 10 skipped
` },
            'Two examples ran: the smoke examples that are neither slow nor unfinished. If the team later adds `not @quarantine` to the defaults, the smoke job follows without an edit.',
            { tip: 'A tag on a `Rule` or a `Feature` line is inherited by every example under it (lesson 9). `@smoke` on a whole rule is a quick start, but it drifts: every example added to the rule later joins the smoke suite whether it should or not. Tag the examples.' },
          ],
        },
        {
          title: 'Output for machines and people',
          body: [
            'The plain formatter is for a person reading one run. A suite of three hundred examples needs other shapes: a short line for the impatient, a report a CI server can draw, data a dashboard can read, and a list of what to run again.',
            '**Progress** is the short line you have already seen: one character per example. It suits a developer\'s terminal, where the only question is whether anything is red.',
            '**JUnit XML** is the format CI servers read to draw a table of results and a history per test. behave writes one file per feature file. Here the settings ask for it, and the café is the one from Tuesday, when a change let visitors hold three bookings. The cell runs `main.py`, which runs behave and then reads the reports as a CI server would. `fm.behave` is this page\'s way of running behave from Python; it does what typing `behave` in the project folder does, and `setup` puts Tuesday\'s café in place first.',
            { run: g`=== main.py ===
import os
import xml.etree.ElementTree as ElementTree
from dataclasses import replace

import fm


def tuesday():
    """The café as it was on Tuesday, when a change let a visitor hold three bookings."""
    import cafe.rules
    cafe.rules.RULES = replace(cafe.rules.Rules(), booking_limit=3)


fm.behave(setup=tuesday)

for name in sorted(os.listdir("reports")):
    suite = ElementTree.parse(os.path.join("reports", name)).getroot()
    print(f"{name}: {suite.get('tests')} tests, {suite.get('failures')} failed, {suite.get('skipped')} skipped")
    for case in suite.iter("testcase"):
        failure = case.find("failure")
        why = f": {failure.get('message')}" if failure is not None else ""
        print(f"  {case.get('status'):<8} {case.get('name')}{why}")
=== pyproject.toml (read-only) ===
[tool.behave]
default_tags = ["not @slow", "not @wip"]
junit = true
junit_directory = "reports"
=== features/booking.feature (read-only) ===
` + suiteFeature + g`=== features/waiting-list.feature (read-only) ===
` + waitingFeature, command: 'python', expect: `TESTS-booking.xml: 5 tests, 1 failed, 2 skipped
  skipped  A lamp goes to the electrical bench
  passed   A second booking is accepted
  failed   A third booking is refused: the booking was accepted
  passed   Cancelling well ahead
  skipped  Cancelling exactly 2 hours before
TESTS-waiting-list.xml: 2 tests, 0 failed, 0 skipped
  passed   The first visitor on the list is offered the slot
  passed   An offer that is not accepted in time moves on
` },
            'Each example is a test case named after the example, and the failure carries the message from the `Then` step. That is one more reason for the failure messages of lesson 20: on a CI server, the message is often all anyone reads.',
            '**JSON** is for programs of your own: a dashboard, a trend, a check that every rule has a counter-example. The settings pair the `json` formatter with a file:',
            { run: g`=== main.py ===
import json

import fm

fm.behave()

for feature in json.load(open("reports/examples.json")):
    print(feature["name"])
    for example in feature["elements"]:
        tags = " ".join("@" + tag for tag in example["tags"])
        print(f"  {example['status']:<8} {example['name']}  {tags}".rstrip())
=== pyproject.toml (read-only) ===
[tool.behave]
default_tags = ["not @slow", "not @wip"]
format = ["json"]
outfiles = ["reports/examples.json"]
=== features/booking.feature (read-only) ===
` + suiteFeature, command: 'python', expect: `Booking a repair
  skipped  A lamp goes to the electrical bench  @slow
  passed   A second booking is accepted  @smoke
  passed   A third booking is refused
  passed   Cancelling well ahead  @smoke
  skipped  Cancelling exactly 2 hours before  @wip
` },
            'Look for the rules in that output: there are none. behave\'s JSON lists each feature\'s examples directly, without the `Rule` they sit under. A tool that needs the rules has to read the feature files themselves, through the syntax tree of lesson 10.',
            '**The rerun file** lists the examples that failed, one location per line, in a form behave accepts back. Run the suite against Tuesday\'s café, fix the café, then run only what failed:',
            { run: g`=== main.py ===
from dataclasses import replace

import fm


def tuesday():
    import cafe.rules
    cafe.rules.RULES = replace(cafe.rules.Rules(), booking_limit=3)


fm.behave("-f", "rerun", "-o", "rerun.txt", setup=tuesday)
print(open("rerun.txt").read())

again = fm.behave("@rerun.txt", "-f", "progress")
print(again.output)
=== pyproject.toml (read-only) ===
[tool.behave]
default_tags = ["not @slow", "not @wip"]
=== features/booking.feature (read-only) ===
` + suiteFeature, command: 'python', expect: `# -- RERUN: 1 failing scenarios during last test run.
features/booking.feature:18


features/booking.feature  SS.SS

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 2 skipped
1 scenario passed, 0 failed, 4 skipped
4 steps passed, 0 failed, 13 skipped

` },
            'The file names one line of one feature file: the third booking, the example that failed. `@rerun.txt` reads the locations from the file, and the second run ran that example alone and skipped the rest. On your machine the two runs are `behave -f rerun -o rerun.txt` and then `behave @rerun.txt`, and on a large suite the second takes seconds instead of minutes.',
          ],
        },
        {
          title: 'Parallel runs',
          body: [
            'behave has no parallel runs built in. Version 1.3 accepts a `--jobs` option, and its help says that only runners that support parallel execution use it. The runner behave ships with runs one example after another, in file order:',
            { run: suiteBundle, args: ['--jobs', '4'], format: 'progress', expect: `features/booking.feature  S...S

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 1 skipped
3 scenarios passed, 0 failed, 2 skipped
11 steps passed, 0 failed, 6 skipped
` },
            'Teams that need a faster suite split it by file instead: several CI jobs, or several processes on one machine, each running `behave` on its own share of the feature files. Each process writes its own JUnit files, one per feature, so the reports do not collide, and the CI server merges them.',
            'Splitting by file only works if the examples never touch each other\'s data. That is the isolation lesson 18 asked for, now with a deadline: every example builds its own world in its `Given` steps and its hooks, nothing depends on the order the files run in, and two processes never share a record that both change. A café database shared by four jobs needs a separate database per job, or data that cannot clash, such as visitors named for the job that created them.',
            { pitfall: 'A suite that has only ever run in one order hides its dependencies. The first parallel run finds them all at once, as failures that come and go. Run single files and reversed orders before splitting, as lesson 18 did, and fix what fails.' },
          ],
        },
        {
          title: 'Living documentation',
          body: [
            'A feature file that runs is documentation that fails when it goes out of date. That is the promise of living documentation, and it is kept only if someone can find the page they need. Nobody looks for a rule by the sprint it was built in.',
            { text: 'features/\n  story-142-pick-a-slot.feature\n  sprint-7-fixes.feature\n  book-88-third-booking-bug.feature\n  new-booking-form.feature', name: 'Smell: files named for pieces of work' },
            'Those names record how the work was organized, which nobody needs a year later. A new volunteer looking for the cancellation deadline has to open all four. Name files for **capabilities**, the things the café does, and let the rules inside say what the capability promises:',
            { text: 'features/\n  booking.feature             Booking a repair\n  changing-a-booking.feature  Changing a booking\n  waiting-list.feature        The waiting list\n  the-day.feature             Check-in, walk-ins and the door list\n  results.feature             Recording a result', name: 'After: files named for what the café does' },
            'Read down the feature names and rule names and you should have the café\'s rule book, in the café\'s words. The syntax tree makes that a few lines of Python: here is the contents page of two feature files.',
            { run: g`=== main.py ===
import glob

import fm

for path in sorted(glob.glob("features/*.feature")):
    feature = fm.document(path)["feature"]
    print(f"{feature['name']}  ({path})")
    for child in feature["children"]:
        if "rule" in child:
            print(f"  {child['rule']['name']}")
            for inner in child["rule"]["children"]:
                if "scenario" in inner:
                    print(f"    {inner['scenario']['name']}")
=== features/booking.feature (read-only) ===
` + suiteFeature + g`=== features/waiting-list.feature (read-only) ===
` + waitingFeature, command: 'python', expect: `Booking a repair  (features/booking.feature)
  A booking takes a free slot on the bench that repairs the item
    A lamp goes to the electrical bench
  A visitor holds at most 2 bookings in one session
    A second booking is accepted
    A third booking is refused
  A booking can be cancelled or moved up to 2 hours before its slot
    Cancelling well ahead
    Cancelling exactly 2 hours before
The waiting list  (features/waiting-list.feature)
  A freed slot is offered to the first visitor on the waiting list, who has 24 hours
    The first visitor on the list is offered the slot
    An offer that is not accepted in time moves on
` },
            'If that page does not read well to Noor, the features do not either. It is a cheap review: print it, hand it to the person who owns the rules, and ask what is missing.',
            { aside: 'Cyrille Martraire\'s book Living Documentation (2019) develops the idea well beyond feature files. Tools exist that turn feature files into browsable websites. The course stops at the contents page, because the hard part is not the website but having features worth publishing.' },
          ],
        },
        {
          title: 'Upkeep',
          body: [
            'A suite is software, and it rots the way software does: examples nobody understands, examples for rules that changed, examples that fail now and then and are switched off quietly. Three habits keep it honest.',
            '**Delete with a reason.** An example that illustrates no rule, or repeats another, costs reading time and run time and protects nothing. If nobody can say which rule it illustrates, do not guess and do not keep it out of caution: ask the person who owns the rules. If it records a decision, put it under its rule and name it for what is different. If it records nothing, delete it.',
            '**Change the example first.** When Noor changes a rule, the examples change before the code, as lesson 22 did: they fail against the current café for the right reason, and the code follows. An example edited after the code, to match it, is a test rewritten to pass.',
            '**Quarantine in the open.** A flaky example, one that fails now and then for reasons nobody has found, cannot stay in the suite that blocks merges, or people learn to press Retry. But the common fixes hide it:',
            { code: g`    @skip
    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      # Then Sam is a no-show
      # And the 10:30 slot at the electrical bench is free`, lang: 'gherkin', name: 'Smell: a flaky example switched off quietly' },
            'Commenting out the outcome turns the example into one that checks nothing and passes forever. And behave has no built-in `@skip`, as lesson 9 showed, so the tag does nothing by itself: the example still runs, and still passes, because it no longer asserts anything. Nobody will ever look at it again.',
            'An honest quarantine keeps the example whole, gives it a tag the main suite leaves out, says in its description why and who is on it, and runs it in a job of its own, where its failures are visible but block nobody:',
            { run: g`=== pyproject.toml ===
[tool.behave]
default_tags = ["not @wip", "not @quarantine"]
=== features/the-day.feature ===
Feature: Check-in

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    @quarantine
    Example: Ten minutes late
      Quarantined: it fails about one CI run in ten through the JSON driver.
      Ade is finding out why. It runs every night in the quarantine job.

      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      Then Sam is a no-show
      And the 10:30 slot at the electrical bench is free

    Example: Nine minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When 9 minutes pass
      Then Sam is not a no-show
`, format: 'progress', expect: `features/the-day.feature  S.

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 1 skipped
4 steps passed, 0 failed, 5 skipped
` },
            'The main suite skips it, and the quarantine job runs `behave --tags @quarantine`. A quarantine with no name on it becomes permanent, so the description names the person, and the team reviews the list at a fixed interval. Lesson 21 is about finding the cause.',
          ],
        },
        {
          title: 'Numbers that mislead',
          body: [
            'Managers like a number, and suites produce plenty. Most of them measure the tool, not the understanding:',
            { list: [
              '**The number of scenarios.** It goes up when someone writes twelve rows that should be three, and down when a good reviewer deletes duplicates.',
              '**The share of steps reused.** It rewards generic steps such as "the user enters text in a field", which lesson 13 warned against.',
              '**Scenarios automated per sprint.** It counts typing. The value was in the conversation before it.',
              '**A green build.** It says the examples are true today. It cannot say whether they are the right examples, which is lesson 1\'s point.',
            ] },
            'Better questions are slower to answer and harder to game. Can the person who owns the rules read the contents page and say what is missing? When an example fails, how often is it a real disagreement, and how often a broken step? How long does a new developer take to find the rule they are changing?',
            'In 2020 Gojko Adzic revisited his book Specification by Example ten years on, with a survey that drew 514 responses. One finding concerned living documentation. The book had promised a single source of truth, and Adzic wrote that the idea "didn\'t really work out as expected". Asked for the primary source of truth for requirements, 57% of all respondents named a task tracker such as Jira. Among teams that automated their examples, only 20% named text files in version control, and 52% still named the task tracker.',
            'The same survey found that 71% of respondents used Given, When, Then as their main format for examples, and Adzic quoted Seb Rose: "I see far more people using G/W/T for test automation than to support BDD/SbE." Running the examples in CI is the easy part. Keeping them the place where the team looks for the rules is a habit, and it lapses unless someone owns it.',
            { link: 'https://gojko.net/2020/03/17/sbe-10-years.html', label: 'Gojko Adzic, "Specification by Example, 10 years later" (2020)' },
          ],
        },
      ],
      takeaways: [
        'Shared settings live in `[tool.behave]` in `pyproject.toml`. `default_tags` applies to a plain run; any `--tags` on the command line replaces it, unless it uses `{config.tags}`.',
        'Cut the suite by tag: a smoke set on every commit, the rest before merge, the slow few nightly. The CI file holds the commands; the defaults stay in one file.',
        'Reports are for readers: progress for a terminal, JUnit for the CI server, JSON for your own tools, the rerun file to run failures again.',
        'behave runs in parallel only when you split the files across processes, and only works if every example builds its own world.',
        'Name feature files for capabilities. Delete examples with a reason, change examples before code, and quarantine in the open, with a tag, a name and a job.',
      ],
      quiz: [
        {
          q: 'A developer pushes a commit to their branch. In the café\'s arrangement, which examples should give them feedback within a minute?',
          options: [
            { t: 'The smoke set: a few examples tagged `@smoke`, minus anything unfinished', ok: true, why: 'They are chosen to fail if the café cannot take bookings at all, and they are quick enough to run on every commit.' },
            { t: 'Every example, including the slow ones', why: 'Then feedback takes as long as the slowest examples, and people stop waiting for it. The slow ones run nightly.' },
            { t: 'None: the whole suite runs every night instead', why: 'A day is too long to learn that a commit broke booking. Each slice runs where its cost is worth paying.' },
          ],
        },
        {
          q: 'Where should the café\'s default tag expression live, so that `behave` with no options leaves out slow and unfinished examples on every machine and in CI?',
          options: [
            { t: 'In `pyproject.toml`, as `default_tags` under `[tool.behave]`', ok: true, why: 'behave reads it from the folder it runs in, so a developer\'s plain run and CI\'s plain run choose the same examples.' },
            { t: 'In the CI file, as `--tags` on the command', why: 'Then CI and developers run different things: a plain `behave` on a laptop still runs the unfinished examples.' },
            { t: 'In a `before_all` hook in `environment.py`', why: 'Hooks build the world the examples run in. Choosing which examples run is configuration, and behave reads it before any hook.' },
            { t: 'As tags on the `Feature` line', why: 'A tag labels examples; it does not choose them. Something still has to say which labels to leave out.' },
          ],
        },
        {
          q: 'The team splits its features across four CI jobs that run at the same time. What must be true for the results to be trustworthy?',
          options: [
            { t: 'Every example builds its own world and never shares data that another job could change', ok: true, why: 'Four processes run in no particular order against whatever they share. Only isolated examples give the same result in every arrangement.' },
            { t: 'behave\'s `--jobs` option must be set to 4', why: 'The runner that ships with behave runs examples one after another whatever `--jobs` says. Parallel runs come from splitting the files across processes.' },
            { t: 'The feature files must run in alphabetical order', why: 'Parallel jobs have no shared order at all. A suite that needs one cannot be split.' },
            { t: 'Every example must be tagged `@parallel`', why: 'No tag makes an example safe to run beside others. Its steps and hooks have to keep its data to itself.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these feature file names name a capability, rather than a piece of work?',
          options: [
            { t: '`waiting-list.feature`', ok: true, why: 'It is something the café does, and it will still be the right name in five years.' },
            { t: '`the-door-list.feature`', ok: true, why: 'A capability in the glossary\'s words: what Jo holds at the door.' },
            { t: '`story-142-pick-a-slot.feature`', why: 'A story is a piece of work. Once it is done, its examples belong to the capability it changed, which here is booking.' },
            { t: '`sprint-7-fixes.feature`', why: 'It records when the work happened. Nobody looks for the cancellation deadline under a sprint number.' },
          ],
          hint: 'There are two.',
        },
        {
          kind: 'multi',
          q: 'Which of these numbers mislead when used to judge a team\'s BDD?',
          options: [
            { t: 'The number of scenarios', ok: true, why: 'It rises with duplication and falls with good review.' },
            { t: 'The share of step definitions reused', ok: true, why: 'Generic steps score well and say nothing, as lesson 13 showed.' },
            { t: 'Scenarios automated per sprint', ok: true, why: 'It measures typing, not the agreement the examples record.' },
            { t: 'How often a failing example turned out to be a real disagreement with the system', why: 'That measures whether the examples catch what matters, which is what they are for.' },
            { t: 'Whether the person who owns the rules can find a rule from the contents page', why: 'That is the test of living documentation: a reader outside the team uses it.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'During review you find an example that nobody can explain. It sits under no rule, nobody remembers why it is there, and it passes. What do you do?',
          options: [
            { t: 'Ask the person who owns the rules which rule it illustrates; file it under that rule, or delete it if it illustrates none', ok: true, why: 'It may record a decision someone made, or nothing at all. The owner of the rules can tell, in a minute, and either answer improves the suite.' },
            { t: 'Keep it: it passes, so it does no harm', why: 'It costs reading and running time, and it may pin down behaviour nobody wants, which makes the next rule change harder.' },
            { t: 'Delete it at once', why: 'It might be the only record of a decision. Asking costs a minute; losing the decision costs a bug.' },
            { t: 'Tag it `@legacy` and leave it out of the default run', why: 'That hides the question instead of answering it. An example nobody runs or understands is pure cost.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'smoke-suite',
          title: 'The smoke suite',
          level: 'warm-up',
          file: '.github/workflows/examples.yml',
          command: 'none',
          prompt: [
            'The CI file has a job for every commit, and its tag expression is still a placeholder. Replace `TODO` with an expression that runs the smoke examples and nothing unfinished. Keep the expression between the double quotes, and leave the other jobs as they are.',
            'The feature is read-only. Read its tags carefully: they include an inherited one.',
          ],
          starter: g`=== .github/workflows/examples.yml ===
` + ciFile('TODO') + g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  @smoke
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    @wip
    Example: A cancelled booking frees its place at once
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam cancels the kettle booking
      Then Sam can book one more slot

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    @smoke
    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @slow
    Example: Cancelling too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`,
          solution: g`=== .github/workflows/examples.yml ===
` + ciFile('@smoke and not @wip') + g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  @smoke
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    @wip
    Example: A cancelled booking frees its place at once
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam cancels the kettle booking
      Then Sam can book one more slot

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    @smoke
    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @slow
    Example: Cancelling too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`,
          hints: [
            '`@smoke` on the first rule is inherited by all three of its examples, one of which is unfinished.',
            'Combine two conditions with `and`: the smoke tag, and not the unfinished tag.',
            'The line should read `      - run: behave --tags "@smoke and not @wip"`.',
          ],
          tests: [
            { label: 'The per-commit job has an expression', body: g`import re
text = read(".github/workflows/examples.yml")
job = text.split("per-commit:")[1].split("before-merge:")[0]
found = re.search(r'--tags\s+"([^"]*)"', job)
assert found, 'keep the per-commit command as behave --tags "..." with the expression in double quotes'
assert found.group(1).strip() and "TODO" not in found.group(1), "replace TODO with a tag expression"` },
            { label: 'It runs the three smoke examples', body: g`import re
job = read(".github/workflows/examples.yml").split("per-commit:")[1].split("before-merge:")[0]
expression = re.search(r'--tags\s+"([^"]*)"', job).group(1)
result = run("--tags", expression)
assert result.stage == "run", f"behave does not accept the expression: {result.why()}"
expected = ["A second booking is accepted", "A third booking is refused", "Cancelling well ahead"]
assert sorted(result.passed) == expected, f"it runs {sorted(result.passed)}; the smoke examples are {expected}"` },
            { label: 'It leaves out the unfinished example', body: g`import re
job = read(".github/workflows/examples.yml").split("per-commit:")[1].split("before-merge:")[0]
expression = re.search(r'--tags\s+"([^"]*)"', job).group(1)
result = run("--tags", expression)
assert "A cancelled booking frees its place at once" in result.skipped, "the @wip example inherits @smoke from its rule; leave it out with not @wip"
assert result.ok, result.why()` },
            { label: 'The other jobs are unchanged', body: g`text = read(".github/workflows/examples.yml")
assert "- run: behave --junit" in text.split("before-merge:")[1].split("nightly:")[0], "leave the before-merge job as it was"
assert '- run: behave --tags "@slow"' in text.split("nightly:")[1], "leave the nightly job as it was"` },
          ],
        },
        {
          id: 'default-tags',
          title: 'A plain run that leaves things out',
          level: 'core',
          file: 'pyproject.toml',
          prompt: [
            'A plain `behave` in this project runs everything, including the slow example and an unfinished one whose last step has no definition yet, so the run fails. Add a `[tool.behave]` section to `pyproject.toml` so that a plain run leaves out examples tagged `@slow` and `@wip`.',
            'Asking for `--tags @slow` on the command line must still run the slow example, for the nightly job.',
          ],
          starter: g`=== pyproject.toml ===
[project]
name = "cafe-booking"
version = "0.1.0"
=== features/booking.feature (read-only) ===
` + suiteFeature,
          solution: g`=== pyproject.toml ===
[project]
name = "cafe-booking"
version = "0.1.0"

[tool.behave]
default_tags = ["not @slow", "not @wip"]
=== features/booking.feature (read-only) ===
` + suiteFeature,
          hints: [
            'The setting is `default_tags`, in a table headed `[tool.behave]`.',
            'Its value is a TOML list of tag expressions, and an example must match every one.',
            'Add `[tool.behave]` and, under it, `default_tags = ["not @slow", "not @wip"]`.',
          ],
          tests: [
            { label: 'The file has a [tool.behave] section with a list', body: g`import tomllib
try:
    settings = tomllib.loads(read("pyproject.toml"))
except tomllib.TOMLDecodeError as error:
    raise AssertionError(f"pyproject.toml is not valid TOML: {error}")
behave_settings = settings.get("tool", {}).get("behave")
assert behave_settings is not None, "add a table headed [tool.behave]"
value = behave_settings.get("default_tags", behave_settings.get("tags"))
assert value is not None, "set default_tags under [tool.behave]"
assert isinstance(value, list), 'behave needs a list here, even for one expression: default_tags = ["..."]'` },
            { label: 'A plain run passes', body: g`must_run()` },
            { label: 'It leaves out the slow and the unfinished examples', body: g`result = run()
assert "A lamp goes to the electrical bench" in result.skipped, "the @slow example still runs in a plain run"
assert "Cancelling exactly 2 hours before" in result.skipped, "the @wip example still runs in a plain run"
assert sorted(result.passed) == ["A second booking is accepted", "A third booking is refused", "Cancelling well ahead"], f"a plain run passes {sorted(result.passed)}"` },
            { label: 'The nightly job can still ask for the slow example', body: g`result = run("--tags", "@slow")
assert result.passed == ["A lamp goes to the electrical bench"], f"behave --tags @slow ran {result.passed}; it should run the slow example alone"` },
          ],
        },
        {
          id: 'by-capability',
          title: 'Files named for what the café does',
          level: 'core',
          kind: 'fix',
          prompt: [
            'Six examples are spread over three files named for a story, a sprint and a bug ticket. Move every example into the two capability files, under the rule from the rule book that it illustrates, and leave the three old files empty. Do not change any example: the suite must compile to the same test cases as before.',
            'The rules, word for word:',
            { list: [
              'In `booking.feature`: "A booking takes a free slot on the bench that repairs the item" and "A visitor holds at most 2 bookings in one session".',
              'In `changing-a-booking.feature`: "A booking can be cancelled or moved up to 2 hours before its slot".',
            ] },
          ],
          starter: storyBundle + g`=== features/booking.feature ===
Feature: Booking a repair

  Visitors book a slot at the bench that repairs their item, and hold at most two.
=== features/changing-a-booking.feature ===
Feature: Changing a booking

  Visitors can cancel a booking or move it to another slot, until shortly before it starts.
`,
          solution: Object.keys(storyFiles).map(path => `=== ${path} ===\n`).join('') + g`=== features/booking.feature ===
` + bookingByCapability + g`=== features/changing-a-booking.feature ===
` + changingByCapability,
          hints: [
            'Two examples are about which bench and slot a booking gets, two are about the limit, and two are about cancelling or moving.',
            'A `Rule` changes nothing a test case contains, so adding rules and moving examples keeps the test cases the same as long as each example\'s name and steps stay as they were.',
            '"Moving to a free slot" and "Cancelling too late" go under the one rule in `changing-a-booking.feature`; the other four go under the two rules in `booking.feature`.',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'The suite has the same test cases as before', body: g`originals = []
for path, source in STORIES.items():
    originals += test_cases(source=source)
mine = []
for path in features():
    mine += test_cases(path)
assert len(mine) == len(originals), f"the suite has {len(mine)} examples; it had {len(originals)}"
missing = sorted(set(originals) - set(mine))
assert not missing, f"this example changed or went missing: {missing[0][0]}"`.replace('STORIES', JSON.stringify(storyFiles)) },
            { label: 'The old files are empty', body: g`for path in STORIES:
    assert not scenarios(path), f"{path} still holds {[s.name for s in scenarios(path)]}"`.replace('STORIES', JSON.stringify(Object.keys(storyFiles))) },
            { label: 'booking.feature holds the booking rules', body: g`owned = rules("features/booking.feature")
bench = "A booking takes a free slot on the bench that repairs the item"
limit = "A visitor holds at most 2 bookings in one session"
assert sorted(owned) == sorted([bench, limit]), f"booking.feature has the rules {list(owned)}"
assert sorted(owned[bench]) == ["A chosen slot that is taken", "A lamp goes to the electrical bench"], f"the bench rule has {owned[bench]}"
assert sorted(owned[limit]) == ["A cancelled booking does not count", "A third booking is refused"], f"the limit rule has {owned[limit]}"` },
            { label: 'changing-a-booking.feature holds the cancelling and moving examples', body: g`owned = rules("features/changing-a-booking.feature")
rule = "A booking can be cancelled or moved up to 2 hours before its slot"
assert list(owned) == [rule], f"changing-a-booking.feature has the rules {list(owned)}"
assert sorted(owned[rule]) == ["Cancelling too late", "Moving to a free slot"], f"the rule has {owned[rule]}"` },
          ],
        },
        {
          id: 'honest-quarantine',
          title: 'An honest quarantine',
          level: 'stretch',
          kind: 'fix',
          prompt: [
            '"An offer that is not accepted in time moves on" failed about one CI run in ten, and someone made it go away: they tagged it `@skip` and commented out its outcome. It now passes everywhere and checks nothing. Quarantine it honestly instead:',
            { list: [
              'Give it back its two outcome steps, unchanged.',
              'Replace `@skip` with `@quarantine`, and leave quarantined examples out of a plain run in `pyproject.toml`, beside the `@wip` setting.',
              'Give it a description, the free text under the `Example:` line, that says why it is quarantined and who is looking into it.',
            ] },
            'The quarantine job runs `behave --tags @quarantine`, and there the example must run, whole.',
          ],
          starter: g`=== pyproject.toml ===
` + quarantineToml + g`=== features/waiting-list.feature ===
` + hiddenFlake,
          solution: g`=== pyproject.toml ===
[project]
name = "cafe-booking"
version = "0.1.0"

[tool.behave]
default_tags = ["not @wip", "not @quarantine"]
=== features/waiting-list.feature ===
` + honestFlake,
          hints: [
            'behave has no built-in `@skip`: the example still runs today, and passes because its outcome is a comment.',
            'Remove the `# ` from the two outcome lines, and change the tag. In `pyproject.toml`, add `"not @quarantine"` to the `default_tags` list.',
            'A description is plain lines after the `Example:` line and before the first step, such as `Quarantined: fails one CI run in ten. Ade is finding out why.`',
          ],
          tests: [
            { label: 'A plain run passes without it', body: g`result = run()
assert result.ok, result.why()
assert "An offer that is not accepted in time moves on" in result.skipped, "a plain run still runs the flaky example; tag it @quarantine and leave that tag out in default_tags"
assert len(result.passed) == 2, f"a plain run should pass the other two examples; it passed {result.passed}"` },
            { label: 'The quarantine job runs it, whole', body: g`result = run("--tags", "@quarantine")
assert result.passed == ["An offer that is not accepted in time moves on"], f"behave --tags @quarantine passed {result.passed}"
example = scenario("An offer that is not accepted in time moves on")
assert [s.text for s in example.steps] == ["Lena has been offered the 10:00 slot at the electrical bench", "Tom is on the waiting list for the electrical bench", "24 hours pass", "Tom is offered the 10:00 slot", "Lena is not offered a slot"], "restore the example's steps exactly, including both outcome steps"` },
            { label: 'Its outcome can fail again', body: g`must_catch("offer-48h", "--tags", "@quarantine", message="against a café that holds offers for 48 hours the quarantined example still passes; its outcome steps are not back")` },
            { label: 'It says why, and nothing is hidden', body: g`import re
example = scenario("An offer that is not accepted in time moves on")
assert "@skip" not in example.tags, "remove @skip: behave ignores it"
assert example.description.strip(), "add a description under the Example line: why it is quarantined, and who is on it"
assert not re.search(r"^\s*#\s*(Given|When|Then|And|But)\b", text(), re.M), "no step should stay commented out"` },
          ],
        },
      ],
    },

    {
      id: 'other-runners',
      title: 'Other runners, and when not to use Gherkin',
      category: part,
      minutes: 30,
      summary: 'The feature file belongs to no runner. Run the café\'s examples under pytest-bdd, see what changes and what does not, and learn to recognize when Gherkin is the wrong tool altogether.',
      topics: ['pytest-bdd', 'Fixtures for context', 'Choosing a runner', 'Other languages', 'When not to', 'AI agents'],
      sections: [
        {
          title: 'The feature is portable, the binding is not',
          body: [
            'Every run in this course so far has been behave. But the feature files are not behave\'s. They are Gherkin, and any runner that reads Gherkin reads them. Here is a feature for Noor\'s rule, run by behave against the step catalogue:',
            { run: portableFeature, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then the booking is accepted ... passed
      And Sam holds 2 bookings ... passed

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed
      And Sam holds 2 bookings ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
9 steps passed, 0 failed, 0 skipped
` },
            'And here is the same file, not changed by a character, run by **pytest-bdd**, the other Python runner, which works as a pytest plugin. The steps are new, written for it. The page loads pytest the first time a cell runs it, which takes about a second.',
            { run: portableBundle, project: 'bare', command: 'pytest', args: ['-rp'], expect: `..                                                                       [100%]
=========================== short test summary info ============================
PASSED test_booking.py::test_a_second_booking_is_accepted
PASSED test_booking.py::test_a_third_booking_is_refused
2 passed
` },
            'pytest\'s own report: one dot per test, then, because of `-rp`, a line for each test that passed. Each example became a test function named after it, `test_a_second_booking_is_accepted`, so everything you know about running pytest applies: `-k third` runs one example, `-x` stops at the first failure.',
            'That is the whole portability story. The text the people in the conversation agreed is the asset, and it moves between runners, and between languages, intact. The step definitions are an adapter to one runner and one system, and they are rewritten when either changes. Keep them thin, as lesson 19 asked, and the rewrite is small.',
          ],
        },
        {
          title: 'pytest-bdd\'s moving parts',
          body: [
            'Read `test_booking.py` above from the top.',
            { list: [
              '`scenarios("features/booking.feature")` reads the feature file and adds a test function to the module for each example. The path is relative to the test module.',
              'The step decorators come from `pytest_bdd`. A plain string matches the step text exactly. `parsers.parse(...)` takes the same patterns as behave\'s default matcher, with `{visitor}` and `{count:d}`, and passes the captured values as arguments.',
              'There is no `context`. Step functions ask for what they need by naming parameters, as pytest tests ask for fixtures. `cafe` is a fixture in `conftest.py`, which pytest makes afresh for every test, so every example gets its own café, as `before_scenario` gave it under behave.',
              '`target_fixture="refusal"` turns the `When` step\'s return value into a fixture called `refusal`, which the `Then` steps ask for. That is how a value travels from one step to the next.',
            ] },
            { compare: 'Here the comparison runs the other way: pytest-bdd is pytest. Step definitions are fixtures that pytest-bdd finds by matching the step text, `conftest.py` plays the part of `environment.py`, a `target_fixture` replaces an attribute on `context`, and the generated tests take every pytest option and plugin you already use.' },
            'Tables and doc strings arrive as two reserved parameter names. A step function with a `datatable` parameter receives the step\'s table as a list of rows, each a list of strings, the heading row first. One with a `docstring` parameter receives the doc string as a string:',
            { run: g`=== features/the-day.feature (read-only) ===
Feature: The day of the session

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Sam     | lamp   | 10:30 |
      When Sam checks in
      Then the door list shows:
        | slot  | visitor | item   | status     |
        | 10:30 | Sam     | lamp   | checked in |
        | 11:00 | Lena    | jacket | booked     |

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation
      When Sam books a slot for a lamp
      Then Sam receives this confirmation:
        """
        Hello Sam,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: Back room
        Item: lamp
        """
=== conftest.py (read-only) ===
` + cafeFixture + g`=== test_the_day.py ===
from pytest_bdd import given, parsers, scenarios, then, when

scenarios("features/the-day.feature")


@given("these bookings:")
def these_bookings(cafe, datatable):
    heading, *rows = datatable
    for row in rows:
        booking = dict(zip(heading, row))
        cafe.book(booking["visitor"], booking["item"], booking["slot"])


@when(parsers.parse("{visitor} checks in"))
def checks_in(cafe, visitor):
    cafe.check_in(visitor)


@when(parsers.parse("{visitor} books a slot for a {item}"))
def books(cafe, visitor, item):
    cafe.book(visitor, item)


@then("the door list shows:")
def door_list_shows(cafe, datatable):
    heading, *expected = datatable
    rows = [dict(zip(("slot", "visitor", "item", "status"), row)) for row in cafe.door_list()]
    actual = [[row[column] for column in heading] for row in rows]
    assert actual == expected, f"the door list is {actual}"


@then(parsers.parse("{visitor} receives this confirmation:"))
def receives_confirmation(cafe, visitor, docstring):
    messages = cafe.messages_for(visitor)
    assert messages and messages[-1] == docstring, f"{visitor} received {messages}"
`, project: 'bare', command: 'pytest', args: ['-rp'], expect: `..                                                                       [100%]
=========================== short test summary info ============================
PASSED test_the_day.py::test_the_door_list_on_the_morning
PASSED test_the_day.py::test_sams_confirmation
2 passed
` },
            { pitfall: [
              'Two mistakes catch almost everyone who ports steps from behave. A pattern with `{visitor}` written as a plain string, without `parsers.parse`, matches only the text `{visitor} has booked a slot for a {item}`, braces and all. And the keyword matters to pytest-bdd as it does to behave (lesson 5): a step written `When` is not bound by a `@given` definition.',
              { run: g`=== features/slots.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: The next free slot
      Given Sam has booked a slot for a lamp
      When Lena books a slot for a kettle
      Then Lena's kettle booking is at 10:30

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
=== conftest.py (read-only) ===
` + cafeFixture + g`=== test_slots.py ===
from pytest_bdd import given, parsers, scenarios, then

scenarios("features/slots.feature")


@given("{visitor} has booked a slot for a {item}")
def has_booked(cafe, visitor, item):
    cafe.book(visitor, item)


@given(parsers.parse("{visitor} books a slot for a {item}"))
def books(cafe, visitor, item):
    cafe.book(visitor, item)


@then(parsers.parse("{visitor}'s {item} booking is at {slot}"))
def booking_at(cafe, visitor, item, slot):
    assert cafe.booking(visitor, item).slot == slot
`, project: 'bare', command: 'pytest', args: ['--tb=line', '-rN'], exits: 1 },
              'Both examples stop at their first step with `StepDefinitionNotFoundError`, and the message names the keyword it looked for. `--tb=line` keeps each failure to its message.',
            ] },
          ],
        },
        {
          title: 'What changes underneath',
          body: [
            'pytest-bdd reads feature files with the reference parser, `gherkin-official`, the same one that has shown you syntax trees and pickles since lesson 10. So the differences between behave\'s parser and the specification, from lesson 10\'s table, mostly disappear. This file writes an outline with `Scenario:` and fences a doc string with backticks, both valid Gherkin:',
            { run: g`=== features/booking-and-confirmation.feature (read-only) ===
` + referenceFeature + g`=== conftest.py (read-only) ===
` + cafeFixture + g`=== test_booking.py ===
` + referenceSteps, project: 'bare', command: 'pytest', args: ['-rp'], expect: `...                                                                      [100%]
=========================== short test summary info ============================
PASSED test_booking.py::test_booking_days_days_before_the_session[14-accepted]
PASSED test_booking.py::test_booking_days_days_before_the_session[15-refused]
PASSED test_booking.py::test_sams_confirmation
3 passed
` },
            'Under pytest-bdd the outline\'s two rows are two tests, named with their values, and the fenced doc string arrives as the confirmation text. Hand the same file to behave and it stops at the first of the two:',
            { run: referenceFeature, name: 'features/booking-and-confirmation.feature', fails: 'ParserError' },
            'Not every difference goes away, because pytest-bdd adds rules of its own on top of the parser. The specification lets a scenario start with `And`, and people write it that way when the scenario reads as a continuation of its background. behave refuses a scenario that starts with `And` on its own (lesson 10), but after a background it accepts one:',
            { run: andFeature, name: 'features/waiting-list.feature', format: 'progress', expect: `features/waiting-list.feature  .

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'It passed, and the catalogue defines "Lena is on the waiting list" only as a `Given`, so behave read the `And` as one. pytest-bdd refuses the same file before running anything:',
            { run: g`=== features/waiting-list.feature (read-only) ===
` + andFeature + g`=== conftest.py (read-only) ===
` + cafeFixture + g`=== test_waiting_list.py ===
from pytest_bdd import scenarios

# The step definitions are never reached: the feature fails to load.
scenarios("features/waiting-list.feature")
`, project: 'bare', command: 'pytest', args: ['--tb=line'], exits: 2 },
            'pytest exits with status 2, an error while collecting tests. Here pytest-bdd is stricter than both the specification and behave. Start the example with `Given`, as house style does anyway, and every runner accepts it.',
            'The bigger difference is ambiguity. Lesson 15 showed behave refusing some pairs of overlapping patterns with `AmbiguousStep`. pytest-bdd has no such check. Here a shared step in `conftest.py` books a chosen slot, and someone later adds a general booking step to the test module. Both patterns match the first step, because `{item}` happily captures `lamp at 11:00`:',
            { run: g`=== features/chosen-slots.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A chosen slot is booked
      Given Sam has booked a slot for a lamp at 11:00
      Then Sam's lamp booking is at 11:00
=== conftest.py (read-only) ===
import pytest
from pytest_bdd import given, parsers

from cafe import Cafe


@pytest.fixture
def cafe():
    return Cafe()


@given(parsers.parse("{visitor} has booked a slot for a {item} at {slot}"))
def has_booked_at(cafe, visitor, item, slot):
    cafe.book(visitor, item, slot)
=== test_chosen_slots.py ===
from pytest_bdd import given, parsers, scenarios, then

scenarios("features/chosen-slots.feature")


@given(parsers.parse("{visitor} has booked a slot for a {item}"))
def has_booked(cafe, visitor, item):
    cafe.book(visitor, item)


@then(parsers.parse("{visitor}'s {item} booking is at {slot}"))
def booking_at(cafe, visitor, item, slot):
    assert cafe.booking(visitor, item).slot == slot
`, project: 'bare', command: 'pytest', args: ['--tb=line', '-rN'], exits: 1 },
            'pytest-bdd used the definition in the test module, the one nearer the test, and said nothing about the other. The café was asked to repair a "lamp at 11:00". The failure is honest, but it points at the café, and nobody reading it would guess that two definitions matched. Under pytest-bdd, keep patterns specific enough that no step text can match two of them.',
            'Tags become pytest markers, so `-m` selects with the same `and`, `or` and `not` that `--tags` uses, without the `@`. pytest warns about markers it has not been told about, so register them in `pyproject.toml`:',
            { run: g`=== pyproject.toml ===
[tool.pytest.ini_options]
markers = ["smoke", "slow"]
=== features/booking-limit.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @smoke
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
      And Sam holds 2 bookings

    @slow
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings
=== conftest.py (read-only) ===
` + cafeFixture + g`=== test_booking.py (read-only) ===
` + stepsFor('features/booking-limit.feature'), project: 'bare', command: 'pytest', args: ['-m', 'smoke', '-rp'], expect: `.                                                                        [100%]
=========================== short test summary info ============================
PASSED test_booking.py::test_a_second_booking_is_accepted
1 passed, 1 deselected
` },
          ],
        },
        {
          title: 'Choosing between them',
          body: [
            'Both runners read the same files and drive the same café. They differ in where state lives, how you select, and how strictly they read the language:',
            { table: { head: ['', 'behave', 'pytest-bdd'], rows: [
              ['Parser', 'its own, with the differences in lesson 10', 'the reference parser'],
              ['`Scenario:` with `Examples:`', 'a parse error', 'an outline'],
              ['A scenario starting with `And`', 'a parse error, unless a background comes first', 'refused before any test runs, background or not'],
              ['Keyword part of the match', 'yes', 'yes'],
              ['Two definitions match one step', '`AmbiguousStep` in the cases lesson 15 showed', 'the nearer definition wins, silently'],
              ['State between steps', '`context`, in layers', 'fixtures and `target_fixture`'],
              ['Setup and cleanup', 'hooks and fixtures in `environment.py`', 'pytest fixtures, usually in `conftest.py`'],
              ['Selecting examples', '`--tags` with tag expressions, defaults in `[tool.behave]`', '`-m` with marker expressions'],
              ['Reports', 'behave\'s formatters: plain, progress, JUnit, JSON, rerun', 'pytest\'s own reports and plugins'],
            ] } },
            'For most teams the choice is made by what they already have. A team whose tests are all pytest, with fixtures and plugins it trusts and one CI report, gains a lot from pytest-bdd: the examples run in the same session as the unit tests, with the same fixtures. A team with a working behave suite gains little from moving: every step definition and hook would be rewritten, for a stricter parser that its files probably do not need.',
            'Choose on the evidence of your own files. Run them through the reference parser, as lesson 10 did, and through the runner you are considering, before deciding.',
          ],
        },
        {
          title: 'Outside Python',
          body: [
            'Gherkin is not a Python language. Lesson 1 named runners for other languages that read the same files, and if you have worked in TypeScript or PHP you may have met two of them: Cucumber-JS and Behat. A team whose booking system had a TypeScript front end and a PHP back office could run one `booking.feature` against both, each with its own binding.',
            'What changes from runner to runner is exactly what changed between behave and pytest-bdd: how a step definition is registered, how its pattern is written, and where the state of a scenario lives. The feature file, and the conversation behind it, stay put.',
            { aside: [
              'In Cucumber-JS a step definition is a function registered with a Cucumber Expression, and `this` is a "world" object made afresh for each scenario, which plays the part of `context`. Cucumber ignores the keyword when matching, unlike both Python runners.',
              { code: `// features/step_definitions/booking.steps.ts
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import { CafeWorld } from '../support/world';

Given('{word} has booked a slot for a {word}', function (this: CafeWorld, visitor: string, item: string) {
  this.cafe.book(visitor, item);
});

When('{word} books a slot for a {word}', function (this: CafeWorld, visitor: string, item: string) {
  this.refusal = this.cafe.tryToBook(visitor, item);
});

Then('the booking is refused because {}', function (this: CafeWorld, reason: string) {
  assert.equal(this.refusal, reason);
});`, lang: 'ts', name: 'Cucumber-JS, for comparison (not run here)' },
              'In Behat, steps are methods of a context class, matched by an annotation, and Behat makes a new context object for each scenario, so its properties are the scenario\'s state:',
              { code: `<?php
// features/bootstrap/FeatureContext.php
use Behat\\Behat\\Context\\Context;

final class FeatureContext implements Context
{
    private Cafe $cafe;
    private ?string $refusal = null;

    public function __construct()
    {
        $this->cafe = new Cafe();
    }

    /** @Given :visitor has booked a slot for a :item */
    public function hasBooked(string $visitor, string $item): void
    {
        $this->cafe->book($visitor, $item);
    }

    /** @When :visitor books a slot for a :item */
    public function books(string $visitor, string $item): void
    {
        $this->refusal = $this->cafe->tryToBook($visitor, $item);
    }
}`, lang: 'php', name: 'Behat, for comparison (not run here)' },
              'Neither runs in this page; they are here to show the shape. The feature file is the same in all four.',
            ], title: 'Cucumber-JS and Behat' },
          ],
        },
        {
          title: 'When Gherkin is the wrong tool',
          body: [
            'Lesson 1 ended with a table of when Gherkin pays for itself. With the whole machinery behind you, here are the three cases where it does not, and what to use instead.',
            '**Nobody outside the team will read it.** Gherkin\'s extra layer, the plain-language text and the step definitions that bind it, exists for a reader who does not read code. Without that reader, it is a slower way to write tests.',
            '**The component is purely technical.** A parser, a cache, a JSON interface, the conversion of a slot like "10:30" into a time. Its examples are real, but they are inputs and outputs, and nobody in the café would discuss them. Write them as a parametrized pytest test, where each example is one row and the test reads as a table:',
            { run: g`=== test_slots.py ===
from datetime import datetime

import pytest

from cafe import Booking


@pytest.mark.parametrize(
    "slot, starts",
    [
        ("10:00", datetime(2026, 6, 13, 10, 0)),
        ("12:30", datetime(2026, 6, 13, 12, 30)),
        ("9:05", datetime(2026, 6, 13, 9, 5)),
    ],
    ids=["first slot", "last slot", "a single-digit hour"],
)
def test_a_slot_starts_on_the_session_day(slot, starts):
    assert Booking("Sam", "lamp", "electrical", slot).starts == starts
`, project: 'bare', command: 'pytest', args: ['-rp'], expect: `...                                                                      [100%]
=========================== short test summary info ============================
PASSED test_slots.py::test_a_slot_starts_on_the_session_day[first slot]
PASSED test_slots.py::test_a_slot_starts_on_the_session_day[last slot]
PASSED test_slots.py::test_a_slot_starts_on_the_session_day[a single-digit hour]
3 passed
` },
            'Where the examples would be hundreds of rows, property-based testing (Hypothesis, in Python) generates them from a statement of what must always hold, and approval testing compares a large output with one a person approved. Both are worth knowing; neither needs a feature file.',
            '**Nobody can give examples yet.** In a domain so new that nobody knows what should happen, there is no agreement to write down. Liz Keogh, in "Cynefin for Devs" (2012), puts the line here: "If I can clearly articulate the outcome and everyone agrees on it, then probably it\'s good for TDD and BDD automation." When nobody can, the way forward is to try something and learn from it: "Hack something out, and get feedback on it." Examples still help in that conversation. Automating them waits until they stop changing every week.',
            { link: 'https://lizkeogh.com/2012/03/11/cynefin-for-devs/', label: 'Liz Keogh, "Cynefin for Devs" (2012)' },
          ],
        },
        {
          title: 'How adoption fails',
          body: [
            'BDD fails in recognizable ways, and the people who built the tools have described them plainly.',
            'In 2010 James Shore, who had coordinated the Fit project, an early acceptance testing tool, and co-written its C# version, wrote: "My experience with Fit and other agile acceptance testing tools is that they cost more than they\'re worth." The customers were not interested in writing examples, and "couldn\'t understand and didn\'t trust tests that were written by others", so the work passed to testers. And the tools ended up running end-to-end integration tests, "which are slow and brittle."',
            'In 2014 Aslak Hellesøy, who created Cucumber, called it "the world\'s most misunderstood collaboration tool" and opened with: "If you think Cucumber is a testing tool, please read on, because you are wrong." He described teams who adopted it as a better way to automate tests, without the collaboration, and testers who "write Cucumber scenarios after the software instead of the other way around."',
            'Three failure modes come up again and again:',
            { list: [
              '**Scripts written afterwards, by a separate team.** Testers turn finished features into scenarios. The conversation that would have found the misunderstanding never happened, and the business never reads the result. Andrew Knight\'s list of grievances (2017) puts it bluntly: "Pigeonholing the responsibility of writing behavior scenarios onto QA is not only unfair, it is anti-collaborative."',
              '**Everything through the interface.** Every scenario drives the web pages, so the suite is slow and breaks with every redesign. Lesson 11 kept the wording declarative and lesson 19 ran most examples below the interface for exactly this reason.',
              '**"BDD means Cucumber."** The team installs the tool and believes it is doing BDD. The Cucumber documentation lists it among the myths: "There\'s much more to BDD than using Cucumber."',
            ] },
            'Each one keeps the costs of Gherkin (a second language, a binding layer, slower runs) and drops the benefit, which was always the shared understanding. If you recognize your team, the fix is not a better runner. It is the conversation of lesson 2, before the code.',
            { link: 'https://www.jamesshore.com/v2/blog/2010/the-problems-with-acceptance-testing', label: 'James Shore, "The Problems With Acceptance Testing" (2010)' },
            { link: 'https://cucumber.io/blog/collaboration/the-worlds-most-misunderstood-collaboration-tool/', label: 'Aslak Hellesøy, "The world\'s most misunderstood collaboration tool" (2014)' },
            { link: 'https://automationpanda.com/2017/12/05/the-airing-of-grievances-bdd/', label: 'Andrew Knight, "The Airing of Grievances: BDD" (2017)' },
            { link: 'https://cucumber.io/docs/bdd/myths/', label: 'Cucumber documentation: myths about BDD' },
          ],
        },
        {
          title: 'Gherkin and AI coding agents',
          body: [
            'Coding agents have given Given, When, Then a second life. In 2025 Birgitta Böckeler tried three tools for "spec-driven development", where a written specification comes before the agent writes any code. One of them, Kiro, writes requirements as user stories, each with acceptance criteria in the "GIVEN… WHEN… THEN…" format.',
            'Examples are good instructions for an agent for the same reason they are good for a developer: they are concrete, and they can only be read one way. A feature file can also be more than an instruction. Run it, and it is the acceptance check that tells you whether the agent\'s code does what was agreed. That matters, because instructions alone are not enough. Böckeler reports: "I frequently saw the agent ultimately not follow all the instructions."',
            'What an agent cannot do is hold the conversation for you. It can propose examples, and ask good questions, but it cannot know what Noor decided about cancelled bookings, because nobody has told it. Böckeler watched Kiro turn a small bug into 4 user stories with a total of 16 acceptance criteria, far more than the bug called for. Hassani, Sabetzadeh and Amyot (2025) had Claude and Llama write Gherkin from food-safety regulations. Their reviewers rated most of it highly, and still found "occasional omissions, hallucinations, and mixed intents"; the authors concluded that "omissions and hallucinations require systematic human review". Lesson 14 showed what that review looks for.',
            'So the order of BDD does not change when an agent writes the code: discovery with people, formulation that people can read and correct, then automation, by whoever or whatever types it. Every example still needs to trace to a rule somebody agreed.',
            { link: 'https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html', label: 'Birgitta Böckeler, "Understanding Spec-Driven-Development" (2025)' },
            { link: 'https://arxiv.org/abs/2508.20744', label: 'Hassani, Sabetzadeh and Amyot, "From Law to Gherkin" (2025)' },
          ],
        },
      ],
      takeaways: [
        'The feature file is portable between runners and languages. The step definitions are an adapter, rewritten for each runner.',
        'In pytest-bdd, `scenarios()` makes a test per example, fixtures replace `context`, `target_fixture` carries a value between steps, and `datatable` and `docstring` receive step arguments.',
        'pytest-bdd uses the reference parser but adds limits of its own, and it does not report two definitions matching one step.',
        'Choose a runner on your own files and your team\'s existing tests, not on fashion.',
        'Skip Gherkin when nobody outside the team reads it, when the component is technical, or when nobody can give examples yet. The conversation is the point, with or without an AI agent.',
      ],
      quiz: [
        {
          q: 'The café moves its suite from behave to pytest-bdd. What carries over unchanged?',
          options: [
            { t: 'The feature files', ok: true, why: 'They are Gherkin, not behave. The same file ran under both runners in this lesson, unchanged.' },
            { t: 'The step definitions', why: 'They import behave\'s decorators and use `context`. Under pytest-bdd they become fixtures with new decorators and parameters.' },
            { t: '`environment.py`', why: 'pytest-bdd does not read it. Its setup becomes pytest fixtures, usually in `conftest.py`.' },
            { t: 'The `--tags` expressions in the CI file', why: 'pytest selects with `-m` and marker expressions, without the `@`, so the commands change too.' },
          ],
        },
        {
          q: 'Under pytest-bdd, a `When` step catches a refusal and a `Then` step checks it. What carries the refusal from one to the other?',
          options: [
            { t: 'The `When` returns it with `target_fixture="refusal"`, and the `Then` takes a parameter called `refusal`', ok: true, why: 'The return value becomes a fixture for the rest of the test, and pytest passes it to any step that names it.' },
            { t: 'An attribute on `context`', why: 'pytest-bdd has no `context`. Values travel as fixtures.' },
            { t: 'A variable at module level', why: 'It would work by accident in one order and leak between tests in another. Fixtures are made afresh for each test.' },
            { t: 'pytest-bdd passes each step\'s return value to the next step automatically', why: 'Only with `target_fixture`, and then to every later step that asks for it by name, not just the next.' },
          ],
        },
        {
          q: 'Which of behave\'s departures from the specification disappears under pytest-bdd?',
          options: [
            { t: 'An outline written with `Scenario:` and `Examples:` is a parse error', ok: true, why: 'pytest-bdd uses the reference parser, which accepts it: the cell in this lesson ran its two rows as two tests.' },
            { t: 'The keyword is part of the match', why: 'pytest-bdd matches by step type too: a `When` step is not bound by a `@given` definition.' },
            { t: 'A scenario may not start with `And`', why: 'That one stays: pytest-bdd refuses a scenario that starts with `And`, with an error of its own, though the reference parser accepts it.' },
            { t: 'Overlapping patterns are reported as ambiguous', why: 'It is pytest-bdd that never reports them: the nearer definition wins without a word.' },
          ],
        },
        {
          q: 'Team A has 300 behave examples, an `environment.py` with careful hooks, and testers who run `behave --tags` every day. Their files use nothing behave cannot parse. Should they move to pytest-bdd?',
          options: [
            { t: 'No: they would rewrite every step definition and hook for a parser their files do not need', ok: true, why: 'Their feature files would carry over, but the binding is the expensive part, and nothing in their suite calls for the change.' },
            { t: 'Yes: pytest-bdd uses the reference parser, so it is always the better choice', why: 'A stricter parser is worth something only if your files need it. Theirs do not.' },
            { t: 'Yes: their feature files would have to be rewritten for behave 1.4 anyway', why: 'Nothing in the lesson says so. Feature files belong to the language, not to a version of the runner.' },
          ],
        },
        {
          q: 'Team B is starting its first feature. All its other tests are pytest, it relies on a dozen shared fixtures, and its CI reads one pytest report. Which runner fits best?',
          options: [
            { t: 'pytest-bdd: the examples run in the same session as everything else, with the same fixtures and report', ok: true, why: 'pytest-bdd\'s steps are fixtures, so the team\'s existing fixtures are available to them, and nothing new appears in CI.' },
            { t: 'behave, because it is the more widely used runner', why: 'Popularity is not the team\'s problem. A second test framework beside pytest would duplicate fixtures, reports and habits.' },
            { t: 'Neither: a pytest team cannot use Gherkin', why: 'pytest-bdd exists for exactly this team.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these are good reasons not to write a feature in Gherkin?',
          options: [
            { t: 'Nobody outside the development team will read it', ok: true, why: 'The plain-language layer has no reader, so pytest gives the same checks for less.' },
            { t: 'It is about a purely technical component, such as the JSON interface\'s parsing', ok: true, why: 'Its examples are inputs and outputs that only developers discuss. A parametrized test reads better.' },
            { t: 'Nobody can yet say what should happen, so there is nothing to agree', ok: true, why: 'Keogh\'s point: try something and learn first. Automating examples waits until they stop changing.' },
            { t: 'The rule has awkward boundary cases', why: 'Boundaries are where examples help most. Each side becomes a named example.' },
            { t: 'The coordinator wants to check the rules before the build starts', why: 'That is the reader Gherkin exists for.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'At one company, testers in a separate team write Cucumber scenarios for the features developers finished last sprint, driving the web pages through a browser. The suite takes two hours and the product owner has never opened it. Which failure is this?',
          options: [
            { t: 'Scripts written afterwards by a separate team, everything through the interface', ok: true, why: 'Two of the classic failures at once: no conversation before the code, and a slow, brittle suite. The tool is in use; BDD is not.' },
            { t: 'The wrong runner: another tool would be faster', why: 'A faster runner would run the same afterthought scripts faster. The problem is when and by whom they are written, and at what level they run.' },
            { t: 'Too few examples per rule', why: 'The count is not the issue. Nobody agreed these examples, and nobody outside the testers reads them.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'port-the-steps',
          title: 'Port the steps',
          level: 'core',
          project: 'bare',
          command: 'pytest',
          prompt: [
            'This feature ran under behave with the step definitions below. Port them to pytest-bdd in `test_booking.py`, so that the unchanged feature passes under pytest. The `cafe` fixture is there already.',
            { code: g`@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@given("{visitor} has cancelled the {item} booking")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)
    context.cafe.cancel(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)}"`, name: 'The behave version' },
          ],
          starter: g`=== features/bookings-held.feature (read-only) ===
` + limitFeature + g`=== test_booking.py ===
` + portStarter,
          solution: g`=== features/bookings-held.feature (read-only) ===
` + limitFeature + g`=== test_booking.py ===
import pytest
from pytest_bdd import given, parsers, scenarios, then, when

from cafe import Cafe

scenarios("features/bookings-held.feature")


@pytest.fixture
def cafe():
    return Cafe()


@given(parsers.parse("{visitor} has booked a slot for a {item}"))
def has_booked(cafe, visitor, item):
    cafe.book(visitor, item)


@given(parsers.parse("{visitor} has cancelled the {item} booking"))
def has_cancelled(cafe, visitor, item):
    cafe.book(visitor, item)
    cafe.cancel(visitor, item)


@when(parsers.parse("{visitor} books a slot for a {item}"))
def books(cafe, visitor, item):
    cafe.book(visitor, item)


@then(parsers.parse("{visitor} holds {count:d} bookings"))
def holds(cafe, visitor, count):
    held = cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)}"
`,
          hints: [
            'Each definition keeps its decorator\'s keyword and its pattern, but the pattern goes inside `parsers.parse(...)`: a plain string would match the braces literally.',
            'Replace `context` with the `cafe` fixture: write `cafe` as the first parameter, and use `cafe.book(...)` where behave had `context.cafe.book(...)`.',
            'Name the functions anything that does not start with `test_`, which pytest would collect as a test. `has_booked`, `has_cancelled`, `books` and `holds` read well.',
          ],
          tests: [
            { label: 'The unchanged feature passes under pytest', body: g`code, output = pytest("--tb=line")
assert code == 0, "not every example passes under pytest:\n" + output
assert "2 passed" in output, output` },
            { label: 'It fails against a café that allows only 1 booking', body: pytestAgainst + g`assert pytest()[0] == 0, "first make every example pass against the real café"
code, output = pytest_against("limit-1")
assert code != 0, "against a café that allows one booking every example still passes; does the When really book, and does the Then compare the count?"` },
            { label: 'It fails against a café where cancelled bookings still count', body: pytestAgainst + g`assert pytest()[0] == 0, "first make every example pass against the real café"
code, output = pytest_against("cancelled-count")
assert code != 0, "against a café where cancelled bookings count, every example still passes; does the cancelled step really cancel?"` },
            { label: 'One definition serves any visitor and item', body: g`import pathlib
import pytest_bdd.feature
feature = pathlib.Path("features/bookings-held.feature")
original = feature.read_text()
feature.write_text("""Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Tom books twice
      Given Tom has booked a slot for a radio
      And Tom has cancelled the scooter booking
      When Tom books a slot for a coat
      Then Tom holds 2 bookings
""")
pytest_bdd.feature.features.clear()  # pytest-bdd keeps parsed features by path
try:
    code, output = pytest()
finally:
    feature.write_text(original)
    pytest_bdd.feature.features.clear()
assert code == 0, "a feature with Tom, a radio, a scooter and a coat fails: capture the visitor and the item instead of writing them into the patterns\n" + output` },
          ],
        },
        {
          id: 'fixture-for-context',
          title: 'A fixture in place of context',
          level: 'core',
          project: 'bare',
          command: 'pytest',
          prompt: [
            'Under behave, the `When` step kept the refusal on `context` for the `Then` steps to check. pytest-bdd has no `context`. Write the `When` and the two `Then` steps in `test_booking.py` so that the refusal travels as a fixture.',
            { code: g`@when("{visitor} books a slot for a {item}")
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
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"`, name: 'The behave version' },
            'Keep no state at module level: every value a step leaves for another goes through a fixture.',
          ],
          starter: g`=== features/booking-window.feature (read-only) ===
` + windowFeature + g`=== test_booking.py ===
` + windowGivens + g`

# The When step and the two Then steps go here.
`,
          solution: g`=== features/booking-window.feature (read-only) ===
` + windowFeature + g`=== test_booking.py ===
` + windowGivens + g`

@when(parsers.parse("{visitor} books a slot for a {item}"), target_fixture="refusal")
def books(cafe, visitor, item):
    try:
        cafe.book(visitor, item)
    except Refused as refusal:
        return str(refusal)
    return None


@then("the booking is accepted")
def accepted(refusal):
    assert refusal is None, f"the booking was refused because {refusal}"


@then(parsers.parse("the booking is refused because {reason}"))
def refused_because(refusal, reason):
    assert refusal is not None, "the booking was accepted"
    assert refusal == reason, f"the booking was refused because {refusal}"
`,
          hints: [
            'The `When` should return the refusal\'s text, or `None` when the booking goes through, instead of storing it anywhere.',
            '`@when(parsers.parse("{visitor} books a slot for a {item}"), target_fixture="refusal")` makes that return value a fixture called `refusal`.',
            'Each `Then` takes `refusal` as a parameter. The refused one also takes `reason`, captured with `parsers.parse("the booking is refused because {reason}")`.',
          ],
          tests: [
            { label: 'The three examples pass under pytest', body: g`code, output = pytest("--tb=line")
assert code == 0, "not every example passes under pytest:\n" + output
assert "3 passed" in output, output` },
            { label: 'It fails against a café that opens booking 15 days ahead', body: pytestAgainst + g`assert pytest()[0] == 0, "first make every example pass against the real café"
code, output = pytest_against("opens-15")
assert code != 0, "a café that opens 15 days ahead accepts the fifteen-day booking, and your steps still pass; does the refused Then check the refusal?"` },
            { label: 'It fails against a café that opens booking 13 days ahead', body: pytestAgainst + g`assert pytest()[0] == 0, "first make every example pass against the real café"
code, output = pytest_against("opens-13")
assert code != 0, "a café that opens 13 days ahead refuses the fourteen-day booking, and your steps still pass; does the accepted Then check that there was no refusal?"` },
            { label: 'No state at module level', body: g`import ast
tree = ast.parse(read("test_booking.py"))
for node in tree.body:
    assert not isinstance(node, (ast.Assign, ast.AnnAssign, ast.AugAssign)), f"line {node.lineno} keeps a value at module level; return it from the When with target_fixture instead"
    for inner in ast.walk(node):
        assert not isinstance(inner, ast.Global), f"line {inner.lineno} uses global; return the value from the When with target_fixture instead"` },
          ],
        },
        {
          id: 'pytest-instead',
          title: 'pytest instead',
          level: 'stretch',
          project: 'bare',
          command: 'pytest',
          prompt: [
            'This feature checks the café\'s JSON interface, and only developers have ever read it: JSON in doc strings, a client sending requests, nothing Noor would discuss. Rewrite `test_json_api.py` as one parametrized pytest test with the same four examples, each a request and the response it should get. Do not use pytest-bdd; once your test passes, the feature file could be deleted.',
            '`handle(cafe, request)` in `cafe.api` takes a request as JSON text and returns the response as JSON text.',
          ],
          starter: g`=== features/json_api.feature (read-only) ===
` + jsonFeature + g`=== test_json_api.py ===
import json

from pytest_bdd import given, scenarios, then, when

from cafe import Cafe
from cafe.api import handle

scenarios("features/json_api.feature")


@given("a new café", target_fixture="cafe")
def new_cafe():
    return Cafe()


@when("the client sends:", target_fixture="response")
def client_sends(cafe, docstring):
    return json.loads(handle(cafe, docstring))


@then("the response is:")
def response_is(response, docstring):
    assert response == json.loads(docstring)
`,
          solution: g`=== features/json_api.feature (read-only) ===
` + jsonFeature + g`=== test_json_api.py ===
import json

import pytest

from cafe import Cafe
from cafe.api import handle

SLOTS = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30"]


@pytest.mark.parametrize(
    "body, expected",
    [
        (
            {"action": "book", "visitor": "Sam", "item": "lamp"},
            {"ok": True, "booking": {"visitor": "Sam", "item": "lamp", "bench": "electrical", "slot": "10:00", "status": "booked"}},
        ),
        (
            {"action": "book", "visitor": "Sam", "item": "sofa"},
            {"ok": False, "refused": "the café does not repair a sofa"},
        ),
        (
            {"action": "free-slots", "bench": "bikes"},
            {"ok": True, "slots": SLOTS},
        ),
        (
            {"action": "dance"},
            {"ok": False, "error": "unknown action 'dance'"},
        ),
    ],
    ids=["book a slot", "an item the café does not repair", "free slots", "an unknown action"],
)
def test_handle(body, expected):
    response = handle(Cafe(), json.dumps(body))
    assert json.loads(response) == expected
`,
          hints: [
            '`@pytest.mark.parametrize("body, expected", [...])` above one test function runs it once per pair. Do not call a parameter `request`: pytest reserves that name.',
            'Inside the test, send `json.dumps(body)` to `handle` with a fresh `Cafe()`, and compare `json.loads` of the response with `expected`.',
            'The four pairs come straight from the doc strings: write each JSON object as a Python dictionary, with `True` and `False` for `true` and `false`.',
          ],
          tests: [
            { label: 'The test passes', body: g`code, output = pytest("--tb=line")
assert code == 0, "the test does not pass:\n" + output` },
            { label: 'It is one parametrized test, with a case for each example', body: g`import re
source = read("test_json_api.py")
assert "pytest_bdd" not in source, "write a plain pytest test: test_json_api.py should not use pytest_bdd"
code, output = pytest("--collect-only")
cases = re.findall(r"^test_json_api\.py::(\w+)\[", output, re.M)
assert len(cases) >= 4, f"pytest collects {len(cases)} parametrized cases from test_json_api.py; there should be one per example, four in all\n{output}"
assert len(set(cases)) == 1, f"put the cases on one test function; they are spread over {sorted(set(cases))}"` },
            { label: 'It fails when refusals come back as success', body: pytestAgainstApi + g`code, output = pytest_against_api('if "refused" in response: response = {"ok": True}')
assert code != 0, "against an interface that reports refusals as success, your test still passes; keep the sofa example and compare the whole response"` },
            { label: 'It fails when unknown actions are accepted', body: pytestAgainstApi + g`code, output = pytest_against_api('if "error" in response: response = {"ok": True}')
assert code != 0, "against an interface that accepts any action, your test still passes; keep the unknown action example and compare the whole response"` },
          ],
        },
      ],
    },
  );
})();
