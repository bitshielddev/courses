// Part 3 · Writing Gherkin well: lessons 11 and 12.
// Features run against the café in projects/ (the "default" project: the café, its step catalogue,
// the legacy form steps in form_steps.py and the test helpers in checks.py). Lesson 11's form
// demonstration uses the "bare" project with its own steps and a stand-in form.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 3 · Writing Gherkin well';

  // The catalogue steps a challenge may use, shown in its prompt.
  const limitSteps = g`Given {visitor} has booked a slot for a {item}
Given {visitor} has cancelled the {item} booking
When {visitor} books a slot for a {item}
Then the booking is accepted
Then the booking is refused because {reason}
Then {visitor} holds {count} bookings`;

  const benchSteps = g`Given the {bench} bench is full
When {visitor} books a slot for a {item}
Then {visitor}'s {item} booking is at {slot}
Then the {bench} bench has {count} free slots
Then the booking is refused because {reason}`;

  const windowSteps = g`Given it is the day before the session at {time}
When {visitor} books a slot for a {item}
Then {visitor} holds 1 booking
Then the booking is refused because {reason}`;

  const mixedSteps = g`Given the {bench} bench is full
Given {visitor} has booked a slot for a {item}
When {visitor} books a slot for a {item}
Then the booking is accepted
Then the booking is refused because {reason}
Then {visitor}'s confirmation gives the {part}`;

  const items = 'Items: lamp, kettle, toaster and radio go to the electrical bench; jacket, coat and jeans to textiles; bike and scooter to bikes.';

  (window.C_LESSONS ||= []).push(
    // ------------------------------------------------------------------ 11
    {
      id: 'what-not-how',
      title: 'Say what, not how',
      category: part,
      minutes: 35,
      summary: 'A scenario written as clicks breaks when the form changes, and hides the rule it was written for. Write at the height of the rule, and put the detail where it belongs.',
      topics: ['Three heights', 'Imperative and declarative', 'Incidental detail', 'Where the detail goes'],
      sections: [
        {
          title: 'One example at three heights',
          body: [
            'Here is one green card from the café\'s map, "a lamp and a kettle held: a toaster is refused", written down by three different people. Each wrote a feature file of their own. All three run against the café, and all three pass.',
            { run: g`=== features/1_interface_script.feature ===
# Smell: every step is a control on the booking form.
Feature: Booking a repair, click by click

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
      And the bookings table has 2 rows
=== features/2_workflow.feature ===
# Smell: every step is a task, told in order.
Feature: Booking a repair, task by task

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      When Sam books a slot for a lamp
      And Sam books a slot for a kettle
      And Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/3_business_rule.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, expect: `Feature: Booking a repair, click by click

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam is logged in ... passed
      When Sam opens the booking page ... passed
      And Sam chooses "lamp" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      And Sam chooses "kettle" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      And Sam chooses "toaster" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      Then the page shows "Sorry: the booking limit is reached" ... passed
      And the bookings table has 2 rows ... passed

Feature: Booking a repair, task by task

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      When Sam books a slot for a lamp ... passed
      And Sam books a slot for a kettle ... passed
      And Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

3 features passed, 0 failed, 0 skipped
3 rules passed, 0 failed, 0 skipped
3 scenarios passed, 0 failed, 0 skipped
18 steps passed, 0 failed, 0 skipped
` },
            'The steps of the first file come from the café\'s first suite, written while the booking form was being built, and the catalogue still defines them so that old features run. The three files describe the same example at three **heights**:',
            { table: { head: ['Height', 'The steps describe', 'In the files above'], rows: [
              ['Interface script', 'the controls a person touches, one at a time', 'a page, a list, a button, a table of rows'],
              ['Workflow', 'the tasks a person does, in the order they did them', 'three bookings, one after another'],
              ['Business rule', 'the state the world is in, the one event, and its outcome', 'two bookings held, a third asked for, a refusal'],
            ] } },
            'The usual names for the two ends are **imperative**, a list of instructions (do this, then this), and **declarative**, a statement of what is true and what happens. The workflow sits between them: it names no controls, but it is still a sequence of actions.',
            'Only the third file says its rule out loud. In the first you count clicks to discover that the example is about a third booking; in the second you count `When` lines. The third writes the two earlier bookings as state, with `Given` and "has booked", and keeps `When` for the one event the example is about: the booking that the rule refuses.',
          ],
        },
        {
          title: 'Will this wording need to change?',
          body: [
            'The Cucumber documentation\'s page "Writing better Gherkin" gives one question to ask of every step: **"Will this wording need to change if the implementation does?"** Ask it of each step in the three files:',
            { table: { head: ['Step', 'Its wording changes if'], rows: [
              ['`Sam is logged in`', 'the café lets visitors book without an account, or changes how they sign in'],
              ['`Sam opens the booking page`', 'booking moves to another page'],
              ['`Sam chooses "lamp" in the "Item" list`', 'the list becomes a search box, or its label is reworded'],
              ['`Sam clicks "Book"`', 'the button is renamed'],
              ['`the page shows "Sorry: the booking limit is reached"`', 'the message moves or is reworded'],
              ['`the bookings table has 2 rows`', 'bookings are stored some other way'],
              ['`Sam has booked a slot for a lamp`', 'the café stops taking bookings'],
              ['`the booking is refused because the booking limit is reached`', 'Noor changes the rule'],
            ] } },
            'The first six describe the implementation, and the form is part of the implementation. The last two change only when the business changes. The same page puts it this way: declarative style "describes the behaviour of the application, rather than the implementation details".',
            'Noor agreed a rule about how many bookings a visitor may hold. She did not agree a button label, and she should not have to review one every time she reads the rules.',
            { tip: 'The question is about wording, not length. `Sam submits the booking` is short, and it still describes how if the rule does not care that there is anything to submit. `Sam has booked a slot for a lamp` is declarative because it is true however Sam booked: on the form, by ringing Noor as visitors did before the form existed, or at the door.' },
            { link: 'https://cucumber.io/docs/bdd/better-gherkin/', label: 'Cucumber documentation: Writing better Gherkin' },
          ],
        },
        {
          title: 'What a script costs',
          body: [
            'An imperative scenario costs three things, and the third is the worst:',
            { list: [
              '**Length.** Ten steps where four will do. Twenty examples like that make a feature of two hundred lines that nobody outside the team will read, which removes the reason for writing Gherkin at all.',
              '**Brittleness.** Every page, label and control in the text is a reason for the example to fail that has nothing to do with the rule.',
              '**A hidden rule.** The script records what somebody did one afternoon. The rule it was written for, "at most two", appears nowhere in it. A reader has to reconstruct it, and a reader who reconstructs it differently has found the misunderstanding lesson 1 started with.',
            ] },
            'Here is the brittleness, measured. The café\'s form is being redesigned. The page is now called "Get something fixed", the "Item" list is now "What needs fixing?", and the "Book" button says "Reserve". The rules have not changed. This run uses the redesigned form, which the `environment.py` tab switches on, and runs the script beside the rule-height example:',
            { run: g`=== features/1_interface_script.feature ===
# Smell: every step is a control on the booking form.
Feature: Booking a repair, click by click

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
      And the bookings table has 2 rows
=== features/3_business_rule.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
import os

from cafe import Cafe, Clock


def before_all(context):
    # The redesigned form: the same café, with new labels.
    os.environ["CAFE_FORM"] = "redesigned"


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
    context.form = None
`, exits: 1 },
            'The script fails at its third step, because the field it names has gone. Nothing about the limit was checked: the remaining seven steps were skipped. The rule-height example passes untouched. It was true before the form existed, it is true of both forms, and it will be true after the next redesign.',
            { pitfall: 'The quick repair is to update the labels in the script. That works until the next redesign, and it makes every change to the form a change to the feature files, reviewed by people who care about the rules and not about labels. Lift the steps to the height of the rule instead.' },
          ],
        },
        {
          title: 'Incidental detail',
          body: [
            'A scenario can avoid every click and still say too much. **Incidental detail** is a step, or a value inside a step, that the rule does not depend on. It is true of the example, and it is not why the example exists. This example is about the limit, and it passes:',
            { run: g`# Smell: incidental detail.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given it is the day before the session at 17:30
      And Lena has booked a slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      And Sam has booked the 11:00 slot for a kettle
      When Sam books the 11:30 slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Lena holds 1 booking
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given it is the day before the session at 17:30 ... passed
      And Lena has booked a slot for a jacket ... passed
      And Sam has booked the 10:30 slot for a lamp ... passed
      And Sam has booked the 11:00 slot for a kettle ... passed
      When Sam books the 11:30 slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed
      And Lena holds 1 booking ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
7 steps passed, 0 failed, 0 skipped
` },
            'Go through it and ask of each detail whether the rule depends on it:',
            { list: [
              '`it is the day before the session at 17:30`: the limit applies at any time booking is open. Incidental.',
              '`Lena has booked a slot for a jacket`: Lena\'s bookings do not count towards Sam\'s. Incidental.',
              'The slots `10:30`, `11:00` and `11:30`: the limit counts bookings, not times. Incidental data inside essential steps.',
              '`And Lena holds 1 booking`: an outcome about somebody the event does not touch. Lesson 12 calls this an unrelated outcome.',
            ] },
            'Incidental detail is not harmless. Each detail is something the example depends on without saying so. Run the example beside its lean version, against a café whose booking closes at 17:00 the day before instead of 18:00:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused, with incidental detail
      Given it is the day before the session at 17:30
      And Lena has booked a slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      And Sam has booked the 11:00 slot for a kettle
      When Sam books the 11:30 slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Lena holds 1 booking

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
from dataclasses import replace
from datetime import time

import cafe.rules
from cafe import Cafe, Clock


def before_all(context):
    # A café whose booking closes at 17:00 the day before, not 18:00.
    cafe.rules.RULES = replace(cafe.rules.RULES, closes_at=time(17, 0))


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
    context.form = None
`, exits: 1 },
            'The example about the limit stopped with an error, and the reason is the closing time: a rule it was never meant to check. Whoever reads that report starts investigating the wrong rule. The lean version passes, because it depends only on what its rule says.',
            'That gives a test for incidental detail. Delete the detail. If the example still passes against the real café, and still fails against the faulty cafés it was written to catch, the detail was incidental. The challenges grade it that way.',
            { tip: 'Detail is essential when the rule depends on it. In an example of the bench rule, "a lamp" decides the bench, so it stays. In an example of when booking closes, "17:59" is the whole point. The question is never "is this concrete?", because good examples are concrete. It is "does the rule depend on this?"' },
          ],
        },
        {
          title: 'A refactoring, fourteen steps to four',
          body: [
            'This example is from the café\'s first suite. It is about the limit, though neither its name nor its steps say so.',
            { run: g`# Before: fourteen steps, and a rule somewhere inside them.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking three items
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:00 at the electrical bench"
      When Sam opens the booking page
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:30 at the electrical bench"
      When Sam opens the booking page
      And Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
      And the bookings table has 2 rows
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking three items
      Given Sam is logged in ... passed
      When Sam opens the booking page ... passed
      And Sam chooses "lamp" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      Then the page shows "Booked: 10:00 at the electrical bench" ... passed
      When Sam opens the booking page ... passed
      And Sam chooses "kettle" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      Then the page shows "Booked: 10:30 at the electrical bench" ... passed
      When Sam opens the booking page ... passed
      And Sam chooses "toaster" in the "Item" list ... passed
      And Sam clicks "Book" ... passed
      Then the page shows "Sorry: the booking limit is reached" ... passed
      And the bookings table has 2 rows ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
14 steps passed, 0 failed, 0 skipped
` },
            'Refactor it in five moves. Each keeps the example true and keeps what it checks.',
            { steps: [
              '**Find the rule.** The example sits under "A visitor holds at most 2 bookings in one session", and the only booking that tests the limit is the third. So the example is "A third booking is refused", and that becomes its name.',
              '**Turn earlier events into state.** The lamp and the kettle were booked before the moment the example is about. They become `Given Sam has booked a slot for a lamp` and `And Sam has booked a slot for a kettle`. Two steps replace nine, and the two `Then the page shows "Booked: …"` checks go with them: whether a booking is accepted is another example, and the rule already has one.',
              '**Name the one event at the height of the rule.** Opening the page, choosing an item and clicking become `When Sam books a slot for a toaster`.',
              '**Say the outcome in the café\'s words.** `the page shows "Sorry: the booking limit is reached"` becomes `Then the booking is refused because the booking limit is reached`. The reason stays: it is what Sam is told, and it tells this refusal apart from a full bench.',
              '**Drop what nobody can observe.** `the bookings table has 2 rows` checks storage. If the count mattered, you would say it as something Sam could see, `And Sam holds 2 bookings`. Here the refusal says enough, so the step goes.',
            ] },
            'Here are the two versions side by side, run against a café that allows three bookings, as a check that the refactoring kept what the example checks:',
            { run: g`=== features/after.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/before.feature (read-only) ===
Feature: Booking a repair, before

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking three items
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:00 at the electrical bench"
      When Sam opens the booking page
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:30 at the electrical bench"
      When Sam opens the booking page
      And Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
      And the bookings table has 2 rows
=== features/environment.py ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe, Clock


def before_all(context):
    # A café that allows 3 bookings. Delete this function to use the real café.
    cafe.rules.RULES = replace(cafe.rules.RULES, booking_limit=3)


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
    context.form = None
`, exits: 1 },
            'Both fail, each at its outcome, because the toaster was accepted. Delete the `before_all` function and run again: both pass against the real café. Fourteen steps became four, and the four say the rule.',
          ],
        },
        {
          title: 'Where the detail goes',
          body: [
            'The clicks did not stop mattering. Somebody still has to check that the form books a slot. They moved down: out of the text, and into the code that binds the text to the system.',
            'This project binds the four-step example through the form instead of straight to the café. The feature is read-only, and it is the example from the last section. `BookingForm` is a stand-in for the café\'s web form, and the step definitions do with it what the script did: choose the item, click the button, read what the page shows. Every label they use is in one dictionary, `LABELS`.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py ===
from behave import given, when, then

from booking_form import BookingForm

# Everything the step definitions know about the form: its labels, in one place.
LABELS = {"item": "Item", "book": "Book"}


def book_on_the_form(context, visitor, item):
    form = BookingForm(context.cafe, visitor)
    form.choose(LABELS["item"], item)
    form.click(LABELS["book"])
    return form.shown


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    shown = book_on_the_form(context, visitor, item)
    assert shown.startswith("Booked"), f"the form shows {shown!r}"


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.shown = book_on_the_form(context, visitor, item)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.shown == f"Sorry: {reason}", f"the form shows {context.shown!r}"
=== features/environment.py ===
import os

from cafe import Cafe


def before_all(context):
    os.environ["CAFE_FORM"] = "current"  # or "redesigned"


def before_scenario(context, scenario):
    context.cafe = Cafe()
=== booking_form.py (read-only) ===
"""A stand-in for the café's booking form, as the website shows it.
CAFE_FORM=redesigned gives the redesigned form, whose labels changed."""

import os

from cafe import Refused

FORMS = {
    "current": {"item": "Item", "book": "Book"},
    "redesigned": {"item": "What needs fixing?", "book": "Reserve"},
}


class BookingForm:
    def __init__(self, cafe, visitor):
        self.cafe = cafe
        self.visitor = visitor
        self.labels = FORMS[os.environ.get("CAFE_FORM", "current")]
        self.chosen = {}
        self.shown = ""

    def choose(self, field, value):
        assert field == self.labels["item"], f"there is no field called {field!r} on the page"
        self.chosen[field] = value

    def click(self, button):
        assert button == self.labels["book"], f"there is no button called {button!r} on the page"
        try:
            booking = self.cafe.book(self.visitor, self.chosen.get(self.labels["item"], ""))
            self.shown = f"Booked: {booking.slot} at the {booking.bench} bench"
        except Refused as refusal:
            self.shown = f"Sorry: {refusal}"
`, project: 'bare', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'Now redesign the form. In `environment.py`, change `"current"` to `"redesigned"` and run it. The first `Given` fails: there is no field called \'Item\' on the page. In `LABELS`, change `"Item"` to `"What needs fixing?"` and `"Book"` to `"Reserve"`, and run it again. It passes. The redesign changed one dictionary of Python, and no Gherkin at all.',
            'Each kind of detail has a place of its own:',
            { table: { head: ['The detail', 'Where it goes'], rows: [
              ['How a booking is made: the page, its controls and their labels', 'The step definitions, or a driver they call'],
              ['Which slot a booking gets, when the rule does not care', 'A default in the step definition: `Sam has booked a slot for a lamp` takes the first free slot'],
              ['A fresh café, the clock, signing in', 'The hooks in `environment.py`, which give every example its starting world'],
              ['Rows in a table, records in storage', 'Nowhere in a feature. A `Then` says what a person could observe'],
            ] } },
            { compare: 'If you have written browser tests with pytest, you have made this move before as the page object: selectors live in one class, and a test calls `booking_page.book("lamp")`. A step definition at the height of the rule is the page object\'s caller, with Noor\'s words in place of method names.' },
            'Part 5 builds this layer properly. Lesson 19 puts a driver under thin step definitions, in the glossary\'s words, and runs the same features through a second driver without changing a line of them.',
          ],
        },
        {
          title: 'A fair hearing',
          body: [
            'Ben Mabey set the two styles side by side in a 2008 post, "Imperative vs Declarative Scenarios in User Stories", and did not ban the imperative one. The Cucumber documentation keeps the same balance: "Imperative tests communicate details, and in some contexts this style of test is appropriate."',
            'The imperative style is right when **the interface is the behaviour**: when what was agreed is about the interface itself.',
            { list: [
              'Noor asked that the item field on the redesigned form say "What needs fixing?", because visitors did not know what to put in a field called "Item". A scenario that names that label records a decision she made, and it should change when she changes her mind.',
              'A requirement that the form can be used with the keyboard alone is about keys and focus. Steps that name the keys are the requirement, not a description of how it is met.',
            ] },
            'Even then, keep the detail to the part that is the behaviour. Scenarios about the form belong in a feature about the form, beside the booking rules and not mixed into them. And when a team writes most of its features as scripts, the reason is usually that the conversation never happened: the scripts were written after the code, to test it, which is the case lesson 1 warned about.',
            { link: 'http://web.archive.org/web/20161122115802/http://benmabey.com:80/2008/05/19/imperative-vs-declarative-scenarios-in-user-stories.html', label: 'Ben Mabey: Imperative vs Declarative Scenarios in User Stories (2008, archived copy)' },
          ],
        },
      ],
      takeaways: [
        'One example can be written as an interface script, as a workflow, or at the height of its rule. Only the last says the rule.',
        'Ask of every step: will this wording need to change if the implementation does? If it will, the step describes how, not what.',
        'Incidental detail is anything the rule does not depend on. Each piece is a reason to fail that has nothing to do with the rule.',
        'Earlier events become state in `Given`, the clicks become one `When`, and outcomes are said in the café\'s words, as something a person could observe.',
        'The detail moves into the step definitions and the driver underneath, where one change covers every feature.',
        'Imperative wording is right when the interface itself is what was agreed.',
      ],
      quiz: [
        {
          q: 'Three people wrote the same example of the rule that booking closes at 18:00 the day before. Which version is declarative?',
          lang: 'gherkin',
          code: g`# Version A
Given it is the day before the session at 17:59
And Sam is logged in
When Sam opens the booking page
And Sam chooses "lamp" in the "Item" list
And Sam clicks "Book"
Then the page shows "Booked"

# Version B
Given it is the day before the session at 17:59
When Sam books a slot for a lamp
Then Sam holds 1 booking

# Version C
Given it is the day before the session at 17:59
When Sam sends a POST request to /bookings with the item "lamp"
Then the response status is 201`,
          options: [
            { t: 'Version B', ok: true, why: 'It states the time, the one event and an outcome Sam could observe, in the café\'s words. None of it changes when the form or the interface does.' },
            { t: 'Version A', why: 'It is an interface script: a page, a list and a button. Every label in it changes with the next redesign, and the rule is hidden among the clicks.' },
            { t: 'Version C', why: 'It names no button, but an endpoint and a status code are implementation too. Declarative means free of how, not only free of the web page.' },
          ],
        },
        {
          q: 'The café redesigns its booking form. The rules do not change. Which step of this example has to be rewritten?',
          lang: 'gherkin',
          code: g`Example: The limit covers every bench
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a jacket
  When Sam chooses "bike" in the "Item" list and clicks "Book"
  Then the booking is refused because the booking limit is reached`,
          options: [
            { t: 'The `When` step', ok: true, why: 'It names a list, its label and a button. All three belong to the form, and a redesign may change any of them.' },
            { t: '`Given Sam has booked a slot for a lamp`', why: 'It states a booking Sam holds. That is true however the booking was made, on either form.' },
            { t: 'The `Then` step', why: 'The refusal and its reason are the rule, in the café\'s words. They change only when Noor changes the rule.' },
            { t: 'None of them', why: 'The `When` step quotes the form\'s labels, so it breaks as soon as they change.' },
          ],
        },
        {
          kind: 'multi',
          q: 'This example is about the limit of 2 bookings. Which details are incidental?',
          lang: 'gherkin',
          code: g`Example: A third booking is refused
  Given it is 7 days before the session
  And Lena has booked a slot for a jacket
  And Sam has booked the 10:30 slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached`,
          options: [
            { t: 'It is 7 days before the session', ok: true, why: 'Booking is open, and the limit applies whatever day it is while booking is open. The rule does not depend on the date.' },
            { t: 'Lena\'s booking for a jacket', ok: true, why: 'Lena\'s bookings do not count towards Sam\'s limit.' },
            { t: 'The lamp is booked for 10:30', ok: true, why: 'The limit counts bookings, not slots. The time is incidental data inside an essential step.' },
            { t: 'Sam\'s booking for a kettle', why: 'Essential: it is one of the two bookings that make the toaster the third.' },
            { t: 'The reason "the booking limit is reached"', why: 'Essential: it is what Sam is told, and it tells this refusal apart from a refusal because the bench is full.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'At what height is the step `And Sam clicks "Book"` written?',
          options: [
            { t: 'Interface script', ok: true, why: 'It names a control on the form. Its wording changes when the button is renamed.' },
            { t: 'Workflow', why: 'A workflow step names a task, such as booking a slot. Clicking a named button is one level lower than that.' },
            { t: 'Business rule', why: 'No rule in the café is about a button. At the height of the rule this is part of `Sam books a slot for a lamp`.' },
          ],
        },
        {
          q: 'An example reads `When Sam books a slot for a lamp`, `And Sam books a slot for a kettle`, `And Sam books a slot for a toaster`, then the refusal. At what height is its first step written?',
          options: [
            { t: 'Workflow', ok: true, why: 'It is one task in a sequence of tasks. The first two bookings are context told as events, and the reader has to count `When` lines to find the rule.' },
            { t: 'Interface script', why: 'It names no control, page or label.' },
            { t: 'Business rule', why: 'At the height of the rule the earlier bookings are state, `Given Sam has booked a slot for a lamp`, and the only event is the booking the rule refuses. The same words are rule height in an example where booking the lamp is the one event.' },
          ],
        },
        {
          q: 'You lift `Sam chooses "lamp" in the "Item" list` and `Sam clicks "Book"` into `Sam books a slot for a lamp`. Somebody still has to check that the form can book a slot. Where does that check belong?',
          options: [
            { t: 'In the step definition for `Sam books a slot for a lamp`, or in a driver it calls', ok: true, why: 'The binding is where how lives. One change there covers every feature that books a slot.' },
            { t: 'In a comment above the example', why: 'A comment is never run and drifts from the system. It also puts the form back into a file Noor reads.' },
            { t: 'In a `Background` at the top of the feature', why: 'A background is Gherkin too. The same words in a different place break in the same way.' },
            { t: 'Nowhere: the declarative example already proves the form works', why: 'With the catalogue\'s steps it calls the café directly and never touches the form. The form needs checking somewhere, in the binding or in a few end-to-end checks.' },
          ],
        },
        {
          q: 'When is an imperative scenario the right choice?',
          options: [
            { t: 'When the interface itself is what was agreed, such as the label Noor chose for the item field', ok: true, why: 'Then the label is the behaviour, and a scenario that names it records her decision.' },
            { t: 'When the imperative steps already exist in the catalogue', why: 'Legacy steps are a reason to rewrite old features, not to write new ones in their style.' },
            { t: 'When the example has to catch more mistakes in the café', why: 'The declarative version fails against the same faulty cafés. Clicks add reasons to fail, not checks of the rule.' },
            { t: 'When a reader would find the declarative version too vague', why: 'A declarative step can be as concrete as you like: Sam, a toaster, 17:59. What it leaves out is how, not detail the rule needs.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'lift-the-clicks',
          title: 'Lift the clicks',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example is written as clicks on the booking form. Rewrite it at the height of its rule, using steps from the café\'s catalogue. Keep its name. The tests check that it still catches a café that counts the limit for each bench separately.',
            { text: limitSteps },
            items,
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: The limit covers every bench
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "jacket" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "bike" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'Which booking is the example about? The lamp and the jacket were booked before it, so they are state.',
            'Write the lamp and the jacket as `Given … has booked a slot for a …` steps, and the bike as the one `When`.',
            'The outcome is `Then the booking is refused because the booking limit is reached`.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'No step names the form', body: g`found = banned(["logged in", "opens", "page", "chooses", "list", "clicks"])
assert not found, f"these words describe the form, not the rule: {found}"` },
            { label: 'One event, at most five steps', body: g`(example,) = scenarios()
assert example.name == "The limit covers every bench", "keep the example's name"
assert len(example.actions()) == 1, f"the example has {len(example.actions())} action steps; the earlier bookings are state, so use Given for them"
assert len(example.steps) <= 5, f"the example has {len(example.steps)} steps; four are enough"` },
            { label: 'It still catches a limit counted per bench', body: g`must_catch("limit-per-bench", message="Against a café that counts the limit for each bench, your example still passes. Book items at three different benches.")` },
          ],
        },
        {
          id: 'drop-the-incidentals',
          title: 'Drop the incidentals',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example is about the limit, and it passes. It also says a lot the rule does not depend on, and one of those details makes it fail against a café whose booking closes at 17:00, which has nothing to do with the limit. Remove everything the rule does not need, so that the example fails only when the limit is wrong.',
            { text: limitSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given it is the day before the session at 17:30
      And Lena has booked a slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      And Sam has booked the 11:00 slot for a kettle
      When Sam books the 11:30 slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Lena holds 1 booking
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'For each step, ask: would the limit still be reached without it? Then ask the same of each value inside a step.',
            'The time of day, Lena, and the slot times are all incidental. The catalogue has steps without slot times: `Sam has booked a slot for a lamp`.',
            'Four steps are left: two bookings held, the toaster booked, and the refusal.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'It still catches a café that allows three bookings', body: g`must_catch("limit-3")` },
            { label: 'It does not depend on when booking closes', body: g`must_not_catch("closes-17", message="Your example fails against a café where booking closes at 17:00 the day before. The time of day is not part of the limit: remove it.")` },
            { label: 'Nobody and nothing the rule does not need', body: g`found = banned(["lena", "10:30", "11:00", "11:30", "17:30", "day before", "days before"])
assert not found, f"the limit does not depend on these: {found}"
(example,) = scenarios()
assert len(example.steps) <= 5, f"the example has {len(example.steps)} steps; four are enough"` },
          ],
        },
        {
          id: 'one-height',
          title: 'One height',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Both examples of the bench rule mix heights: some steps are at the height of the rule, and others name the form or the bookings table. Rewrite every step at the height of the rule, keeping both examples and their names. The second must still fail against a café that puts an item at any bench with a free slot.',
            { text: benchSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then Sam's lamp booking is at 10:00
      And the bookings table has a row for "Sam"

    Example: A full bench refuses the booking
      Given the electrical bench is full
      And Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the electrical bench is full"
`,
          solution: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
      And the electrical bench has 5 free slots

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full
`,
          hints: [
            'Steps already at the right height can stay: `Given the electrical bench is full` and `Then Sam\'s lamp booking is at 10:00`.',
            'Logging in, opening the page, choosing and clicking are one event: `When Sam books a slot for a lamp`.',
            'Say what Noor could check instead of a table row: `And the electrical bench has 5 free slots`. The refusal is `Then the booking is refused because the electrical bench is full`.',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'Both examples are still under the rule', body: g`assert rules() == {"A booking takes a free slot on the bench that repairs the item": ["A lamp goes to the electrical bench", "A full bench refuses the booking"]}, f"keep the two examples and their names under the rule; the file has {rules()}"` },
            { label: 'Every step is at the height of the rule', body: g`found = banned(["logged in", "opens", "page", "chooses", "list", "clicks", "table", "row"])
assert not found, f"these words describe the form or the storage: {found}"
for example in scenarios():
    assert len(example.actions()) == 1, f"{example.name!r} has {len(example.actions())} action steps; booking is one event"` },
            { label: 'It still catches an item put at any bench', body: g`must_catch("any-bench", message="Against a café that puts the lamp at any free bench, every example passes. Keep the example where the electrical bench is full.")` },
          ],
        },
        {
          id: 'survive-the-redesign',
          title: 'Survive the redesign',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'These two examples of the booking window pass on the café\'s current booking form. On the redesigned form the page is called "Get something fixed", the "Item" list is "What needs fixing?", and the "Book" button says "Reserve", so both examples fail there. The tests run your feature twice: once with the current form and once with the redesigned one.',
            'Make the feature pass on both, without losing what it checks. Copying the new labels in will not do: then the current form fails.',
            { text: windowSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Just before the close
      Given it is the day before the session at 17:59
      And Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:00 at the electrical bench"

    Example: At the close
      Given it is the day before the session at 18:00
      And Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: booking has closed"
`,
          solution: g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`,
          hints: [
            'The redesign changed labels, not rules. A step that quotes no label cannot be broken by new labels.',
            'Keep each `Given it is the day before the session at …`: the time is the whole point of these examples. Replace the four form steps with `When Sam books a slot for a lamp`.',
            'The outcomes become `Then Sam holds 1 booking` and `Then the booking is refused because booking has closed`.',
          ],
          tests: [
            { label: 'It passes on the current form', body: g`r = run()
assert r.ok, "on the current form: " + r.why()` },
            { label: 'It passes on the redesigned form', body: g`r = run(env={"CAFE_FORM": "redesigned"})
assert r.ok, "on the redesigned form: " + r.why()` },
            { label: 'No step quotes a label', body: g`quoted = [step.text for step in steps() if '"' in step.text]
assert not quoted, f"these steps quote the form's words, which the next redesign can change: {quoted}"` },
            { label: 'It still pins the closing time', body: g`must_catch("closes-1801", message="Against a café that closes at 18:01, every example passes. Keep the example at 18:00.")
must_catch("closes-17", message="Against a café that closes at 17:00, every example passes. Keep the example at 17:59.")` },
          ],
        },
        {
          id: 'journey-to-rules',
          title: 'From a journey to the rule',
          level: 'stretch',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This one long example follows Sam through the form: two bookings, a refused third, a cancellation and a successful third. It checks three different things about the limit. Replace it with three examples under the same rule, each at the height of the rule, with one event and at most five steps. Name each for what is different about it.',
            'Together they must still catch everything the journey caught: a café that allows only 1 booking, one that allows 3, and one where cancelled bookings still count.',
            { text: limitSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Sam books three repairs
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:30 at the electrical bench"
      When Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Sorry: the booking limit is reached"
      When Sam cancels the kettle booking
      And Sam chooses "toaster" in the "Item" list
      And Sam clicks "Book"
      Then the page shows "Booked: 10:30 at the electrical bench"
      And the bookings table has 2 rows
`,
          solution: g`Feature: Booking a repair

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

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then the booking is accepted
`,
          hints: [
            'Find the three moments the journey checks: the second booking accepted, the third refused, and the third accepted once the kettle is cancelled.',
            'Each example starts from the state the journey had reached, written as `Given` steps. The catalogue has `Given Sam has cancelled the kettle booking`.',
            'The three names can be "A second booking is accepted", "A third booking is refused" and "A cancelled booking does not count".',
          ],
          tests: [
            { label: 'The examples pass against the café', body: g`must_run()` },
            { label: 'Three examples under the rule', body: g`owned = rules().get("A visitor holds at most 2 bookings in one session", [])
assert len(owned) == 3, f"the rule has {len(owned)} examples; write three"
assert len(scenarios()) == 3, "put all three examples under the rule, and nothing else"` },
            { label: 'Each has one event and at most five steps', body: g`for example in scenarios():
    assert len(example.actions()) == 1, f"{example.name!r} has {len(example.actions())} action steps; earlier events are state, written with Given"
    assert len(example.steps) <= 5, f"{example.name!r} has {len(example.steps)} steps"` },
            { label: 'No step names the form', body: g`found = banned(["logged in", "opens", "page", "chooses", "list", "clicks", "table", "row", "rows"])
assert not found, f"these words describe the form or the storage: {found}"` },
            { label: 'They catch what the journey caught', body: g`must_catch("limit-1")
must_catch("limit-3")
must_catch("cancelled-count")` },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------ 12
    {
      id: 'one-thing-per-scenario',
      title: 'One behaviour per scenario',
      category: part,
      minutes: 30,
      summary: 'A scenario that checks one behaviour has one reason to fail, a name that says what it is, and no need of any other scenario. How to spot the ones that check two, and how to split them.',
      topics: ['One scenario, one behaviour', 'Splitting', 'Conjunction steps', 'BRIEF'],
      sections: [
        {
          title: 'One scenario, one behaviour',
          body: [
            'Andrew Knight\'s "BDD 101: Writing Good Gherkin" (2017) calls it the cardinal rule of BDD: **one scenario, one behaviour**. In his account a behaviour is a `When` and the `Then` that follows it, so his advice is direct: "Any time you want to write more than one When-Then pair, write separate scenarios instead."',
            'Seb Rose makes a neighbouring point in "Keep your scenarios BRIEF" (2019), where F stands for **Focused**: "Most scenarios should be focused on illustrating a single rule."',
            'The two are not the same rule. Knight counts events and Rose counts rules. A rule usually needs several examples, each with its own event: the limit has a second booking accepted, a third refused, and a cancelled booking that does not count. So a scenario that satisfies both is one example of one rule, with one event. This course\'s house style says the same thing in its own terms: every example sits under the `Rule` it illustrates, and has one `When`.',
            { link: 'https://automationpanda.com/2017/01/30/bdd-101-writing-good-gherkin/', label: 'Andrew Knight: BDD 101, Writing Good Gherkin (2017)' },
          ],
        },
        {
          title: 'Symptoms',
          body: [
            'Neither the Gherkin grammar nor behave enforces the rule: any step keyword may follow any other. This example came out of a busy session, and it passes.',
            { run: g`# Smell: two behaviours in one scenario.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking a kettle and cancelling it
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
      When Sam cancels the kettle booking
      Then Sam holds 1 booking
      And the 10:30 slot at the electrical bench is free
      And Sam receives 2 messages
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking a kettle and cancelling it
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then Sam holds 2 bookings ... passed
      When Sam cancels the kettle booking ... passed
      Then Sam holds 1 booking ... passed
      And the 10:30 slot at the electrical bench is free ... passed
      And Sam receives 2 messages ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
7 steps passed, 0 failed, 0 skipped
` },
            'Four symptoms say it holds more than one behaviour:',
            { list: [
              '**Two `When` steps.** Booking the kettle and cancelling it are two events.',
              '**A `Then` followed by a `When`.** The first outcome is checked, and then the story carries on from the state it left behind.',
              '**"and" in the name.** "Booking a kettle and cancelling it" needs a conjunction because it describes two things. A name for one behaviour rarely does.',
              '**An unrelated outcome.** `Sam receives 2 messages` counts the confirmations of the two bookings. It says nothing about the cancellation, the event just before it.',
            ] },
            'The syntax tree shows the first two symptoms without anybody reading a word. Every step has a keyword type: Context, Action, Outcome, or Conjunction for `And` and `But`.',
            { run: g`# Smell: two behaviours in one scenario.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking a kettle and cancelling it
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
      When Sam cancels the kettle booking
      Then Sam holds 1 booking
      And the 10:30 slot at the electrical bench is free
      And Sam receives 2 messages
`, name: 'features/booking.feature', command: 'ast', expect: `Feature: Booking a repair   line 2
  Rule: A visitor holds at most 2 bookings in one session   line 4
    Example: Booking a kettle and cancelling it   line 6
      Step (Context) Given Sam has booked a slot for a lamp   line 7
      Step (Action) When Sam books a slot for a kettle   line 8
      Step (Outcome) Then Sam holds 2 bookings   line 9
      Step (Action) When Sam cancels the kettle booking   line 10
      Step (Outcome) Then Sam holds 1 booking   line 11
      Step (Conjunction) And the 10:30 slot at the electrical bench is free   line 12
      Step (Conjunction) And Sam receives 2 messages   line 13
1 comment
` },
            'Two `Action` steps, with an `Outcome` between them. The linter you wrote in lesson 10, which reports scenarios without exactly one action step, reports this one. The other two symptoms need a reader.',
          ],
        },
        {
          title: 'Why it matters',
          body: [
            'One behaviour per scenario is not tidiness. It buys three things, and the first is **diagnosis**. Run the example against a café that allows each visitor only one booking:',
            { run: g`=== features/booking.feature ===
# Smell: two behaviours in one scenario.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking a kettle and cancelling it
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
      When Sam cancels the kettle booking
      Then Sam holds 1 booking
      And the 10:30 slot at the electrical bench is free
=== features/environment.py (read-only) ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe, Clock


def before_all(context):
    # A café that allows each visitor only 1 booking.
    cafe.rules.RULES = replace(cafe.rules.RULES, booking_limit=1)


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
`, exits: 1 },
            'The kettle booking is refused, the first `Then` fails, and every step after it is skipped. The run says nothing about cancelling, because cancelling was never checked. Here are the same two behaviours as two examples, each under the rule it illustrates, against the same café:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling frees the slot
      Given Sam has booked the 10:30 slot for a kettle
      When Sam cancels the kettle booking
      Then Sam holds no bookings
      And the 10:30 slot at the electrical bench is free
=== features/environment.py (read-only) ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe, Clock


def before_all(context):
    # A café that allows each visitor only 1 booking.
    cafe.rules.RULES = replace(cafe.rules.RULES, booking_limit=1)


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
`, exits: 1 },
            'One example fails, and its name says what broke: a second booking is no longer accepted. The cancellation was checked, and it holds. With one behaviour per scenario, the list of failing names is the diagnosis.',
            'The second is **naming**. One behaviour has a name that says what is different about it. Two behaviours get a name with "and" in it, or a vague one such as "Booking flow".',
            'The third is **independence**. The cancelling half of the chain worked on the booking that the first half made. As an example of its own, it builds that booking in its `Given`, so it can run alone, in any order, and fail only for its own reason.',
          ],
        },
        {
          title: 'Splitting',
          body: [
            'Split by event first: each `When` gets an example of its own. The new example has to start from the state the old scenario had reached at that point, so write that state down as givens. After booking the kettle, Sam held a kettle booking at 10:30, which is where `Given Sam has booked the 10:30 slot for a kettle` came from.',
            'Knight\'s 2018 post on multiple `When`-`Then` pairs gives the same advice: put the setup into `Given` steps, which let a scenario jump straight to the behaviour it is about instead of walking there through other behaviours.',
            'Then split by rule. The two halves were not about the same rule: the booking is about the limit, and the cancellation is about the deadline for cancelling. Each example goes under the rule it illustrates, as in the split version above. A chained scenario often turns out to straddle rules, which is one more reason it had no good name.',
            { pitfall: [
              'Chaining is the wrong way to split: a second example that starts with the event and relies on the first example to have set the scene. Run it:',
              { run: g`# Smell: the second example relies on the first.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling frees the slot
      When Sam cancels the kettle booking
      Then the 10:30 slot at the electrical bench is free
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then Sam holds 2 bookings ... passed

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling frees the slot
      When Sam cancels the kettle booking ... passed
      Then the 10:30 slot at the electrical bench is free ... passed

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
              'Both pass, and the second passes for the wrong reason. Every scenario gets a fresh café, so Sam has no kettle booking to cancel. The cancellation is refused, the step records the refusal for a `Then` that never asks about it, and the 10:30 slot is free because nothing was ever booked there. The example checks nothing. In a project that shares state between scenarios it would do something worse: pass in one order and fail in another. Lesson 6 covered independence, and splitting is where it is most often broken.',
            ] },
          ],
        },
        {
          title: 'Conjunction steps',
          body: [
            'A scenario can also hide two ideas inside one step. The Cucumber documentation\'s page of anti-patterns calls these **conjunction steps**. Its example is "Given I have shades and a brand new Mustang", and its advice is to write two steps and join them with `And`, which is what the keyword is for. A step that combines several things becomes too specialized to reuse.',
            'In the café, a conjunction step does worse than resist reuse. Run this:',
            { run: g`# Smell: conjunction steps.
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp and a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached and Sam holds 2 bookings
`, name: 'features/booking.feature', exits: 1 },
            'The catalogue has no step for two bookings at once. It has `{visitor} has booked a slot for a {item}`, and a pattern is matched against the whole text of a step, so `{item}` captured "lamp and a slot for a kettle" and the café was asked to repair one. A conjunction step either needs a definition of its own, which nothing else will reuse, or it is swallowed by a general one and fails in a way nobody expects. Lesson 15 is about how patterns capture.',
            'Split each one at its "and":',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed
      And Sam holds 2 bookings ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'The same page allows that combining can read better, for example when setting up several preconditions at once. A step that names one state, such as `Given the electrical bench is full`, is not a conjunction, even though it stands for six bookings: it says one thing at the height of the rule. The smell is an "and" that joins two ideas. The worst case is two events in one step: `When Sam cancels the kettle booking and books a toaster` hides a second `When` where no linter can see it.',
            { link: 'https://cucumber.io/docs/guides/anti-patterns/', label: 'Cucumber documentation: anti-patterns' },
          ],
        },
        {
          title: 'How many outcomes',
          body: [
            'One behaviour can have several outcomes. In the example you just ran, the toaster is refused for a reason, and Sam still holds two bookings. Both follow from the one event, so both belong in its example.',
            'The test for an outcome is a question: **could this `Then` fail because of this `When`?** `Sam holds 2 bookings` could, because a café that accepted the toaster would make it 3. `Lena holds 1 booking` in the same example could not, because nothing in the event touches Lena. An outcome the event cannot change is checking some other behaviour, usually something a `Given` did.',
            'The confirmation rule is the clearest case. One booking produces one confirmation, and the rule says it gives the time, the room and the item. Three `Then` steps about that message belong in one example. Splitting them would repeat the same `Given` and `When` three times to check a single message.',
            { compare: 'In pytest terms, this is arrange, act, assert with one act and as many asserts about it as you need. "One assert per test" is a stricter habit than this rule. A scenario with two `When` steps is a test with two acts, and you would split that test too.' },
          ],
        },
        {
          title: 'BRIEF as a checklist',
          body: [
            'Rose\'s six letters make a checklist to run over any scenario before it goes to review. Most of it you have met already under other names.',
            { table: { head: ['Letter', 'It asks', 'Broken in the café by'], rows: [
              ['**B**usiness language', 'Are the words drawn from the business domain, so that business colleagues can engage with the scenario?', '`the bookings table has 2 rows`, `user1`'],
              ['**R**eal data', 'Are the values concrete and real?', '"a visitor", "some item"'],
              ['**I**ntention revealing', 'Does it show what the people in it are trying to achieve, rather than the mechanics?', '`Sam clicks "Book"`, or a name such as "Booking test 2"'],
              ['**E**ssential', 'Does every part serve the rule it illustrates?', '`it is the day before the session at 17:30` in an example about the limit'],
              ['**F**ocused', 'Does it illustrate a single rule?', 'a booking and a cancellation chained together'],
              ['**Brief**', 'Is it short? Rose suggests five lines or fewer for most scenarios', 'the fourteen-step script from lesson 11'],
            ] } },
            'Rose presents five lines as a suggestion for readability, not a limit. This course\'s house style says three to five steps for the same reason. The value of the checklist is that it is short enough to run in a review and easy for a whole team to remember. Lesson 14 extends it into a catalogue of smells, each with its repair.',
            { link: 'https://cucumber.io/blog/bdd/keep-your-scenarios-brief/', label: 'Seb Rose: Keep your scenarios BRIEF (2019)' },
          ],
        },
        {
          title: 'The honest exception',
          body: [
            'Knight\'s 2018 post asks whether scenarios with several `When`-`Then` pairs are ever okay. He allows a few cases, calling them "by no means a best practice but rather a pragmatic alternative": long end-to-end scenarios, and audits in regulated domains, where the auditors need one full path through the same records.',
            'For the café, a journey might follow Sam from booking to checking in to a recorded result, through every part of the system at once. One or two of those are worth having, to show that the parts connect. Keep them honest:',
            { list: [
              'Few of them, named and tagged as journeys, so that nobody mistakes one for the specification of a rule.',
              'Never in place of the rule examples. Every behaviour in a journey also has its own focused example, so when the journey fails, a focused example says why.',
              'Expect them to be the slowest and most fragile scenarios you own. Lesson 23 shows how to run slow scenarios in a suite of their own.',
            ] },
            'Knight adds a caution that applies here: allowing several pairs suggests that a team sees more value in the test framework than in the collaborative specification that BDD is for.',
            { link: 'https://automationpanda.com/2018/02/03/are-gherkin-scenarios-with-multiple-when-then-pairs-okay/', label: 'Andrew Knight: Are Gherkin scenarios with multiple When-Then pairs okay? (2018)' },
          ],
        },
      ],
      takeaways: [
        'One scenario, one behaviour: one `When`, and the outcomes that follow from it.',
        'The symptoms: two `When` steps, a `Then` before a `When`, "and" in the name, an outcome the event cannot change.',
        'With one behaviour per scenario, the names of the failing scenarios are the diagnosis.',
        'Split by event and by rule. Carry state into each new example with `Given`, never by relying on another scenario.',
        'A conjunction step hides two ideas in one line. Split it, and join the parts with `And`.',
        'BRIEF: business language, real data, intention revealing, essential, focused, and brief.',
        'A few labelled end-to-end journeys are a pragmatic exception, never a replacement for the rule examples.',
      ],
      quiz: [
        {
          q: 'How many behaviours does this scenario hold?',
          lang: 'gherkin',
          code: g`Example: Sam moves the lamp booking
  Given Sam has booked the 10:00 slot for a lamp
  When Sam cancels the lamp booking
  Then the 10:00 slot at the electrical bench is free
  When Sam books the 11:00 slot for a lamp
  Then Sam's lamp booking is at 11:00`,
          options: [
            { t: 'Two', ok: true, why: 'Cancelling and booking are two events, each followed by its own outcome. The name describes a story, not a behaviour.' },
            { t: 'One', why: 'The name makes it sound like one thing, but there are two `When` steps, and a `Then` before the second. Behaviours are counted by events.' },
            { t: 'Four', why: 'That counts the steps after the `Given`. A behaviour is an event together with its outcomes, so each `When`-`Then` pair is one.' },
          ],
        },
        {
          q: 'This scenario has one `When`. How many behaviours does it check?',
          lang: 'gherkin',
          code: g`Example: A full bench refuses the booking
  Given the electrical bench is full
  And Lena has booked a slot for a jacket
  When Sam books a slot for a lamp
  Then the booking is refused because the electrical bench is full
  And Lena's jacket booking is at 10:00`,
          options: [
            { t: 'Two: the refusal, and where Lena\'s booking went', ok: true, why: 'Sam\'s booking cannot change where Lena\'s jacket went. That outcome checks what a `Given` did, which is another behaviour hiding behind an unrelated outcome.' },
            { t: 'One, because there is one `When`', why: 'One `When` is necessary, not sufficient. Ask of each `Then` whether this event could make it fail.' },
            { t: 'Three: one for each step after the first', why: 'Steps are not behaviours. Count events and the outcomes that follow from them.' },
          ],
        },
        {
          q: 'The chained example from this lesson booked a kettle and then cancelled it. Which split is right?',
          lang: 'gherkin',
          code: g`# Split A
Example: A second booking is accepted
  Given Sam has booked a slot for a lamp
  When Sam books a slot for a kettle
  Then Sam holds 2 bookings
Example: Cancelling frees the slot
  Given Sam has booked the 10:30 slot for a kettle
  When Sam cancels the kettle booking
  Then the 10:30 slot at the electrical bench is free

# Split B
Example: A second booking is accepted
  Given Sam has booked a slot for a lamp
  When Sam books a slot for a kettle
  Then Sam holds 2 bookings
Example: Cancelling frees the slot
  When Sam cancels the kettle booking
  Then the 10:30 slot at the electrical bench is free

# Split C
Example: Booking and cancelling a kettle
  Given Sam has booked a slot for a lamp
  When Sam books a slot for a kettle and cancels it
  Then the 10:30 slot at the electrical bench is free`,
          options: [
            { t: 'Split A', ok: true, why: 'Each example has one event, and the second builds the state it needs with its own `Given`, so it can run alone.' },
            { t: 'Split B', why: 'Its second example depends on the first having booked the kettle. Each scenario gets a fresh café, so there is nothing to cancel, and the slot is free because nothing was booked there: it passes and checks nothing.' },
            { t: 'Split C', why: 'It hides the two events in one conjunction step. The scenario still holds two behaviours; now no linter can see them.' },
          ],
        },
        {
          q: 'Which of these is a conjunction step?',
          options: [
            { t: '`Given Sam has booked a slot for a lamp and a slot for a kettle`', ok: true, why: 'One step joins two ideas with "and". Written as two steps, each matches the catalogue\'s step for one booking.' },
            { t: '`And Sam has booked a slot for a kettle`', why: '`And` is the keyword for joining steps. The step itself states one thing.' },
            { t: '`Given the electrical bench is full`', why: 'It stands for six bookings, but it states one fact at the height of the rule. That is not a conjunction.' },
            { t: '`Then the booking is refused because the booking limit is reached`', why: '"because" introduces the reason for the one outcome. It does not join a second idea.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which letters of BRIEF does this scenario break?',
          lang: 'gherkin',
          code: g`Example: Booking test 2
  Given Sam is logged in
  And Sam has booked a slot for a lamp
  When Sam books a slot for a kettle
  Then the bookings table has 2 rows`,
          options: [
            { t: 'B: business language', ok: true, why: 'A bookings table with rows, and being logged in, are words from the implementation, not from the café.' },
            { t: 'I: intention revealing', ok: true, why: 'The name "Booking test 2" says nothing about what Sam is trying to do or what is different about this example.' },
            { t: 'E: essential', ok: true, why: 'Logging in serves no part of the limit. The rule holds however Sam came to be booking.' },
            { t: 'R: real data', why: 'Sam, a lamp and a kettle are concrete and real.' },
            { t: 'F: focused', why: 'It has one event and is about one rule. Its faults are in the words, not the focus.' },
            { t: 'Brief', why: 'Four lines of steps is within Rose\'s suggestion of five.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'Does this example break the rule of one behaviour per scenario?',
          lang: 'gherkin',
          code: g`Example: A third booking is refused
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached
  And Sam holds 2 bookings`,
          options: [
            { t: 'No: both outcomes follow from the one event', ok: true, why: 'A café that accepted the toaster would fail both steps. Outcomes of one event belong together.' },
            { t: 'Yes: two `Then` steps are two behaviours', why: 'Behaviours are counted by events. One `When` with two outcomes of it is one behaviour.' },
            { t: 'Yes: `Sam holds 2 bookings` should be an example of its own', why: 'That example would repeat the same `Given` and `When` to check one more consequence of the same event.' },
          ],
        },
        {
          q: 'When is a scenario that follows a whole journey, with several `When` steps, acceptable?',
          options: [
            { t: 'As one of a few labelled end-to-end checks that the parts connect, alongside focused examples of every behaviour in it', ok: true, why: 'That is Knight\'s pragmatic exception. When the journey fails, the focused examples say why.' },
            { t: 'When a rule has so many examples that writing them separately takes too long', why: 'Givens make focused examples cheap to write. A journey saves typing and costs diagnosis every time it fails.' },
            { t: 'When the scenarios must run in a particular order', why: 'Order dependence is a smell of its own. Every scenario should build its own world.' },
            { t: 'To replace the examples of several rules with one longer scenario', why: 'Then one failure hides everything after it, and no name says what broke.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'split-the-chain',
          title: 'Split the chain',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example checks two behaviours, one after the other. Split it into two examples under the same rule, each with one `When`, and name each for what is different about it. Between them they must still catch a café that allows only 1 booking and one that allows 3.',
            { text: limitSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Sam books up to the limit and then past it
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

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
`,
          hints: [
            'The first example can be the first three steps, renamed.',
            'The second example starts where the first left off: Sam holds a lamp and a kettle. Write both as `Given` steps.',
            'Name them "A second booking is accepted" and "A third booking is refused".',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'Two examples, each with one event', body: g`owned = rules().get("A visitor holds at most 2 bookings in one session", [])
assert len(owned) == 2, f"the rule has {len(owned)} examples; split the chain into two"
for example in scenarios():
    assert len(example.actions()) == 1, f"{example.name!r} has {len(example.actions())} action steps; give each event its own example"` },
            { label: 'Neither name needs an "and"', body: g`joined = [example.name for example in scenarios() if " and " in f" {example.name.lower()} "]
assert not joined, f"a name with \"and\" usually describes two behaviours: {joined}"` },
            { label: 'They catch both sides of the limit', body: g`must_catch("limit-1")
must_catch("limit-3")` },
          ],
        },
        {
          id: 'unjoin-the-step',
          title: 'Unjoin the steps',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Two steps in this example join two ideas with "and", and the run shows what the catalogue makes of them. Split each into two steps joined with `And`, keeping everything the example says.',
            { text: limitSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp and a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached and Sam holds 2 bookings
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings
`,
          hints: [
            'The error says the café was asked to repair "a lamp and a slot for a kettle". The whole tail of the step was taken as the item.',
            'Split the `Given` into `Given Sam has booked a slot for a lamp` and `And Sam has booked a slot for a kettle`.',
            'The `Then` has the same problem, and another step swallows it. Split it into the refusal and `And Sam holds 2 bookings`.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'No step joins two ideas', body: g`joined = [step.text for step in steps() if " and " in step.text]
assert not joined, f"split these at the \"and\": {joined}"` },
            { label: 'It still says everything it said', body: g`expected = [
    "Sam has booked a slot for a lamp",
    "Sam has booked a slot for a kettle",
    "Sam books a slot for a toaster",
    "the booking is refused because the booking limit is reached",
    "Sam holds 2 bookings",
]
assert step_texts() == expected, f"the steps are {step_texts()}; split the two joined steps and keep the rest"` },
          ],
        },
        {
          id: 'one-reason-to-fail',
          title: 'One reason to fail',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Both examples pass, and between them they catch three faulty cafés. They are hard to diagnose: a café whose confirmation leaves out the room fails both of them, and neither name says "room". Rewrite the feature so that each of these faulty cafés fails **exactly one** example, sitting under the rule that the café breaks:',
            { table: { head: ['Faulty café', 'The rule it breaks'], rows: [
              ['an item can be booked at any bench with a free slot', 'A booking takes a free slot on the bench that repairs the item'],
              ['a visitor can hold 3 bookings', 'A visitor holds at most 2 bookings in one session'],
              ['the confirmation leaves out the room', 'Every booking is confirmed with a message giving the time, the room and the item'],
            ] } },
            'Each example has one `When`.',
            { text: mixedSteps },
          ],
          starter: g`Feature: Booking a repair

  Example: Sam books, is confirmed and reaches the limit
    Given Sam has booked a slot for a lamp
    When Sam books a slot for a kettle
    Then Sam's confirmation gives the room
    When Sam books a slot for a toaster
    Then the booking is refused because the booking limit is reached

  Example: Lena finds the electrical bench full and books a jacket instead
    Given the electrical bench is full
    When Lena books a slot for a lamp
    Then the booking is refused because the electrical bench is full
    When Lena books a slot for a jacket
    Then Lena's confirmation gives the room
`,
          solution: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Lena books a slot for a lamp
      Then the booking is refused because the electrical bench is full

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: The confirmation names the room
      When Lena books a slot for a jacket
      Then Lena's confirmation gives the room
`,
          hints: [
            'There are three behaviours here, one for each rule: a full bench, the limit, and the confirmation. Each gets one example under its own `Rule:` line.',
            'Two examples check the room. Keep one of them, as an example of its own whose only event is a booking.',
            'For the limit, Sam needs two bookings already, written as `Given` steps, before the toaster.',
          ],
          tests: [
            { label: 'Every example passes, with one event each', body: g`must_run()
for example in scenarios():
    assert len(example.actions()) == 1, f"{example.name!r} has {len(example.actions())} action steps; one event per example"` },
            { label: 'A café that ignores the bench fails exactly one example', body: g`rule = "A booking takes a free slot on the bench that repairs the item"
names = failing("any-bench")
assert names, "no example fails against a café that puts the lamp at any free bench; keep the full-bench example"
assert len(names) == 1, f"{len(names)} examples fail against that café: {names}. One behaviour, one example"
assert scenario(names[0]).rule == rule, f"{names[0]!r} fails there, so it belongs under the rule {rule!r}"` },
            { label: 'A café that allows three bookings fails exactly one example', body: g`rule = "A visitor holds at most 2 bookings in one session"
names = failing("limit-3")
assert names, "no example fails against a café that allows 3 bookings; keep the third booking that is refused"
assert len(names) == 1, f"{len(names)} examples fail against that café: {names}. One behaviour, one example"
assert scenario(names[0]).rule == rule, f"{names[0]!r} fails there, so it belongs under the rule {rule!r}"` },
            { label: 'A confirmation without the room fails exactly one example', body: g`rule = "Every booking is confirmed with a message giving the time, the room and the item"
names = failing("no-room")
assert names, "no example fails against a café whose confirmation leaves out the room; keep one that checks it"
assert len(names) == 1, f"{len(names)} examples fail against that café: {names}. Check the room in one example only"
assert scenario(names[0]).rule == rule, f"{names[0]!r} fails there, so it belongs under the rule {rule!r}"` },
          ],
        },
        {
          id: 'make-it-brief',
          title: 'Make it BRIEF',
          level: 'stretch',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example passes, and it breaks every letter of BRIEF. Rewrite it so that it keeps both sides of the limit (a second booking accepted, a third refused) and passes each test below, one per letter. Make the visitor Sam, or Tom.',
            { text: limitSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Test 7
      Given it is 7 days before the session
      And Lena has booked a slot for a jacket
      And user1 has booked a slot for a lamp
      When user1 books a slot for a kettle
      Then the booking is accepted
      When user1 books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And the bookings table has 3 rows
`,
          solution: g`Feature: Booking a repair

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
      And Sam holds 2 bookings
`,
          hints: [
            'Start with F: two `When` steps means two examples. Then deal with the words.',
            'B and R: `user1` and a bookings table are not the café\'s words. Use Sam, and say what Sam could observe. E: the date and Lena\'s jacket do not matter to the limit.',
            'I: name each example for what is different about it, such as "A second booking is accepted" and "A third booking is refused".',
          ],
          tests: [
            { label: 'The examples pass, and catch both sides of the limit', body: g`must_run()
must_catch("limit-1")
must_catch("limit-3")` },
            { label: 'B: business language', body: g`found = banned(["user", "user1", "table", "row", "rows"])
assert not found, f"these are not the café's words: {found}"` },
            { label: 'R: real data', body: g`import re
people = {"Sam", "Lena", "Tom"}
owners = {found.group(1) for step in steps() if (found := re.match(r"(\S+) (?:has booked|books) ", step.text))}
assert owners and owners <= people, f"the bookings belong to {sorted(owners)}; use a visitor from the café"` },
            { label: 'I: intention revealing', body: g`import re
names = [example.name for example in scenarios()]
vague = [name for name in names if re.search(r"\b(test|scenario|case)\b|\d\s*$", name.lower())]
assert not vague, f"name each example for what is different about it, not {vague}"
assert len(set(names)) == len(names), "give each example its own name"` },
            { label: 'E: essential', body: g`found = banned(["lena", "days before"])
assert not found, f"the limit does not depend on these: {found}"` },
            { label: 'F: focused', body: g`assert len(scenarios()) >= 2, "one example checks one behaviour, and this rule needs two"
for example in scenarios():
    assert example.rule == "A visitor holds at most 2 bookings in one session", f"{example.name!r} should sit under the rule"
    assert len(example.actions()) == 1, f"{example.name!r} has {len(example.actions())} action steps"` },
            { label: 'Brief: five steps or fewer', body: g`long = [f"{example.name} ({len(example.steps)})" for example in scenarios() if len(example.steps) > 5]
assert not long, f"these examples have more than five steps: {long}"` },
          ],
        },
      ],
    },
  );
})();
