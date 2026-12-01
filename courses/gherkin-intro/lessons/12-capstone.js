// Part 6 · BDD in the workflow: lesson 25, the capstone.
// A new rule, never shown before this lesson: a visitor who is a no-show at two sessions in a row
// cannot book the next one. The café enforces it (Cafe.remember_past_sessions and _check_history);
// the catalogue has no steps for it, by design, so the learner writes them.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 6 · BDD in the workflow';

  // The finished feature: what capstone-examples asks for, and the fixed feature of the binding challenges.
  const reference = g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions
      When Sam books a slot for a lamp
      Then the booking is refused because no-show at the last 2 sessions

    Example: One no-show is not enough
      Given Sam checked in 2 sessions ago
      And Sam was a no-show at the last session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: A visit in between breaks the run
      Given Sam was a no-show 3 sessions ago
      And Sam checked in 2 sessions ago
      And Sam was a no-show at the last session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Earlier visits do not cancel the run
      Given Lena checked in 3 sessions ago
      And Lena was a no-show at the last 2 sessions
      When Lena books a slot for a jacket
      Then the booking is refused because no-show at the last 2 sessions
`;

  // Section 3's first version of the binding, and the starter of capstone-steps.
  const firstSteps = g`"""Steps for the no-show rule: what happened at a visitor's past sessions. A first version."""

import parse
from behave import given, register_type


@parse.with_pattern(r"at the last session|at the last \d+ sessions")
def parse_sessions(text):
    """The past sessions a phrase names, counted back from the session being booked: 1 is the last."""
    if text == "at the last session":
        return [1]
    return list(range(1, int(text.split()[3]) + 1))


register_type(Sessions=parse_sessions)


@given("{visitor} was a no-show {sessions:Sessions}")
def step_impl(context, visitor, sessions):
    context.cafe.remember_past_sessions(visitor, ["no-show"] * len(sessions))
`;

  // The finished binding: the solution of capstone-steps, read-only in capstone-clock, and the
  // developer's draft that capstone-examples' tests bind the learner's examples with.
  const historySteps = g`"""Steps for the no-show rule: what happened at a visitor's past sessions.

Each visitor's sessions are kept in context.past_sessions as {position: outcome}, where position 1
is the last session. After every Given the café hears the whole history, oldest first.
"""

import parse
from behave import given, register_type


@parse.with_pattern(r"at the last session|at the last \d+ sessions|\d+ sessions ago")
def parse_sessions(text):
    """The past sessions a phrase names, counted back from the session being booked: 1 is the last."""
    words = text.split()
    if text == "at the last session":
        return [1]
    if text.startswith("at the last "):
        return list(range(1, int(words[3]) + 1))
    return [int(words[0])]


register_type(Sessions=parse_sessions)


def remember(context, visitor, sessions, outcome):
    if not hasattr(context, "past_sessions"):
        context.past_sessions = {}
    past = context.past_sessions.setdefault(visitor, {})
    for ago in sessions:
        past[ago] = outcome
    context.cafe.remember_past_sessions(visitor, [past[ago] for ago in sorted(past, reverse=True)])


@given("{visitor} was a no-show {sessions:Sessions}")
def step_impl(context, visitor, sessions):
    remember(context, visitor, sessions, "no-show")


@given("{visitor} checked in {sessions:Sessions}")
def step_impl(context, visitor, sessions):
    remember(context, visitor, sessions, "came")
`;

  // capstone-examples: the learner's examples are graded with the developer's binding, which each
  // test writes into the work directory first. The driver indents test bodies, so it is dedented.
  const bindHistory = g`import pathlib, textwrap
pathlib.Path("features/steps/history_steps.py").write_text(textwrap.dedent(r'''
` + historySteps + g`'''))
`;

  // Two faulty cafés the shared FAULTS table does not have, planted by replacing the café's check
  // for one run. fm.behave calls setup after its reset, so the next run gets the real café back.
  const oldestFirst = g`def oldest_first():
    import cafe.cafe
    def check(self, visitor):
        if self.history.get(visitor, [])[:2] == ["no-show", "no-show"]:
            raise cafe.cafe.Refused("no-show at the last 2 sessions")
    cafe.cafe.Cafe._check_history = check
result = behave(setup=oldest_first)
`;
  const wrongReason = g`def wrong_reason():
    import cafe.cafe
    def check(self, visitor):
        if self.history.get(visitor, [])[-2:] == ["no-show", "no-show"]:
            raise cafe.cafe.Refused("the booking limit is reached")
    cafe.cafe.Cafe._check_history = check
result = behave(setup=wrong_reason)
`;

  // must_catch counts errored scenarios, so an undefined or unfinished step would look like a catch.
  const passFirst = g`base = run()
assert base.ok, "first make every example pass against the real café: " + base.why()
`;

  const vocabulary = g`Given {visitor} was a no-show {when}
Given {visitor} checked in {when}
      where {when} is one of: at the last session
                              at the last {n} sessions
                              {n} sessions ago
When {visitor} books a slot for a {item}
Then the booking is accepted
Then the booking is refused because {reason}
Then {visitor} holds 1 booking
Then {visitor} holds no bookings`;

  const skeletonNotes = g`# The developer's notes from the meeting, in the developer's words:
#   Rule:  visitors who miss two sessions in a row can't book the next one
#   Card:  Sam missed the last two sessions -> can't book
#   Card:  Sam missed one session -> can book
#   Card:  Sam missed one, came, missed one -> can book
#   Card:  Lena came every week, then missed the last two -> can't book
#   Card:  Tom booked 10:30, not there at 10:40 -> slot released, given to a walk-in
#   ???    a Saturday with no booking between two misses: two in a row?
`;

  const todayFeature = g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: A no-show today is the second in a row
      Given Sam was a no-show at the last session
      And Sam has booked the 10:30 slot for a lamp
      And today's session is over
      When Sam books a slot for a kettle
      Then the booking is refused because no-show at the last 2 sessions

    Example: A first no-show today does not block
      Given Sam has booked the 10:30 slot for a lamp
      And today's session is over
      When Sam books a slot for a kettle
      Then the booking is accepted
`;

  const sessionStarter = g`"""Moving from today's session to the next one."""

from datetime import datetime, time

from behave import given

from cafe import SESSION_DATE, Cafe, Clock


class OpenQuestion(Exception):
    """Something the rule book does not decide yet."""


@given("today's session is over")
def step_impl(context):
    # 1. Move the café's clock to 13:00, so that the no-show rule settles every booking.
    # 2. Read each visitor's outcome today: "no-show", or "came" if they checked in.
    #    A visitor with a history and no booking today is Noor's open question: raise OpenQuestion.
    # 3. Move every past session one further back, and put today at position 1.
    # 4. Start a fresh café for the next session, and tell it each visitor's history, oldest first.
    pass
`;

  const sessionSolution = g`"""Moving from today's session to the next one."""

from datetime import datetime, time

from behave import given

from cafe import SESSION_DATE, Cafe, Clock


class OpenQuestion(Exception):
    """Something the rule book does not decide yet."""


@given("today's session is over")
def step_impl(context):
    today = context.cafe
    # 1. The session ends at 13:00. Asked after that, the café counts every booked visitor who
    #    did not check in as a no-show.
    today.clock.set(datetime.combine(SESSION_DATE, time(13, 0)))
    histories = getattr(context, "past_sessions", {})
    visitors = sorted(set(histories) | {booking.visitor for booking in today.bookings})
    # 4. The café's model holds one session, so a fresh café stands for the next one.
    context.cafe = Cafe(clock=Clock())
    for visitor in visitors:
        # 2. Today's outcome, as the café decided it.
        statuses = today.statuses(visitor)
        if "no-show" in statuses:
            outcome = "no-show"
        elif "checked in" in statuses:
            outcome = "came"
        else:
            raise OpenQuestion(f"{visitor} had no booking at today's session. Whether that breaks a run is Noor's open question, so no example can say yet.")
        # 3. Every past session moves one further back, and today becomes the last.
        past = {ago + 1: earlier for ago, earlier in histories.get(visitor, {}).items()}
        past[1] = outcome
        histories[visitor] = past
        context.cafe.remember_past_sessions(visitor, [past[ago] for ago in sorted(past, reverse=True)])
    context.past_sessions = histories
`;

  // capstone-second-driver: everything but the learner's history_drivers.py is read-only.
  const driverFixed = g`=== features/booking.feature (read-only) ===
` + reference + g`=== features/steps/booking_steps.py (read-only) ===
"""The steps this feature needs, through the driver. They never call the café itself."""

import parse
from behave import given, register_type, then, when

from cafe import Refused


@parse.with_pattern(r"at the last session|at the last \d+ sessions|\d+ sessions ago")
def parse_sessions(text):
    """The past sessions a phrase names, counted back from the session being booked: 1 is the last."""
    words = text.split()
    if text == "at the last session":
        return [1]
    if text.startswith("at the last "):
        return list(range(1, int(words[3]) + 1))
    return [int(words[0])]


register_type(Sessions=parse_sessions)


def remember(context, visitor, sessions, outcome):
    past = context.past_sessions.setdefault(visitor, {})
    for ago in sessions:
        past[ago] = outcome
    context.driver.remember_past_sessions(visitor, [past[ago] for ago in sorted(past, reverse=True)])


@given("{visitor} was a no-show {sessions:Sessions}")
def step_impl(context, visitor, sessions):
    remember(context, visitor, sessions, "no-show")


@given("{visitor} checked in {sessions:Sessions}")
def step_impl(context, visitor, sessions):
    remember(context, visitor, sessions, "came")


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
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
=== features/environment.py (read-only) ===
"""A fresh driver for each scenario: the in-process one, or the JSON one when CAFE_DRIVER=json."""

import os

from history_drivers import HistoryCafeDriver, HistoryJsonDriver

DRIVERS = {"python": HistoryCafeDriver, "json": HistoryJsonDriver}


def before_scenario(context, scenario):
    context.driver = DRIVERS[os.environ.get("CAFE_DRIVER", "python")]()
    context.past_sessions = {}
    context.refusal = None
=== history_api.py (read-only) ===
"""The café's JSON interface with one more request, for the no-show rule.

    {"action": "past-sessions", "visitor": "Sam", "outcomes": ["came", "no-show"]}
    -> {"ok": true}

The outcomes are the visitor's past sessions, oldest first, each "came" or "no-show". Anything
else gets {"ok": false, "error": ...}. Every other request goes to cafe.api unchanged.
"""

import json

from cafe import api


def handle(cafe, request):
    data = json.loads(request)
    if data.get("action") != "past-sessions":
        return api.handle(cafe, request)
    outcomes = data.get("outcomes")
    if not isinstance(outcomes, list) or any(outcome not in ("came", "no-show") for outcome in outcomes):
        return json.dumps({"ok": False, "error": 'outcomes must be a list of "came" and "no-show"'})
    cafe.remember_past_sessions(data["visitor"], outcomes)
    return json.dumps({"ok": True})
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'capstone',
      title: 'Capstone: from conversation to passing feature',
      category: part,
      minutes: 60,
      summary: 'The whole of BDD once, on a rule the course has not shown: a conversation about visitors who book and do not come, mapped, formulated, bound, reviewed, and taken back to the people who own it.',
      topics: ['Mapping a conversation', 'Formulating a new rule', 'A binding with a new type', 'Time across sessions', 'Reviewing your own file'],
      sections: [
        {
          title: 'Read the conversation and map it',
          body: [
            'Every lesson so far has handed you a rule. This one hands you a conversation. The café\'s volunteers have agreed something new, three people talk it through, and everything after that is yours: the map, the feature file, the step definitions, a binding through two drivers, the review, and the questions that go back. It is the whole of BDD once, on a rule you have not seen in this course.',
            'On the Monday after a session, Noor, Ade and the developer meet at the café. Noor brings a yellow card: **Stop repeat no-shows taking slots.** The turns are numbered so that the rest of the lesson can point at them. Read the conversation once straight through, then again with the colours of an example map in mind: blue for a rule, green for an example, red for a question nobody can answer.',
            { steps: [
              '**Noor:** Jo had three names on the door list on Saturday who never came. Two of them didn\'t come the time before either.',
              '**Ade:** And I sent a man with a toaster away, because on paper my bench was full.',
              '**Developer:** What do you want the booking system to do about it?',
              '**Noor:** The volunteers agreed it on Thursday. If a visitor is a no-show at two sessions in a row, they can\'t book the next one.',
              '**Developer:** So a visitor who has missed two sessions in a row is blocked. I\'ll write that down as missed sessions.',
              '**Noor:** Two no-shows, yes.',
              '**Ade:** Like Tom last month. He booked the 10:30, he still wasn\'t there at 10:40, so his slot was released and I gave it to a walk-in.',
              '**Developer:** What about a visitor who has missed only one?',
              '**Noor:** Then they can book. Anyone can have a bad week. One is a bad week; two is a habit.',
              '**Developer:** And if Sam is a no-show, then comes, then is a no-show again?',
              '**Noor:** That\'s not two in a row. Sam can book.',
              '**Ade:** What about Lena? She came every week from March, and then she wasn\'t there the last two Saturdays.',
              '**Noor:** Lena too. It\'s the last two that count, not how good she was before. I\'ll ring her myself.',
              '**Developer:** When the system refuses someone, what does it tell them?',
              '**Noor:** It has to say why. Otherwise they ring me to ask.',
              '**Ade:** What about a Saturday when Sam doesn\'t book at all? A no-show, then a Saturday with no booking, then another no-show. Is that two in a row?',
              '**Developer:** It\'s two bookings in a row.',
              '**Ade:** It isn\'t two sessions in a row.',
              '**Noor:** Hm. How soon could the form do this?',
              '**Developer:** If we agree the examples this week, the week after.',
            ] },
            'Now sort it, turn by turn. Most of the work of discovery is this sorting, and it is easier on paper than in the room.',
            { list: [
              '**The rule is turn 4.** It is the only sentence about every visitor and every session, and it comes from a decision the volunteers made, which is where a rule should come from. Turn 9, "one is a bad week; two is a habit", is the reason for the number. It is worth keeping, but no café can pass or fail against it.',
              '**The examples come from the questions in turns 8 to 13.** Each is context questioning from lesson 2: is there a situation in which the same event, a visitor booking, has a different outcome? One no-show, and Sam can book. A no-show, a visit, a no-show, and Sam can book. Lena\'s good record, and it does not help. With turn 4\'s own case, two no-shows in a row, that is four green cards.',
              '**Turn 7 is a good example of a different rule.** Tom was not there ten minutes after his slot started, so he was a no-show and his slot was released. That is the café\'s rule about the day itself, and it explains what a no-show is, which is why Ade reached for it. It says nothing about what happens at the next session, so it goes with that rule\'s examples.',
              '**Turns 14 and 15 are an outcome, not a new example.** When a booking is refused, the visitor is told why. That belongs in the `Then` of every example where a booking is refused.',
              '**Turns 16 to 19 are a question nobody answered, and nobody took.** Ade asks whether a Saturday with no booking breaks a run, the developer and Ade disagree, and Noor changes the subject.',
            ] },
            { widget: 'exampleMap', title: 'Stop repeat no-shows taking slots', story: 'Stop repeat no-shows taking slots',
              rules: [
                { text: 'A visitor who is a no-show at two sessions in a row cannot book the next one', step: 1, examples: [
                  { text: 'Two no-shows in a row: Sam is refused', step: 2 },
                  { text: 'One no-show: Sam can book', step: 2 },
                  { text: 'No-show, checked in, no-show: Sam can book', step: 3 },
                  { text: 'Lena checked in for months, then two no-shows: refused', step: 3 },
                ] },
                { text: 'A visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released', step: 4, examples: [
                  { text: 'Tom booked 10:30, not there at 10:40: a no-show, slot released', step: 4 },
                ] },
              ],
              questions: [
                { text: 'Does a session with no booking break a run? Noor to find out', step: 5 },
              ],
              stages: [
                'The yellow card goes down first: what Noor wants, in a line.',
                'Turn 4 gives the rule in the volunteers\' words. It gets the one blue card.',
                'The rule\'s own case, two no-shows in a row, and its other side from turn 9: one no-show, and Sam can book.',
                'Context questioning adds two more: a visit between two no-shows (turns 10 and 11), and Lena\'s good record, which does not help (turns 12 and 13).',
                'Ade\'s story about Tom illustrates the rule about the day itself, which the café already has. It goes under that rule, not this one.',
                'Turns 16 to 19 leave a question with nobody. On the map it gets a red card, and a name: Noor will find out.',
              ],
              caption: 'One rule with four examples, one example that belongs to another rule, and one question with an owner.' },
            { pitfall: 'A conversation that ends with "How soon could the form do this?" is how questions get lost. Nobody wrote it down and nobody owns it, so the first person to meet it again is the developer, alone, writing the code, who will answer it without telling anyone. Putting Noor\'s name on the red card is part of making the map.' },
          ],
        },
        {
          title: 'Formulate: names, the glossary\'s words, boundaries',
          body: [
            'Formulation turns the map into a file, and the map\'s shape becomes the file\'s shape: the blue card becomes a `Rule` and each green card an `Example` under it. The rule is about booking, so it joins the café\'s other booking rules in `Feature: Booking a repair`, named for the capability and not for the card.',
            'Start with the skeleton, before any steps. Here it is with the first two cards:',
            { run: g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking

    Example: One no-show is not enough
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking

    Example: One no-show is not enough

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
0 steps passed, 0 failed, 0 skipped
` },
            'behave reports both examples as passed. An example with no steps passes because nothing in it can fail, which is the plainest case of something the course has said since lesson 1: a pass means something only when the example could have failed.',
            '**Names.** Each name says what is different about its example, so that the list of names reads as the rule\'s boundaries. "Two no-shows in a row block the next booking" says why the example exists; "Sam is blocked" says only who is in it. The second card is the same rule with one no-show fewer: "One no-show is not enough".',
            '**The glossary\'s words.** Three choices here are about words, and each matters more than it looks:',
            { list: [
              '**No-show, not missed.** The developer wrote "missed" on the cards. The glossary\'s word is no-show: a booked visitor who did not check in on time. The difference is the red card. A visitor who never booked on a Saturday also "missed" that session; a no-show had a booking. Writing "missed" would quietly answer Ade\'s question, and two words for one idea would soon mean two step definitions.',
              '**Checked in, not came.** The glossary defines a no-show by what did not happen, checking in on time, so the other outcome already has its words. "Came" is vaguer: a walk-in comes too, without a booking.',
              '**Sessions, not Saturdays or weeks.** A session is one opening of the café, and the rule counts sessions.',
            ] },
            '**Time words.** These examples are about the past, so they need words for when. A date would tie the file to a calendar: "Sam was a no-show on 30 May" is only right while 30 May is the session before last. Lesson 21\'s rule applies: relative expressions and a fixed now. Here the fixed now is the session being booked, and every phrase counts back from it.',
            { table: { head: ['The phrase', 'The past sessions it names'], rows: [
              ['at the last session', 'the one just before the session being booked'],
              ['at the last 2 sessions', 'the two just before it'],
              ['3 sessions ago', 'one session, three back'],
            ] } },
            '**Boundaries.** Each example earns its place by ruling out one misreading of the rule. Lesson 20 called the faulty cafés mutation testing; here they are a checklist for the examples you still have to write:',
            { table: { head: ['A café where', 'is caught by an example in which'], rows: [
              ['one no-show blocks the next booking', 'a visitor with one no-show books, and is accepted'],
              ['it takes three no-shows in a row', 'a visitor with exactly two in a row is refused'],
              ['any two no-shows block, in a row or not', 'a visit between two no-shows lets the visitor book'],
              ['the café looks at a visitor\'s oldest sessions, not the last ones', 'a visitor checked in, then was a no-show twice, and is refused'],
              ['the refusal gives the wrong reason', 'the `Then` names the reason, `no-show at the last 2 sessions`'],
            ] } },
            'Here is the first card formulated, run against the café and its step catalogue:',
            { run: g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions
      When Sam books a slot for a lamp
      Then the booking is refused because no-show at the last 2 sessions
`, name: 'features/booking.feature', exits: 1 },
            'The `When` and the `Then` are the catalogue\'s. The history step is new, so it is undefined, and behave prints a snippet for it. That is where formulation stops and binding starts.',
            'The `Then` uses the café\'s own reason, because Noor asked in turn 15 that visitors are told why. Read it aloud and it is not quite a sentence: "refused because no-show at the last 2 sessions". That is a finding to take back to Noor, in the last section, not something to smooth over in the binding.',
          ],
        },
        {
          title: 'Bind: new steps and one new type',
          body: [
            'behave\'s snippet binds exactly one text: `Sam was a no-show at the last 2 sessions`. Followed blindly, that would mean a definition for every visitor, every count and every time phrase. The vocabulary from the last section needs two definitions, one for each outcome, and one type for the time words:',
            { text: 'Given {visitor} was a no-show {sessions}\nGiven {visitor} checked in {sessions}' },
            'The type turns the time words into the past sessions they name, as positions counted back from the session being booked, so the step functions receive numbers and never read English themselves. That is lesson 16\'s rule, strings in and domain values out, applied once at the boundary.',
            { table: { head: ['The text', 'The value the step receives'], rows: [
              ['at the last session', '`[1]`'],
              ['at the last 2 sessions', '`[1, 2]`'],
              ['3 sessions ago', '`[3]`'],
            ] } },
            'Here is a first version, with the type and one definition, enough for the first example:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions
      When Sam books a slot for a lamp
      Then the booking is refused because no-show at the last 2 sessions
=== features/steps/history_steps.py ===
` + firstSteps, expect: `Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions ... passed
      When Sam books a slot for a lamp ... passed
      Then the booking is refused because no-show at the last 2 sessions ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
3 steps passed, 0 failed, 0 skipped
` },
            '`parse.with_pattern` gives the type a regular expression, so the `{sessions:Sessions}` field matches only time words. A step that says "at the last fortnight" does not match, and stays undefined, which is the right failure: the vocabulary has no such phrase. `register_type` gives the type its name. The café learns the history through `remember_past_sessions`, which takes the outcomes of a visitor\'s past sessions, oldest first, in the café\'s own words, `"came"` and `"no-show"`.',
            'This version cannot do three things that the other examples need:',
            { list: [
              '"checked in" has no definition.',
              '"3 sessions ago" does not match the type.',
              'The `Given` steps of one example do not add up to one history. Lena "checked in 3 sessions ago" and "was a no-show at the last 2 sessions": that is one visitor with three past sessions, and the café needs them as one list.',
            ] },
            { pitfall: '`remember_past_sessions` sets a visitor\'s history; it does not add to it. A step that calls it with only its own outcomes throws away whatever the step before it said, and the example still passes whenever the last `Given` happens to be the one that matters. Only a faulty café shows the difference.' },
            'The fix is state between steps, from lesson 17: keep each visitor\'s sessions on `context`, keyed by position, and after every `Given` give the café the whole list, oldest first. That is the `capstone-steps` challenge.',
            { compare: 'In a pytest test you would write `cafe.remember_past_sessions("Lena", ["came", "no-show", "no-show"])` and be done. The list is exact, and Noor cannot check it without knowing that the oldest session comes first. The steps say the same facts in her words, and the binding owns the translation, in one place.' },
          ],
        },
        {
          title: 'Control time: sessions in a row',
          body: [
            'The rule is about time, but not clock time. The café\'s clock, which lesson 21 put under the test\'s control, spans one session: it opens and closes booking and turns a late visitor into a no-show. Earlier sessions are not on the clock at all. The café keeps them as a list, one outcome per session, oldest first, and the rule reads the end of the list.',
            'So for this rule, time is the order of the sessions, and the binding owns it. Three habits from lesson 21 carry straight over:',
            { list: [
              '**A fixed now.** Every time phrase counts back from the session being booked. Nothing reads today\'s date.',
              '**No dates in the feature.** "3 sessions ago" is as true next year as today.',
              '**The order comes from the time words, never from the order of the lines.** A `Given` states a fact. "Lena was a no-show at the last 2 sessions" and "Lena checked in 3 sessions ago" describe the same history whichever comes first, so the binding places each outcome at its position and sorts. A binding that appends in line order works until someone writes the facts the way people tell them, most recent first.',
            ] },
            '**Today becomes the past.** Some examples need the session happening now to become one of the past ones: a visitor whose second no-show is today, for instance. The café already decides today\'s outcome. By the end of the session, every booked visitor has either checked in or become a no-show, by the rule about the day itself. Here it is with the catalogue\'s steps:',
            { run: g`Feature: Booking a repair

  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released

    Example: By the end of the session, every booking is settled
      Given Sam has booked the 10:30 slot for a lamp
      When the clock reaches 13:00
      Then Sam is a no-show
      And the 10:30 slot at the electrical bench is free
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released

    Example: By the end of the session, every booking is settled
      Given Sam has booked the 10:30 slot for a lamp ... passed
      When the clock reaches 13:00 ... passed
      Then Sam is a no-show ... passed
      And the 10:30 slot at the electrical bench is free ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'A step that ends the session, `Given today\'s session is over`, has four jobs:',
            { steps: [
              'Move the café\'s clock to 13:00, when the session ends, so that the café settles every booking.',
              'Read each visitor\'s outcome: a no-show, or checked in.',
              'Move every past session one further back and put today at position 1. What was the last session is now 2 sessions ago.',
              'Start a fresh café for the next session, and tell it each visitor\'s history.',
            ] },
            'The fourth job is a modelling decision in the binding, and it is worth saying so plainly. The café\'s model holds one session and what happened at the ones before it; it has no idea of a next session. A fresh café, told the history, stands for one. The rule never sees the difference, because the rule only reads the history.',
            '**The open question reaches the binding.** What should the second job do for a visitor who has a history but no booking today? Leave their history alone, and today did not count as a session for them. Add something to it, and it did. Either is an answer to Ade\'s red card. So the binding refuses, with a message that names the question, and no example can pass by accident while Noor finds out:',
            { code: g`class OpenQuestion(Exception):
    """Something the rule book does not decide yet."""

...
raise OpenQuestion(f"{visitor} had no booking at today's session. Whether that breaks a run is Noor's open question, so no example can say yet.")`, name: 'features/steps/session_steps.py' },
            'behave reports a step that raises anything other than a failed assertion as an error, not a failure, which is right: the example was not checked, because the rule cannot yet say what it should check.',
            { tip: 'Nothing here waits. The clock is moved and the list is rebuilt; a sleep would only make the run slower and the result no more true. The `capstone-clock` challenge bans the word.' },
          ],
        },
        {
          title: 'Review your own file against lesson 14\'s checklist',
          body: [
            'Lesson 14 reviews a feature in a fixed order: are the rules right, are the examples well chosen, then the wording, then the mechanics. The order matters because a later check is wasted on a file that fails an earlier one. There is no point polishing the wording of an example that belongs to another rule.',
            { table: { head: ['Order', 'Ask', 'For the no-show rule'], rows: [
              ['Rules', 'Does every rule trace to something the business agreed, and say all of it?', 'One rule, from turn 4, in the volunteers\' words, with "in a row" and "the next one" kept'],
              ['Examples', 'Does each example rule out a misreading? Is any about another rule, or a guess at an open question?', 'Four examples, each catching one faulty café. Tom\'s went to the rule about the day itself; the red card has no example'],
              ['Wording', 'The glossary\'s words, named people, third person, present tense, no "should"', 'no-show and checked in, never missed; Sam and Lena from the conversation'],
              ['Mechanics', 'Every example under a rule, one `When`, three to five steps, both parsers accept it', 'The part a linter can check for you'],
            ] } },
            'Here is the developer\'s first draft, written straight after the meeting. Review it in that order before reading on.',
            { code: g`Feature: No-shows

  Rule: Visitors who miss two sessions are blocked

    Scenario: Sam missed twice
      Given Sam has missed 2 sessions in a row
      When Sam opens the booking page
      And Sam books a slot for a lamp
      Then Sam should see "You have missed too many sessions"

    Scenario: Tom is late
      Given Tom has booked the 10:30 slot for a lamp
      When the clock reaches 10:40
      Then Tom is a no-show

    Scenario: A Saturday off still counts
      Given Sam missed a session
      And Sam did not book the next Saturday
      And Sam missed the session after that
      When Sam books a slot for a lamp
      Then the booking is refused`, lang: 'gherkin', name: 'Smell: the developer\'s first draft' },
            { list: [
              '**Rules.** "Visitors who miss two sessions are blocked" drops "in a row" and "the next one", the two parts the conversation was about. A rule that says less than was agreed passes against cafés the volunteers would reject. The feature is named for the problem, not the capability.',
              '**Examples.** "Tom is late" illustrates the rule about the day itself. "A Saturday off still counts" writes down the developer\'s answer to the red card as if it had been agreed. Nothing has a visit between two no-shows, or a good record before them, and "the booking is refused" without a reason would pass against a café that refuses for the wrong one.',
              '**Wording.** "miss" and "missed" all through it, "should", and a message quoted from a page.',
              '**Mechanics.** "Sam missed twice" has two actions. Opening a page is not the event the example is about.',
            ] },
            'Only the last two of those can a machine find. Here is a linter over the syntax tree, of the kind lesson 14 builds, run on the draft:',
            { run: g`=== main.py ===
"""A linter for what a machine can check: a rule, one action, three to five steps, no banned words."""

import re

from gherkin.parser import Parser

BANNED = ["missed", "should", "page", "click"]


def examples(feature):
    """Every example with the name of its rule, or None."""
    for child in feature["children"]:
        if "scenario" in child:
            yield None, child["scenario"]
        for inner in child.get("rule", {}).get("children", []):
            if "scenario" in inner:
                yield child["rule"]["name"], inner["scenario"]


def actions(steps):
    """The action steps, counting an And or But after a When."""
    count, kind = 0, None
    for step in steps:
        if step["keywordType"] not in ("Conjunction", "Unknown"):
            kind = step["keywordType"]
        count += kind == "Action"
    return count


with open("features/draft.feature", encoding="utf-8") as source:
    document = Parser().parse(source.read())

for rule, example in examples(document["feature"]):
    steps = example["steps"]
    words = " ".join([example["name"]] + [step["text"] for step in steps]).lower()
    problems = []
    if rule is None:
        problems.append("no rule")
    if actions(steps) != 1:
        problems.append(f"{actions(steps)} actions")
    if not 3 <= len(steps) <= 5:
        problems.append(f"{len(steps)} steps")
    problems += [f'"{word}"' for word in BANNED if re.search(rf"\b{word}\b", words)]
    print(f"{example['name']}: {', '.join(problems) or 'nothing found'}")
=== features/draft.feature ===
Feature: No-shows

  Rule: Visitors who miss two sessions are blocked

    Scenario: Sam missed twice
      Given Sam has missed 2 sessions in a row
      When Sam opens the booking page
      And Sam books a slot for a lamp
      Then Sam should see "You have missed too many sessions"

    Scenario: Tom is late
      Given Tom has booked the 10:30 slot for a lamp
      When the clock reaches 10:40
      Then Tom is a no-show

    Scenario: A Saturday off still counts
      Given Sam missed a session
      And Sam did not book the next Saturday
      And Sam missed the session after that
      When Sam books a slot for a lamp
      Then the booking is refused
`, command: 'python', project: false, expect: `Sam missed twice: 2 actions, "missed", "should", "page"
Tom is late: nothing found
A Saturday off still counts: "missed"
` },
            'It finds the two actions and the banned words. It cannot see that the rule lost its most important words, that Tom\'s example belongs to another rule, or that the third example guesses at an open question. Those are the findings that matter most, and only someone who reads the map can make them.',
            { code: g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions
      When Sam books a slot for a lamp
      Then the booking is refused because no-show at the last 2 sessions`, lang: 'gherkin', name: 'The repair: the rule as agreed, and its first example' },
            'Tom\'s example goes to the rule about the day itself, and the third waits for Noor\'s answer. The other three examples are yours to write in the challenges.',
            { pitfall: 'Reviewing your own file is the weakest review there is, because you read what you meant. Two things help. Review against the map, card by card, not against your memory of the conversation. And let the faulty cafés review the examples: they do not know what you meant, only what the file says.' },
          ],
        },
        {
          title: 'What you would take back to Noor',
          body: [
            'A feature file is the current state of an agreement, not the end of one. Formulating and binding this rule turned up things that only Noor can decide. They go back to her as questions with examples attached, which is the quickest way to get a clear answer from someone who does not read code.',
            { list: [
              '**The red card, which matters more than it looked.** Does a session with no booking break a run? Follow the rule through and the answer decides how long a block lasts. A blocked visitor cannot book the next session, so they have no booking there. If that session does not break the run, their last two bookings are still no-shows and they stay blocked for good. If it does, the block lasts one session, which is what "the next one" suggests. Show her both readings as examples and let her choose.',
              '**When Sam can book again.** The same question from the other side, and the one to ask next. Once the red card is answered, it becomes an example of its own.',
              '**A booking already made.** Booking opens 14 days before a session. If the café opens on two Saturdays running, Sam can already hold a booking for the next session when the second no-show happens. Is that booking cancelled? Does its slot go to the waiting list?',
              '**What Sam is told.** The café refuses with `no-show at the last 2 sessions`. It says why, as Noor asked, and it does not say what Sam can do next. Show her the words, because she will be the one taking the phone calls.',
              '**Tom\'s example.** It belongs with the rule about the day itself. Compare it with that rule\'s examples, and add it only if it shows something they do not.',
            ] },
            'Each answer comes back as a rule, an example or both, and the loop starts again: discovery, formulation, automation, then discovery again with a little more known. That loop, not the tool, is BDD.',
            'It is also the course in small. You started with a sentence four people read four ways, and examples that settled it. Since then you have learned the language exactly, written it so that it says what and not how, bound it through a thin layer of Python and a driver, controlled its time, and kept it running. This lesson asked for all of it at once, starting from people talking.',
            { link: 'https://cucumber.io/blog/bdd/example-mapping-introduction/', label: 'Matt Wynne, "Introducing Example Mapping" (2015)' },
            { link: 'https://lizkeogh.com/2011/09/22/conversational-patterns-in-bdd/', label: 'Liz Keogh, "Conversational patterns in BDD" (2011)' },
          ],
        },
      ],
      takeaways: [
        'A conversation gives you rules, examples, examples of other rules, and questions. Sorting them is the first piece of work, before any Gherkin.',
        'A question nobody owns is not finished. Give it a red card and a name, and keep it out of the examples and out of the code.',
        'Use the glossary\'s words. A synonym such as "missed" can quietly answer an open question.',
        'Each example should rule out one misreading of the rule, and a faulty café for each misreading proves it does.',
        'Time in a feature counts back from a fixed now, and its order comes from the time words, never from the order of the lines.',
        'When a binding meets an open question, it refuses with a message. Guessing is answering the red card in code.',
      ],
      quiz: [
        {
          q: 'Which statement in the conversation is the rule?',
          options: [
            { t: 'Turn 4: if a visitor is a no-show at two sessions in a row, they can\'t book the next one.', ok: true, why: 'It covers every visitor and every session, and it is what the volunteers decided. Everything else in the conversation illustrates it, questions it, or belongs somewhere else.' },
            { t: 'Turn 5: a visitor who has missed two sessions in a row is blocked.', why: 'It is the developer\'s restatement, and not a faithful one: "missed" also covers a session the visitor never booked, which the rule does not say, and "blocked" loses "the next one".' },
            { t: 'Turn 9: one is a bad week; two is a habit.', why: 'That is the reason for the number two. It is worth keeping, but no café can pass or fail against it.' },
            { t: 'Turn 7: Tom booked the 10:30 and still was not there at 10:40.', why: 'One visitor, one slot, one time: that is an example, and of a different rule.' },
          ],
        },
        {
          q: 'Which example from the conversation belongs to another rule?',
          options: [
            { t: 'Tom booked the 10:30, was not there at 10:40, and his slot went to a walk-in.', ok: true, why: 'It is about what makes a visitor a no-show on the day: ten minutes after the slot starts, and the slot is released. It says nothing about the next session.' },
            { t: 'Lena checked in every week, then was a no-show at the last two sessions.', why: 'It belongs here. It settles that only the last two sessions count, which a café that looks at a visitor\'s oldest sessions would get wrong.' },
            { t: 'Sam was a no-show, then checked in, then was a no-show.', why: 'It belongs here. It settles what "in a row" means: a café where any two no-shows block would refuse Sam.' },
            { t: 'Sam was a no-show at one session.', why: 'It belongs here. It is the other side of the boundary: a café where one no-show blocks would refuse Sam.' },
          ],
        },
        {
          q: 'Which question did the conversation leave open, and where should it be recorded?',
          options: [
            { t: 'Whether a session with no booking breaks a run: on a red card with Noor named to answer it, and in no example until she does', ok: true, why: 'Nobody answered it and nobody took it. The red card keeps it visible, the name gives it an owner, and keeping it out of the examples stops a guess from looking agreed.' },
            { t: 'Whether a session with no booking breaks a run: as an example that follows the developer\'s view, tagged `@wip`', why: 'A tag does not stop an example reading as agreed, and this was not agreed: Ade disagreed and Noor did not decide. A scenario records an agreement.' },
            { t: 'Whether a session with no booking breaks a run: in a comment in the step definitions, where the developer decides it', why: 'Then a business decision is made by the person writing the code, where Noor will never see it. Lesson 2 warned about exactly this: a red card answered quietly, in the code.' },
            { t: 'Whether one no-show is enough to block: on a red card', why: 'That one was answered in turn 9: one no-show is a bad week, and the visitor can book. It becomes an example.' },
          ],
        },
        {
          q: 'The developer wrote "missed" on the cards, and Noor said "no-show". Which word should the feature use?',
          options: [
            { t: '"no-show", the glossary\'s word', ok: true, why: 'It means a booked visitor who did not check in on time. That leaves out a session the visitor never booked, which is exactly what the red card is about.' },
            { t: '"missed", because it is the word on the cards', why: 'Who held the pen does not decide the vocabulary. "Missed" also covers a session with no booking, so the word would quietly answer the open question.' },
            { t: 'Both, with a step definition for each', why: 'Two words for one idea means two definitions to keep in step, and readers left wondering whether they mean different things.' },
            { t: '"absent", a neutral word nobody has used yet', why: 'A third word helps nobody. The glossary already has the word, and the team already says it.' },
          ],
        },
        {
          q: 'The map has one rule, four examples and one red card. Which question would you ask Noor next?',
          options: [
            { t: 'After the session Sam cannot book, can Sam book the one after?', ok: true, why: 'The rule says "the next one", and nobody said what happens after that. It is context questioning on the rule\'s boundary in time, and its answer is tied to the red card.' },
            { t: 'Is one no-show enough to block a visitor?', why: 'Turn 9 answered it: one is a bad week. Asking again spends the time of the person who already answered.' },
            { t: 'Which button does Sam press to book?', why: 'That is a question about the interface. Its answer changes no example of the rule.' },
            { t: 'Should the block be stored in a new database table?', why: 'That is an implementation question for the developer. Noor cannot answer it, and the rule does not depend on it.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'capstone-skeleton',
          title: 'From the map to a skeleton',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'Formulate the map from section 1 as a skeleton: the rule, and one `Example:` for each green card about this rule, with no steps yet. The developer\'s notes from the meeting are in the starter as comments. They are in the developer\'s words, and one of them belongs to another rule.',
            'Name the rule as the volunteers agreed it, in the glossary\'s words, and name each example for what is different about it. Keep the red card out of the file: it is not an example yet.',
          ],
          starter: skeletonNotes + g`Feature: Booking a repair
`,
          solution: skeletonNotes + g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking

    Example: One no-show is not enough

    Example: A visit in between breaks the run

    Example: Earlier visits do not cancel the run
`,
          hints: [
            'Sort the notes first. Which line is the rule, which cards illustrate it, which card is about what happens on the day itself, and which line is a question?',
            'Four cards are about this rule. Tom\'s card is about the ten-minute rule on the day, and the `???` line is the red card.',
            'Write `  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one` and four `Example:` lines under it, such as "Two no-shows in a row block the next booking", "One no-show is not enough", "A visit in between breaks the run" and "Earlier visits do not cancel the run".',
          ],
          tests: [
            { label: 'Both parsers accept the file', body: g`must_parse()` },
            { label: 'One rule, as the volunteers agreed it', body: g`names = list(rules())
assert len(names) == 1, f"write one Rule for this story's green cards; the file has {len(names)}"
name = names[0].lower()
assert "miss" not in name, "the rule says \"miss\": use the glossary's word, no-show, which means a booked visitor who did not check in on time"
assert "no-show" in name and "in a row" in name and ("two" in name or "2" in name), f"the rule is \"{names[0]}\". Name it as Noor stated it: A visitor who is a no-show at two sessions in a row cannot book the next one"` },
            { label: 'Four examples, all under the rule', body: g`found = scenarios()
outside = [s.name for s in found if s.rule is None]
assert not outside, f"put every example under the rule: {outside}"
assert len(found) <= 4, f"there are {len(found)} examples. Four cards are about this rule; one is about another rule, and the question is not an example"
assert len(found) == 4, f"there are {len(found)} examples; four green cards are about this rule"` },
            { label: 'Nothing from another rule, and no guess at the open question', body: g`other = banned(["tom", "walk-in", "10:30", "10:40", "released"])
assert not other, f"Tom's card illustrates the rule about the day itself: a no-show ten minutes after the slot starts, and the slot released. Leave it out of this rule. The file says {other}"
guess = banned(["saturday", "no booking", "without a booking", "did not book", "doesn't book"])
assert not guess, f"Whether a Saturday with no booking breaks a run is the red card. Nobody has answered it, so it has no example yet. The file says {guess}"` },
            { label: 'Names in the glossary\'s words, each saying what is different', body: g`names = [s.name for s in scenarios()]
used = banned(["miss", "missed", "misses"])
assert not used, f"the names say {used}: use the glossary's word, no-show"
assert len(set(names)) == len(names), "two examples have the same name; name each for what is different about it"
short = [n for n in names if len(n.split()) < 3]
assert not short, f"name each example for what is different about it, in a few words: {short}"` },
          ],
        },
        {
          id: 'capstone-examples',
          title: 'Examples that pin the rule down',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'Give every example its steps. The first is done, as section 2 formulated it. Together the examples must catch five faulty cafés: one where a single no-show blocks, one that needs three no-shows in a row, one where any two no-shows block, one that looks at a visitor\'s oldest sessions instead of the last ones, and one that refuses for the wrong reason.',
            'Use these steps. The first two are new and nobody has bound them yet, so the console reports them as undefined, with snippets: that is the next challenge. The tests bind them with the developer\'s draft and run your examples against the café and the five faulty ones.',
            { text: vocabulary },
            'Keep to the house style: every example under the rule, one `When`, three to five steps, the glossary\'s words.',
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor who is a no-show at two sessions in a row cannot book the next one

    Example: Two no-shows in a row block the next booking
      Given Sam was a no-show at the last 2 sessions
      When Sam books a slot for a lamp
      Then the booking is refused because no-show at the last 2 sessions

    Example: One no-show is not enough

    Example: A visit in between breaks the run

    Example: Earlier visits do not cancel the run
`,
          solution: reference,
          hints: [
            'Read section 2\'s table of boundaries: each row is a faulty café and the kind of example that catches it.',
            'Order the history from oldest to newest as you write it, using "3 sessions ago", "2 sessions ago" and "at the last session". An example that is accepted needs `Then the booking is accepted`; one that is refused names the reason.',
            'For example: "Given Sam was a no-show 3 sessions ago / And Sam checked in 2 sessions ago / And Sam was a no-show at the last session / When Sam books a slot for a lamp / Then the booking is accepted", and for Lena: "Given Lena checked in 3 sessions ago / And Lena was a no-show at the last 2 sessions", then refused because `no-show at the last 2 sessions`.',
          ],
          tests: [
            { label: 'Every example has steps and passes against the café', body: bindHistory + g`empty = [s.name for s in scenarios() if not s.steps]
assert not empty, f"these examples have no steps yet, and an example with no steps passes without checking anything: {empty}"
must_run()` },
            { label: 'It catches a café where one no-show blocks', body: bindHistory + passFirst + g`must_catch("strikes-1")` },
            { label: 'It catches a café that needs three no-shows in a row', body: bindHistory + passFirst + g`must_catch("strikes-3")` },
            { label: 'It catches a café where any two no-shows block', body: bindHistory + passFirst + g`must_catch("strikes-any")` },
            { label: 'It catches a café that looks at the oldest sessions', body: bindHistory + passFirst + oldestFirst + g`assert result.failed or result.errored, "Every example still passes against a café that looks at a visitor's first two sessions instead of the last two. Add an example where a visitor checked in before two no-shows: the earlier visit must not help."` },
            { label: 'It catches a café that refuses for the wrong reason', body: bindHistory + passFirst + wrongReason + g`assert result.failed or result.errored, "Every example still passes against a café that refuses with the wrong reason (\"the booking limit is reached\"). Noor asked that visitors are told why: name the reason in the Then of a refused booking."` },
            { label: 'Every example under the rule, one When, three to five steps', body: g`found = scenarios()
assert len(rules()) == 1, f"keep one rule; the file has {list(rules())}"
outside = [s.name for s in found if s.rule is None]
assert not outside, f"put every example under the rule: {outside}"
assert len(found) >= 4, f"there are {len(found)} examples; the map has four green cards for this rule"
for example in found:
    assert len(example.actions()) == 1, f"\"{example.name}\" has {len(example.actions())} When steps; an example is about one event"
    assert 3 <= len(example.steps) <= 5, f"\"{example.name}\" has {len(example.steps)} steps; keep each example to three to five"` },
            { label: 'The glossary\'s words', body: g`used = banned(["missed", "misses", "miss", "should", "user", "customer", "page", "click"])
assert not used, f"use the glossary's words: the file says {used}"` },
          ],
        },
        {
          id: 'capstone-steps',
          title: 'Bind the history',
          level: 'core',
          prompt: [
            'The feature is agreed and read-only. Bind its history steps in `history_steps.py`. The starter is the first version from section 3, which binds "was a no-show" with two of the three time phrases. Three things are missing:',
            { list: [
              'a definition for `{visitor} checked in {sessions}`;',
              'the third time phrase, `{n} sessions ago`, in the `Sessions` type;',
              'one history per visitor. Keep each visitor\'s sessions on `context` by position, and after every `Given` give the café the whole list, oldest first, with `context.cafe.remember_past_sessions(visitor, outcomes)`. The café\'s outcomes are `"came"` and `"no-show"`.',
            ] },
            'Use the one type for the time words in both definitions. The `When` and `Then` steps are the catalogue\'s.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
` + reference + g`=== features/steps/history_steps.py ===
` + firstSteps,
          solution: g`=== features/booking.feature (read-only) ===
` + reference + g`=== features/steps/history_steps.py ===
` + historySteps,
          hints: [
            'Extend the type\'s pattern with `|\\d+ sessions ago`, and return `[int(text.split()[0])]` for it.',
            'Write a helper, `remember(context, visitor, sessions, outcome)`, that both definitions call. It keeps `context.past_sessions`, a dictionary from visitor to a dictionary from position to outcome; create it when it is missing.',
            'In the helper, set `past[ago] = outcome` for each position, then call `context.cafe.remember_past_sessions(visitor, [past[ago] for ago in sorted(past, reverse=True)])`: the largest position is the oldest session.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'The Givens tell the café what happened', body: passFirst + g`must_catch("strikes-3", message="Every example still passes against a café that needs three no-shows in a row. Check that \"was a no-show at the last 2 sessions\" gives the café two no-shows.")
must_catch("strikes-1", message="Every example still passes against a café where one no-show blocks. Check that \"checked in\" reaches the café as \"came\".")` },
            { label: 'A visit in between keeps its place', body: passFirst + g`must_catch("strikes-any", message="Every example still passes against a café where any two no-shows block. In \"A visit in between breaks the run\", the café must hear no-show, came, no-show, in that order.")` },
            { label: 'Earlier visits do not hide the last two', body: passFirst + oldestFirst + g`assert result.failed or result.errored, "Every example still passes against a café that reads a visitor's oldest two sessions. In \"Earlier visits do not cancel the run\", Lena's history must reach the café as came, no-show, no-show: both Givens, one list, oldest first."` },
            { label: 'One registered type reads the time words', body: g`import re
source = read("features/steps/history_steps.py")
types = re.findall(r"register_type\(\s*(\w+)\s*=", source)
assert types, "register a type for the time words with register_type"
patterns = re.findall(r"@given\(\s*u?[\"'](.+?)[\"']\s*\)", source)
history = [p for p in patterns if "no-show" in p or "checked in" in p]
assert len(history) == 2, f"bind the two history steps with one definition each; the file has {history}"
for pattern in history:
    assert any(f":{name}}}" in pattern for name in types), f"read the time words with your registered type in \"{pattern}\""` },
            { label: 'The order comes from the time words, not the lines', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("""Feature: Two more examples

  Scenario: Told the other way round
    Given Tom checked in at the last session
    And Tom was a no-show 2 sessions ago
    And Tom was a no-show 3 sessions ago
    When Tom books a slot for a kettle
    Then the booking is accepted

  Scenario: A longer run
    Given Lena was a no-show at the last 3 sessions
    When Lena books a slot for a jacket
    Then the booking is refused because no-show at the last 2 sessions
""")
result = run("features/probe.feature")
assert result.ok, "Two examples the feature does not have went wrong: " + result.why() + ". Place each outcome at the session its time words name, whatever the order of the lines, and give the café the list oldest first."` },
          ],
        },
        {
          id: 'capstone-clock',
          title: 'Today becomes the last session',
          level: 'core',
          forbid: ['sleep'],
          prompt: [
            'These examples need today\'s session to become one of the past ones. Write the step `today\'s session is over` in `session_steps.py`, doing the four jobs from section 4.',
            'The history steps are bound in the read-only `history_steps.py`. It keeps each visitor\'s sessions in `context.past_sessions`: a dictionary from visitor to a dictionary from position to outcome, where position 1 is the last session and the outcomes are `"came"` and `"no-show"`. The booking steps are the catalogue\'s.',
            { list: [
              'The session ends at 13:00 on `SESSION_DATE`. Set the café\'s clock to it; after that, `context.cafe.statuses(visitor)` gives the status of each of the visitor\'s bookings, and each is `"checked in"`, `"no-show"` or `"cancelled"`.',
              'A visitor with a history but no booking today is Noor\'s open question. Raise `OpenQuestion` with a message that says so.',
              'Every past session moves one further back, and today becomes position 1.',
              'Replace `context.cafe` with a fresh `Cafe(clock=Clock())` for the next session, tell it each visitor\'s history oldest first, and keep `context.past_sessions` up to date.',
            ] },
          ],
          starter: g`=== features/booking.feature (read-only) ===
` + todayFeature + g`=== features/steps/session_steps.py ===
` + sessionStarter + g`=== features/steps/history_steps.py (read-only) ===
` + historySteps,
          solution: g`=== features/booking.feature (read-only) ===
` + todayFeature + g`=== features/steps/session_steps.py ===
` + sessionSolution + g`=== features/steps/history_steps.py (read-only) ===
` + historySteps,
          hints: [
            'Keep a reference to today\'s café before you replace it: `today = context.cafe`. Collect the visitors from `context.past_sessions` and from `today.bookings`.',
            'For each visitor: `"no-show"` if it is in `today.statuses(visitor)`, `"came"` if `"checked in"` is, otherwise raise `OpenQuestion`. Then `past = {ago + 1: outcome for ago, outcome in old.items()}` and `past[1] = today_outcome`.',
            'After `context.cafe = Cafe(clock=Clock())`, call `context.cafe.remember_past_sessions(visitor, [past[ago] for ago in sorted(past, reverse=True)])` for each visitor, and store the new dictionaries back in `context.past_sessions`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'Today\'s outcome comes from the café\'s clock', body: g`import pathlib
pathlib.Path("features/probe_checked_in.feature").write_text("""Feature: Probe

  Scenario: Sam checked in today
    Given Sam was a no-show at the last session
    And Sam has booked the 10:30 slot for a lamp
    And Sam has checked in
    And today's session is over
    When Sam books a slot for a kettle
    Then the booking is accepted
    And Sam holds 1 booking
""")
result = run("features/probe_checked_in.feature")
assert result.ok, "Sam checked in today, so today breaks the run, and at the next session Sam books one slot: " + result.why() + ". Take today's outcome from the café's statuses once the clock reads 13:00, and book at a fresh café."` },
            { label: 'Every earlier session moves one further back', body: g`import pathlib
pathlib.Path("features/probe_older.feature").write_text("""Feature: Probe

  Scenario: The last session becomes two sessions ago
    Given Sam checked in 2 sessions ago
    And Sam was a no-show at the last session
    And Sam has booked the 10:30 slot for a lamp
    And today's session is over
    When Sam books a slot for a kettle
    Then the booking is refused because no-show at the last 2 sessions
""")
result = run("features/probe_older.feature")
assert result.ok, "Sam checked in, was a no-show, then was a no-show again today: two in a row, so Sam cannot book. " + result.why() + ". Add one to every position before putting today at position 1."` },
            { label: 'The next session starts with no bookings', body: g`import pathlib
pathlib.Path("features/probe_fresh.feature").write_text("""Feature: Probe

  Scenario: Today's bookings stay in today's session
    Given Sam has booked a slot for a lamp
    And Sam has booked a slot for a radio
    And Sam has checked in
    And today's session is over
    When Sam books a slot for a kettle
    Then the booking is accepted
""")
result = run("features/probe_fresh.feature")
assert result.ok, "Sam's two bookings today still count at the next session: " + result.why() + ". Replace context.cafe with a fresh Cafe for the next session."` },
            { label: 'The open question stays open', body: g`import pathlib
pathlib.Path("features/probe_open.feature").write_text("""Feature: Probe

  Scenario: Lena had no booking today
    Given Lena was a no-show at the last session
    And Sam has booked the 10:30 slot for a lamp
    And today's session is over
    When Lena books a slot for a jacket
    Then the booking is accepted
""")
result = run("features/probe_open.feature")
assert not result.undefined, "a step is undefined: " + result.why()
assert result.scenarios and result.scenarios[0].status != "passed", "Lena has a history and no booking today, and the example passed, so the step decided Noor's open question. Raise OpenQuestion instead, with a message that names it."
assert result.scenarios[0].status == "error", "the example failed an assertion, which says the café disagreed with it. Nothing was checked here: raise OpenQuestion, which behave reports as an error."` },
          ],
        },
        {
          id: 'capstone-second-driver',
          title: 'The rule through the JSON interface',
          level: 'stretch',
          project: 'drivers',
          prompt: [
            'Lesson 19 ran the same features through two drivers. Do it for this rule. The steps, read-only here, talk to `context.driver` and never to the café, and they call one operation the drivers do not have yet: `remember_past_sessions(visitor, outcomes)`, with the outcomes oldest first.',
            'Add it to both drivers in `history_drivers.py`. The in-process driver can call the café. The JSON driver must send a request, as a client would. `cafe/api.py` has no request for past sessions, so `history_api.py` adds one, `past-sessions`, and passes every other request on to `cafe.api`; its docstring shows the request. `JsonDriver` talks to `cafe.api`, so send this request to `history_api.handle(self._cafe, request)` yourself.',
            'When the interface answers `"ok": false`, raise, so that a rejected request cannot pass unnoticed. `environment.py` picks the driver from `CAFE_DRIVER`, as `make_driver()` does, and the console shows a run with the in-process driver.',
          ],
          starter: g`=== history_drivers.py ===
"""The café's two drivers, each with one more operation for the no-show rule."""

import json

import history_api
from driver import CafeDriver, JsonDriver


class HistoryCafeDriver(CafeDriver):
    def remember_past_sessions(self, visitor, outcomes):
        """Tell the café what happened at the visitor's past sessions, oldest first."""
        raise NotImplementedError("remember_past_sessions")


class HistoryJsonDriver(JsonDriver):
    def remember_past_sessions(self, visitor, outcomes):
        """The same, as a request to the JSON interface."""
        raise NotImplementedError("remember_past_sessions")
` + driverFixed,
          solution: g`=== history_drivers.py ===
"""The café's two drivers, each with one more operation for the no-show rule."""

import json

import history_api
from driver import CafeDriver, JsonDriver


class HistoryCafeDriver(CafeDriver):
    def remember_past_sessions(self, visitor, outcomes):
        """Tell the café what happened at the visitor's past sessions, oldest first."""
        self.cafe.remember_past_sessions(visitor, list(outcomes))


class HistoryJsonDriver(JsonDriver):
    def remember_past_sessions(self, visitor, outcomes):
        """The same, as a request to the JSON interface."""
        request = json.dumps({"action": "past-sessions", "visitor": visitor, "outcomes": list(outcomes)})
        response = json.loads(history_api.handle(self._cafe, request))
        if not response.get("ok"):
            raise RuntimeError(response.get("error", "the café did not understand the request"))
` + driverFixed,
          hints: [
            'The in-process driver keeps its café in `self.cafe`, which has `remember_past_sessions`. The JSON driver keeps the server\'s café in `self._cafe`, which only `handle` may touch.',
            'Build the request with `json.dumps({"action": "past-sessions", "visitor": visitor, "outcomes": list(outcomes)})`, send it with `history_api.handle(self._cafe, request)`, and read the answer with `json.loads`.',
            'If the answer\'s `"ok"` is false, `raise RuntimeError(response["error"])`, as `JsonDriver._send` does for requests it cannot make.',
          ],
          tests: [
            { label: 'The feature passes through the in-process driver', body: g`must_run(env={"CAFE_DRIVER": "python"})` },
            { label: 'The feature passes through the JSON driver', body: g`must_run(env={"CAFE_DRIVER": "json"})` },
            { label: 'The JSON driver sends the history as a request', body: g`sent = []
def spy_on_requests():
    import history_api
    original = history_api.handle
    def handle(cafe, request):
        sent.append(json.loads(request).get("action"))
        return original(cafe, request)
    history_api.handle = handle
result = behave(setup=spy_on_requests, env={"CAFE_DRIVER": "json"})
assert result.ok, result.why()
assert "past-sessions" in sent, "the JSON driver never sent a past-sessions request: send it through history_api.handle, as a client would, instead of touching the server's café"` },
            { label: 'Both drivers still catch the faulty cafés', body: g`for name in ("python", "json"):
    base = run(env={"CAFE_DRIVER": name})
    assert base.ok, f"with the {name} driver the feature does not pass yet, so it cannot catch anything: " + base.why()
    must_catch("strikes-3", env={"CAFE_DRIVER": name}, message=f"With the {name} driver, every example passes against a café that needs three no-shows: the history is not reaching the café.")
    must_catch("strikes-any", env={"CAFE_DRIVER": name}, message=f"With the {name} driver, every example passes against a café where any two no-shows block: send the outcomes in the order the steps give them, oldest first.")` },
            { label: 'A rejected request raises', body: g`fm.reset()
import history_drivers
driver = history_drivers.HistoryJsonDriver()
driver.remember_past_sessions("Sam", ["came", "no-show"])
try:
    driver.remember_past_sessions("Sam", ["late"])
except Exception:
    pass
else:
    raise AssertionError("the interface answers \"ok\": false to the outcome \"late\", and remember_past_sessions carried on. Raise when the answer is not ok.")` },
          ],
        },
      ],
    },
  );
})();
