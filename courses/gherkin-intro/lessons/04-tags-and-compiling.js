// Part 2 · The Gherkin language: lessons 9 and 10.
// Lesson 9 labels examples with tags, selects them with tag expressions and writes keywords in
// another spoken language. Lesson 10 follows a feature file through the reference parser's three
// stages to pickles, and measures where behave's own parser departs from it.
// Every feature runs against the café in projects/ (the "default" project) unless a cell says otherwise.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 2 · The Gherkin language';

  // ---------- Lesson 9 ----------

  // The lesson's running file: a tag in every place the grammar allows one.
  const taggedFeature = g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
        | 2    |
`;

  const windowFeature = g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: A week before, booking is open
      Given it is 7 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  const windowTagged = g`Feature: Booking a repair

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: A week before, booking is open
      Given it is 7 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    @boundary
    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    @boundary
    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    @boundary
    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    @boundary
    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  // select-exactly-these: the read-only feature the learner's expression is checked against.
  const selectionFeature = g`@booking
Feature: Booking a repair

  @r1
  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    @boundary
    Example: The last free slot is taken
      Given the electrical bench has 1 free slot
      When Sam books a slot for a lamp
      Then the electrical bench has no free slots

    @boundary
    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    @boundary
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    @wip
    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |

    @boundary @wip
    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  // A Python helper the select-exactly-these tests share: what an expression selects from a file.
  const selects = g`from cucumber_tag_expressions import parse
def selected(expression, *paths):
    chosen = []
    for path in paths:
        for case in pickles(path):
            if parse(expression).evaluate([tag["name"] for tag in case["tags"]]):
                chosen.append(case["name"])
    return chosen
expression = read("selection.txt").strip()`;

  const repeatedTags = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @booking @r2
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @booking @r2 @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    @booking @r2
    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @booking @r3 @boundary
    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    @booking @r3
    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
        | 2    |
`;

  const inheritedTags = g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @boundary
    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
        | 2    |
`;

  const englishFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      But Sam holds 2 bookings

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples:
        | days |
        | 14   |
        | 7    |
`;

  const frenchFeature = g`# language: fr
Fonctionnalité: Booking a repair

  Règle: A visitor holds at most 2 bookings in one session

    Contexte:
      Soit Sam has booked a slot for a lamp

    Exemple: A second booking is accepted
      Quand Sam books a slot for a kettle
      Alors the booking is accepted

    Exemple: A third booking is refused
      Soit Sam has booked a slot for a kettle
      Quand Sam books a slot for a toaster
      Alors the booking is refused because the booking limit is reached
      Mais Sam holds 2 bookings

  Règle: Booking opens 14 days before the session and closes at 18:00 the day before

    Plan du scénario: Booking <days> days before the session
      Soit it is <days> days before the session
      Quand Sam books a slot for a lamp
      Alors Sam holds 1 booking

      Exemples:
        | days |
        | 14   |
        | 7    |
`;

  // ---------- Lesson 10 ----------

  // The file lesson 10 follows through every stage.
  const compileFeature = g`@booking
Feature: Booking a repair
  The rules Noor agreed for booking a slot.

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    # 14 days is the boundary. 7 days is well inside the window.
    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
`;

  // The parser comparison: seven small features through both parsers.
  const comparison = g`"""Seven small features, each read by the reference parser and by behave's own parser."""
from behave.parser import parse_feature
from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler

FENCE = "` + '`' + g`" * 3  # three backticks

CASES = {
    "Doc string fenced with backticks": f"""Feature: F
  Scenario: S
    Given a doc string
      {FENCE}
      Hello Sam
      {FENCE}
""",
    'Doc string opened with """json': '''Feature: F
  Scenario: S
    Given a doc string
      """json
      {"slot": "10:00"}
      """
''',
    "Escapes in a table cell": r"""Feature: F
  Scenario: S
    Given a table
      | x\|y | l1\nl2 | b\\c |
""",
    "Scenario: followed by Examples:": """Feature: F
  Scenario: Booking <days> days before
    Given it is <days> days before the session
    Examples:
      | days |
      | 14   |
""",
    "A scenario that starts with And": """Feature: F
  Scenario: S
    And Sam has booked a slot for a lamp
""",
    "A * step after a When": """Feature: F
  Scenario: S
    When Sam books a slot for a lamp
    * Sam holds 1 booking
""",
    "An empty scenario after a Background": """Feature: F
  Background:
    Given it is 7 days before the session
  Scenario: Not written yet
""",
}


def reference(text):
    """What the reference compiler makes of the text: one line per pickle."""
    document = Parser().parse(text)
    document["uri"] = "case.feature"
    lines = []
    for pickle in Compiler().compile(document):
        steps = []
        for step in pickle["steps"]:
            argument = step.get("argument", {})
            extra = ""
            if "docString" in argument:
                extra = f" + doc string {argument['docString']['content']!r} ({argument['docString'].get('mediaType')})"
            if "dataTable" in argument:
                extra = f" + cells {[cell['value'] for cell in argument['dataTable']['rows'][0]['cells']]}"
            steps.append(f"{step['type']} {step['text']!r}{extra}")
        lines.append(f"{pickle['name']!r}: " + ("; ".join(steps) or "no steps"))
    return lines


def behave(text):
    """What behave's parser makes of the text: one line per scenario, background included."""
    lines = []
    for scenario in parse_feature(text).walk_scenarios():
        steps = []
        for step in scenario.all_steps:
            extra = ""
            if step.text is not None:
                extra = f" + doc string {str(step.text)!r} ({step.text.content_type})"
            if step.table is not None:
                extra = f" + cells {list(step.table.headings)}"
            steps.append(f"{step.step_type} {step.name!r}{extra}")
        lines.append(f"{scenario.name!r}: " + ("; ".join(steps) or "no steps"))
    return lines


for title, text in CASES.items():
    print(title)
    for parser, read in (("reference", reference), ("behave", behave)):
        try:
            found = read(text)
        except Exception as error:
            found = [type(error).__name__]
        for line in found:
            print(f"  {parser:<10} {line}")
`;

  const traceScript = g`from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler

with open("features/booking.feature", encoding="utf-8") as file:
    document = Parser().parse(file.read())
document["uri"] = "features/booking.feature"

# The line of every node in the tree that has an id: scenarios, steps, rows, tags.
lines = {}


def index(node):
    if isinstance(node, dict):
        if "id" in node and "location" in node:
            lines[node["id"]] = node["location"]["line"]
        for value in node.values():
            index(value)
    elif isinstance(node, list):
        for value in node:
            index(value)


index(document)


def source(ids):
    return "line " + " + ".join(str(lines[id]) for id in ids)


for pickle in Compiler().compile(document):
    print(f"{pickle['name']}   from {source(pickle['astNodeIds'])}")
    for step in pickle["steps"]:
        print(f"  {step['type']:<8} {step['text']:<60} from {source(step['astNodeIds'])}")
`;

  // expand-by-hand
  const outlineToExpand = g`Feature: Booking a repair

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 10   |
        | 2    |
`;

  const expandedByHand = g`Feature: Booking a repair

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @boundary
    Example: Booking 14 days before the session
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Booking 10 days before the session
      Given it is 10 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Booking 2 days before the session
      Given it is 2 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
`;

  // same-pickles: the original, and a refactoring with three planted differences.
  const flatOriginal = g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given it is 7 days before the session
      And Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given it is 7 days before the session
      And Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @boundary
    Example: Booking 14 days before the session
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Booking 7 days before the session
      Given it is 7 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
`;

  const refactoredWrong = g`@booking
Feature: Booking a repair

  Background:
    Given it is 7 days before the session

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      And the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @boundary
    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
`;

  const refactoredRight = g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given it is 7 days before the session
      And Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
`;

  // one-action-linter: the sample the console runs the learner's check on.
  const actionSample = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings

    Example: Booking and cancelling
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      And Sam cancels the lamp booking
      Then Sam holds 1 booking

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before
      Given it is 14 days before the session
      Then the electrical bench has 6 free slots
`;

  const oneActionStarter = g`"""A house-style check: every example has exactly one action step."""
from gherkin.parser import Parser


def one_action(source):
    """The names of the examples in source that do not have exactly one action step, in file order."""
    feature = Parser().parse(source).get("feature") or {}
    found = []
    # Walk feature["children"]. Each child holds a "background", a "scenario" or a "rule",
    # and a rule has "children" of its own. Count the action steps of each scenario.
    return found


if __name__ == "__main__":
    with open("features/booking.feature", encoding="utf-8") as file:
        for name in one_action(file.read()):
            print("not exactly one action:", name)
`;

  const oneActionSolution = g`"""A house-style check: every example has exactly one action step."""
from gherkin.parser import Parser


def examples(children):
    """Every scenario among a feature's or a rule's children, in order."""
    for child in children:
        if "scenario" in child:
            yield child["scenario"]
        if "rule" in child:
            yield from examples(child["rule"]["children"])


def actions(steps):
    """How many steps are actions, counting an And or But that follows an action."""
    count, kind = 0, None
    for step in steps:
        if step["keywordType"] != "Conjunction":
            kind = step["keywordType"]
        if kind == "Action":
            count += 1
    return count


def one_action(source):
    """The names of the examples in source that do not have exactly one action step, in file order."""
    feature = Parser().parse(source).get("feature") or {}
    return [scenario["name"] for scenario in examples(feature.get("children", [])) if actions(scenario["steps"]) != 1]


if __name__ == "__main__":
    with open("features/booking.feature", encoding="utf-8") as file:
        for name in one_action(file.read()):
            print("not exactly one action:", name)
`;

  // untagged-linter
  const tagSample = g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @r3
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
`;

  const untracedStarter = g`"""A traceability check: every test case carries a rule tag such as @r2, its own or inherited."""
from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler


def untraced(source):
    """The names of the test cases in source that carry no rule tag, in order."""
    document = Parser().parse(source)
    found = []
    return found


if __name__ == "__main__":
    with open("features/booking.feature", encoding="utf-8") as file:
        for name in untraced(file.read()):
            print("no rule tag:", name)
`;

  const untracedSolution = g`"""A traceability check: every test case carries a rule tag such as @r2, its own or inherited."""
import re

from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler

RULE_TAG = re.compile(r"@r\d+")


def untraced(source):
    """The names of the test cases in source that carry no rule tag, in order."""
    document = Parser().parse(source)
    document["uri"] = "checked.feature"
    return [
        pickle["name"]
        for pickle in Compiler().compile(document)
        if not any(RULE_TAG.fullmatch(tag["name"]) for tag in pickle["tags"])
    ]


if __name__ == "__main__":
    with open("features/booking.feature", encoding="utf-8") as file:
        for name in untraced(file.read()):
            print("no rule tag:", name)
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'tags-and-languages',
      title: 'Tags and spoken languages',
      category: part,
      minutes: 25,
      summary: 'Tags label examples so that you can choose which ones to run, and one header line lets a feature use the keywords of the language its readers speak. What a test case inherits, how a tag expression selects, and which tags rot.',
      topics: ['Tags', 'Inheritance', 'Tag expressions', 'Good and poor uses', 'Spoken languages'],
      sections: [
        {
          title: 'Where tags go',
          body: [
            'A **tag** is a word that starts with `@`, written on a line of its own above the thing it labels. A tag line may hold several tags separated by spaces, and a thing may have several tag lines. A tag changes nothing about what an example does. It is a label, and tools read labels: behave uses them to choose which examples to run, and hooks use them to decide what to set up.',
            'The grammar allows tags in four places: above `Feature`, above `Rule`, above an example (`Example`, `Scenario` or `Scenario Outline`), and above an `Examples` block inside an outline. Here is the café\'s booking feature with a tag in each:',
            { code: taggedFeature, lang: 'gherkin', name: 'features/booking.feature' },
            '`@booking` labels the whole feature. `@r2` and `@r3` give each rule its number in the rule book. `@boundary` marks the examples that sit on the edge of a rule: the third booking, and the opening day of the booking window, which is one block of the outline\'s rows.',
            'Two places that look as if they should take a tag do not. A `Background` is not an example, so there is nothing for a tag on it to select:',
            { run: g`Feature: Booking a repair

  @setup
  Background:
    Given it is 7 days before the session

  Rule: A visitor holds at most 2 bookings in one session

    Example: A first booking is accepted
      When Sam books a slot for a lamp
      Then the booking is accepted
`, name: 'features/booking.feature', fails: 'Background does not support tags' },
            'And a step cannot carry one either. After a tag line the parser expects the thing being tagged, and a step is not one of them:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A first booking is accepted
      @important
      When Sam books a slot for a lamp
      Then the booking is accepted
`, name: 'features/booking.feature', fails: 'taggable_statement' },
            { tip: 'If you want to label a single step, the step is probably doing two jobs, or the label belongs on the example. Ask which example a reader would want to find by the label, and put the tag there.' },
          ],
        },
        {
          title: 'What a test case inherits',
          body: [
            'Tags flow downwards. A test case carries the tags of its feature, of its rule, of the example it came from and, for a row of an outline, of the `Examples` block the row sits in. Lesson 10 explains the compiler that does this; for now, its output is enough. Run the reference parser\'s compiler over the file above:',
            { run: taggedFeature, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A second booking is accepted   @booking @r2
  Context  Sam has booked a slot for a lamp
  Action   Sam books a slot for a kettle
  Outcome  the booking is accepted
Pickle 2: A third booking is refused   @booking @r2 @boundary
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
Pickle 3: Booking 14 days before the session   @booking @r3 @boundary
  Context  it is 14 days before the session
  Action   Sam books a slot for a lamp
  Outcome  Sam holds 1 booking
Pickle 4: Booking 7 days before the session   @booking @r3
  Context  it is 7 days before the session
  Action   Sam books a slot for a lamp
  Outcome  Sam holds 1 booking
Pickle 5: Booking 2 days before the session   @booking @r3
  Context  it is 2 days before the session
  Action   Sam books a slot for a lamp
  Outcome  Sam holds 1 booking
5 pickles
` },
            'Each "pickle" is one test case: what the runner will execute. The second booking carries only what it inherits, `@booking` from the feature and `@r2` from the rule. The third booking adds its own `@boundary`. The outline makes three test cases, one per row, and only the row in the tagged block carries `@boundary`.',
            'So a tag belongs at the highest level where it is true. `@r2` is true of every example under the rule, so it goes on the rule, once. Written again on each example, it adds nothing, and the compiler does not tidy it up for you:',
            { run: g`@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    @booking @r2
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A second booking is accepted   @booking @r2 @booking @r2
  Context  Sam has booked a slot for a lamp
  Action   Sam books a slot for a kettle
  Outcome  the booking is accepted
1 pickle
` },
            'The repeated tags appear twice in the test case. Nothing breaks, but every repetition is one more place to forget when the rule is renumbered, and a reader cannot tell which copy matters.',
            { compare: 'pytest marks inherit the same way. A `pytestmark` at the top of a module marks every test in it, and a mark on a class marks its methods. A Gherkin feature is like the module and a rule like the class.' },
          ],
        },
        {
          title: 'Choosing what to run',
          body: [
            'behave takes a **tag expression** with `--tags` and runs only the test cases whose tags make it true. The others are skipped. An expression is built from tags with `and`, `or`, `not` and parentheses:',
            { table: { head: ['Expression', 'Selects the test cases that'], rows: [
              ['`@boundary`', 'carry `@boundary`'],
              ['`not @boundary`', 'do not carry `@boundary`'],
              ['`@r2 or @r3`', 'carry either rule\'s tag'],
              ['`@boundary and not @r3`', 'are boundaries outside R3'],
              ['`@booking and (@r2 or @boundary)`', 'are about booking, and either belong to R2 or are boundaries'],
            ] } },
            'Here is the fourth row run against the café\'s booking feature. `--no-skipped` leaves the skipped test cases out of the report, so that only the selection is listed:',
            { run: taggedFeature, name: 'features/booking.feature', args: ['--tags', '@boundary and not @r3', '--no-skipped'], expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 1 skipped
1 scenario passed, 0 failed, 4 skipped
4 steps passed, 0 failed, 12 skipped
` },
            'One example ran. The opening-day row is a boundary too, but it inherited `@r3`, so `not @r3` left it out. The summary still counts the skipped test cases.',
            'When `and` and `or` meet without parentheses, `not` binds most tightly, then `and`, then `or`, as in Python. The Cucumber project\'s tag-expression library, which behave builds on, shows how it groups an expression, and evaluates one against a set of tags:',
            { run: g`from cucumber_tag_expressions import parse

print(parse("@r2 or @r3 and @boundary"))

expression = parse("(@r2 or @r3) and @boundary")
print(expression)
for tags in (["@booking", "@r2"], ["@booking", "@r2", "@boundary"], ["@booking", "@r3", "@boundary"]):
    print(tags, expression.evaluate(tags))
`, name: 'main.py', command: 'python', expect: `( @r2 or ( @r3 and @boundary ) )
( ( @r2 or @r3 ) and @boundary )
['@booking', '@r2'] False
['@booking', '@r2', '@boundary'] True
['@booking', '@r3', '@boundary'] True
` },
            'The first expression means "anything in R2, or the boundaries of R3", which is probably not what its author meant. Put parentheses in whenever an expression mixes `and` and `or`. A challenge in this lesson checks your expression with the same library.',
            { link: 'https://github.com/cucumber/tag-expressions', label: 'Tag expressions: the syntax and its implementations (GitHub)' },
            'Older behave projects use a different syntax, with a comma for `or` and a tilde for `not`. behave 1.3 still reads it, but the two syntaxes cannot be mixed in one expression, and behave 1.4, unreleased as this is written, drops the old one:',
            { table: { head: ['Old behave syntax', 'Tag expression'], rows: [
              ['`--tags @r2,@r3`', '`--tags "@r2 or @r3"`'],
              ['`--tags ~@boundary`', '`--tags "not @boundary"`'],
              ['`--tags @r2 --tags ~@boundary`', '`--tags "@r2 and not @boundary"`'],
            ] } },
            'Here is the second row in the old syntax, which behave 1.3 runs as written:',
            { run: taggedFeature, name: 'features/booking.feature', args: ['--tags', '~@boundary', '--no-skipped'], expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then the booking is accepted ... passed

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking 7 days before the session -- @2.1 Well inside the window
      Given it is 7 days before the session ... passed
      When Sam books a slot for a lamp ... passed
      Then Sam holds 1 booking ... passed

    Scenario Outline: Booking 2 days before the session -- @2.2 Well inside the window
      Given it is 2 days before the session ... passed
      When Sam books a slot for a lamp ... passed
      Then Sam holds 1 booking ... passed

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
3 scenarios passed, 0 failed, 2 skipped
9 steps passed, 0 failed, 7 skipped
` },
            { compare: 'This is pytest\'s `-m "slow and not db"`, with tags in place of markers. One difference: pytest warns about a marker nobody registered, while a tag needs no declaration, so a misspelt tag in an expression selects nothing and says nothing.' },
          ],
        },
        {
          title: 'Tags that earn their place',
          body: [
            'A tag is worth having when someone runs, sets up or finds examples by it. Three uses pass that test:',
            { list: [
              '**Selection.** The examples of one rule (`@r2`), the boundaries (`@boundary`), or a small fast set to run on every change (`@smoke`). Lesson 23 builds whole suites this way: a smoke set per commit, everything before merging.',
              '**Wiring a technical need.** A tag can ask the automation for something the example does not talk about, such as a different driver or a fake mail server. A hook reads the tag and sets it up, so the example stays in business language. Lesson 18 wires a tag to a fixture.',
              '**Tracing.** A tag that names the story or the rule an example came from, such as `@pick-a-slot` for the card on the café\'s story map, lets anyone find every example a conversation produced.',
            ] },
            'Keep the set small and agreed. Ten tags that everyone understands select better than fifty that each person invented. And check the spelling, because behave does not. A misspelt tag selects nothing, and the run still succeeds:',
            { run: taggedFeature, name: 'features/booking.feature', args: ['--tags', '@boundry'], format: 'summary', expect: `0 features passed, 0 failed, 1 skipped
0 rules passed, 0 failed, 2 skipped
0 scenarios passed, 0 failed, 5 skipped
0 steps passed, 0 failed, 16 skipped
` },
            'Every test case was skipped, and behave finished as if all was well. A run that skipped everything has checked nothing, so read the counts.',
          ],
        },
        {
          title: 'Tags that rot',
          body: [
            'Other tags start out convenient and end up misleading:',
            { table: { head: ['Tag', 'Why it rots'], rows: [
              ['`@first`, `@step-2`', 'An attempt to order examples. A tag cannot make one example run before another, and an example that needs another to run first is not independent, which lesson 6 rules out.'],
              ['`@needs-sams-booking`', 'A dependency between examples. If the example needs the booking, it says so in a `Given`.'],
              ['`@sprint-14`, `@release-2`', 'True for a fortnight. Then the sprint ends, the tag stays, and nobody knows whether it still means anything. Version control already records when an example was written.'],
              ['`@skip`, `@ignore`, `@broken`', 'A failing example hidden instead of fixed. Nobody runs it, so it is a claim nobody checks. A failure is a finding: fix the system, fix the example, or delete it.'],
            ] } },
            'The last row is the dangerous one, because it looks like housekeeping. An example that has been skipped for six months is worse than no example: readers believe it.',
            { aside: [
              '`@skip` is not special in behave. Tag a failing example with it and the example still runs, and still fails:',
              { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @skip
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 3 bookings
`, name: 'features/booking.feature', exits: 1 },
              'To make it mean something, a project has to exclude it itself: with `--tags "not @skip"` on every run, or with a default tag expression in its configuration, which lesson 23 shows. `@wip`, for work in progress, does mean something to behave: `--wip` runs only the examples tagged `@wip`. Lesson 22 uses it.',
              { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @wip
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', args: ['--wip'], expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 1 skipped
4 steps passed, 0 failed, 3 skipped
` },
            ], title: 'In behave' },
          ],
        },
        {
          title: 'Features in other languages',
          body: [
            'A feature file is written for the people who agree the examples, and they do not all read English. A comment on the first line, `# language: fr`, tells the parser to read the keywords in French. The reference parser knows 80 dialects, listed in a data file, `gherkin-languages.json`, that comes with it. Here are the French keywords, read from that file:',
            { run: g`from gherkin.dialect import DIALECTS

print(len(DIALECTS), "dialects")
french = DIALECTS["fr"]
for part in ("feature", "rule", "background", "scenario", "scenarioOutline", "examples", "given", "when", "then", "and", "but"):
    keywords = [keyword.strip() for keyword in french[part] if keyword.strip() != "*"]
    for start in range(0, len(keywords), 4):
        print(f"{part if start == 0 else '':<16} {', '.join(keywords[start:start + 4])}")
`, name: 'main.py', command: 'python', expect: `80 dialects
feature          Fonctionnalité
rule             Règle
background       Contexte
scenario         Exemple, Scénario
scenarioOutline  Plan du scénario, Plan du Scénario
examples         Exemples
given            Soit, Sachant que, Sachant qu', Sachant
                 Etant donné que, Etant donné qu', Etant donné, Etant donnée
                 Etant donnés, Etant données, Étant donné que, Étant donné qu'
                 Étant donné, Étant donnée, Étant donnés, Étant données
when             Quand, Lorsque, Lorsqu'
then             Alors, Donc
and              Et que, Et qu', Et
but              Mais que, Mais qu', Mais
` },
            'The script leaves out `*`, which French, like English, accepts in place of any step keyword. Only the keywords change. Step text is not translated, because the parser does not know what it means: it is text for the step definitions to match. So a feature with French keywords and English step text still matches the café\'s English step catalogue:',
            { run: g`# language: fr
Fonctionnalité: Booking a repair

  Règle: A visitor holds at most 2 bookings in one session

    Exemple: A third booking is refused
      Soit Sam has booked a slot for a lamp
      Et Sam has booked a slot for a kettle
      Quand Sam books a slot for a toaster
      Alors the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: `Fonctionnalité: Booking a repair

  Règle: A visitor holds at most 2 bookings in one session

    Exemple: A third booking is refused
      Soit Sam has booked a slot for a lamp ... passed
      Et Sam has booked a slot for a kettle ... passed
      Quand Sam books a slot for a toaster ... passed
      Alors the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'Its test case is exactly what the English file compiles to. The keyword types survive the translation: `Soit` is a context step, `Quand` an action, `Alors` an outcome:',
            { run: g`# language: fr
Fonctionnalité: Booking a repair

  Règle: A visitor holds at most 2 bookings in one session

    Exemple: A third booking is refused
      Soit Sam has booked a slot for a lamp
      Et Sam has booked a slot for a kettle
      Quand Sam books a slot for a toaster
      Alors the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A third booking is refused
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
1 pickle
` },
            'A file half in French and half in English helps nobody, so a team in Lyon would write the step text in French too. Then the step definitions need French patterns, because a step definition matches the text, whatever language it is in. The Python can stay in English:',
            { run: g`=== features/reservation.feature ===
# language: fr
Fonctionnalité: Réserver une réparation

  Règle: Un visiteur a au plus 2 réservations par séance

    Exemple: Une troisième réservation est refusée
      Soit Sam a réservé un créneau pour une lampe
      Et Sam a réservé un créneau pour une bouilloire
      Quand Sam réserve un créneau pour un grille-pain
      Alors la réservation est refusée
      Et Sam a 2 réservations
=== features/steps/french_steps.py ===
from behave import given, then, when

from cafe import Refused

ITEMS = {"une lampe": "lamp", "une bouilloire": "kettle", "un grille-pain": "toaster"}


@given("{visitor} a réservé un créneau pour {item}")
def step_has_booked(context, visitor, item):
    context.cafe.book(visitor, ITEMS[item])


@when("{visitor} réserve un créneau pour {item}")
def step_books(context, visitor, item):
    try:
        context.cafe.book(visitor, ITEMS[item])
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("la réservation est refusée")
def step_refused(context):
    assert context.refusal is not None, "la réservation a été acceptée"


@then("{visitor} a {count:d} réservations")
def step_holds(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} a {len(held)} réservations"
`, expect: `Fonctionnalité: Réserver une réparation

  Règle: Un visiteur a au plus 2 réservations par séance

    Exemple: Une troisième réservation est refusée
      Soit Sam a réservé un créneau pour une lampe ... passed
      Et Sam a réservé un créneau pour une bouilloire ... passed
      Quand Sam réserve un créneau pour un grille-pain ... passed
      Alors la réservation est refusée ... passed
      Et Sam a 2 réservations ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'Choose the language of the people who agree the examples, not of the people who write the Python. A step vocabulary in two languages is two vocabularies to keep in step, so pick one per project.',
            { pitfall: [
              'The header must be there. Without it, the parser reads the file as English, and the first line is not a feature at all:',
              { run: g`Fonctionnalité: Booking a repair

  Règle: A visitor holds at most 2 bookings in one session

    Exemple: A third booking is refused
      Soit Sam has booked a slot for a lamp
      Quand Sam books a slot for a toaster
      Alors the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', fails: 'No feature found' },
            ] },
          ],
        },
      ],
      takeaways: [
        'Tags go above a feature, a rule, an example or an `Examples` block. Never on a background or a step.',
        'A test case carries the tags of everything above it. Put each tag at the highest level where it is true, once.',
        'A tag expression combines tags with `and`, `or`, `not` and parentheses. Use parentheses whenever you mix `and` and `or`.',
        'Tags earn their place for selection, for wiring technical setup, and for tracing to a story. Order, dependencies, sprints and permanent skips rot.',
        '`# language:` translates the keywords, not the step text. Step definitions match the text in whatever language it is written.',
      ],
      quiz: [
        {
          q: 'Which tags does the test case for the row `| 14 |` carry?',
          code: g`@booking
Feature: Booking a repair

  @r3
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    @window
    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @boundary
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |`,
          lang: 'gherkin',
          options: [
            { t: '`@booking @r3 @window @boundary`', ok: true, why: 'Feature, rule, outline and the `Examples` block the row sits in, in that order.' },
            { t: '`@boundary`', why: 'A test case inherits from everything above it. The row\'s own block adds `@boundary` to the tags of the feature, the rule and the outline.' },
            { t: '`@window @boundary`', why: 'Tags on the feature and on the rule are inherited too, not only those on the outline.' },
            { t: '`@booking @r3 @window`', why: 'The row sits in the tagged block, so it also carries `@boundary`. The row `| 7 |` is the one without it.' },
          ],
        },
        {
          kind: 'predict',
          q: 'behave runs this file with `--tags "@r3 and not @boundary"`. What does its line counting the scenarios say?',
          name: 'features/booking.feature',
          args: ['--tags', '@r3 and not @boundary'],
          format: 'scenarios',
          code: taggedFeature,
          answer: '2 scenarios passed, 0 failed, 3 skipped',
          explain: 'R3\'s outline makes three test cases. The row in the opening-day block carries `@boundary` and is skipped; the two rows of "Well inside the window" run. Both R2 examples lack `@r3`, so they are skipped too.',
        },
        {
          kind: 'multi',
          q: 'In the same file, which test cases does `@boundary or @r2 and not @booking` select?',
          code: taggedFeature,
          lang: 'gherkin',
          options: [
            { t: 'A third booking is refused', ok: true, why: 'It carries `@boundary`, and the expression means `@boundary or (@r2 and not @booking)`.' },
            { t: 'The row for 14 days', ok: true, why: 'It inherits `@boundary` from its `Examples` block, so the left side of `or` is true.' },
            { t: 'A second booking is accepted', why: 'It has `@r2` but also `@booking`, so `@r2 and not @booking` is false, and it is not a boundary.' },
            { t: 'The rows for 7 and 2 days', why: 'They are neither boundaries nor in R2.' },
          ],
          hint: '`and` binds more tightly than `or`. There are two.',
        },
        {
          kind: 'multi',
          q: 'Where does the grammar refuse a tag?',
          options: [
            { t: 'On the line above `Background:`', ok: true, why: 'A background is not a test case, so there is nothing for its tag to select. behave says "Background does not support tags".' },
            { t: 'On the line above a `When` step', ok: true, why: 'Steps cannot be tagged. After a tag line the parser expects a feature, rule, example or `Examples` block.' },
            { t: 'On the line above `Rule:`', why: 'Rules take tags, and every example under the rule inherits them.' },
            { t: 'On the line above `Examples:`', why: 'An `Examples` block takes tags, and every row in it inherits them.' },
            { t: 'On the line above `Feature:`', why: 'Feature tags are inherited by every test case in the file.' },
          ],
          hint: 'There are two.',
        },
        {
          kind: 'multi',
          q: 'Which of these tags will rot?',
          options: [
            { t: '`@sprint-14`', ok: true, why: 'It is true for two weeks and then means nothing. Version control already knows when the example was written.' },
            { t: '`@run-after-login`', ok: true, why: 'It tries to order examples or make one depend on another. Each example must build its own world.' },
            { t: '`@skip`, added in March to an example that failed', ok: true, why: 'A hidden failure. Nobody runs it, so nobody notices when the rule changes underneath it.' },
            { t: '`@r2`, on the rule about the booking limit', why: 'It selects a rule\'s examples and traces them to the rule book. It stays true as long as the rule does.' },
            { t: '`@smoke`, on the six examples run after every change', why: 'It is used for selection every day, so a wrong one is noticed.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'A feature gets `# language: fr` as its first line. What changes?',
          options: [
            { t: 'The keywords the parser recognizes: `Fonctionnalité`, `Règle`, `Soit`, `Quand`, `Alors` and the rest', ok: true, why: 'The header selects a dialect of keywords. Everything else in the file is read exactly as before.' },
            { t: 'The step text is translated, so English step definitions match French steps', why: 'The parser does not translate step text; it does not know what it means. Step definitions match whatever text is written.' },
            { t: 'behave\'s report is printed in French', why: 'The report echoes the file\'s keywords, but behave\'s own words, such as "passed", stay as they are.' },
            { t: 'Nothing, unless behave is run with `--lang fr`', why: 'The header is enough, for behave and for the reference parser: the French features in this lesson ran with no option.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'tag-the-boundaries',
          title: 'Tag the boundaries',
          level: 'warm-up',
          file: 'features/booking.feature',
          prompt: [
            'Ade changes the clock code now and then, and wants to run only the examples that sit on either side of a boundary of R3 afterwards. Tag each of those examples `@boundary`. Then give the rule its number, `@r3`, written once, so that every example under it carries it.',
            'Change nothing else. One example here is not on a boundary: work out which.',
          ],
          starter: windowFeature,
          solution: windowTagged,
          hints: [
            'R3 has two boundaries: booking opens 14 days before, and closes at 18:00 the day before. Which examples sit one step either side of each?',
            'Four examples are boundaries: 14 days, 15 days, 17:59 and 18:00. A week before is well inside the window.',
            'Put `@boundary` on its own line above each of the four `Example:` lines, and `@r3` on its own line above `Rule:`.',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'The four boundary examples carry @boundary, and only they do', body: g`tagged = sorted(name for name, tags, _ in test_cases() if "@boundary" in tags)
wanted = sorted(["Fourteen days before, booking is open", "Fifteen days before, booking has not opened", "Just before the close", "At the close"])
assert tagged == wanted, f"the examples tagged @boundary are {tagged}"` },
            { label: 'Every example carries @r3', body: g`missing = [name for name, tags, _ in test_cases() if "@r3" not in tags]
assert not missing, f"these examples do not carry @r3: {missing}"` },
            { label: '@r3 is written once, on the rule', body: g`count = text().count("@r3")
assert count == 1, f"@r3 is written {count} times; write it once, above the Rule line, and let the examples inherit it"` },
            { label: 'behave selects the four with --tags @boundary', body: g`result = run("--tags", "@boundary")
assert result.ok, result.why()
assert len(result.passed) == 4, f"--tags @boundary ran {result.passed}"` },
          ],
        },
        {
          id: 'select-exactly-these',
          title: 'Select exactly these',
          level: 'core',
          command: 'pickles',
          prompt: [
            'Noor wants to read the boundary examples of the booking limit (R2) and the booking window (R3), leaving out anything still marked as work in progress. Write a tag expression in `selection.txt` that selects exactly those test cases. The feature is read-only: the console shows its test cases and the tags each one inherits.',
            'Name the rules you want rather than leaving out the ones you do not: the suite will grow, and an expression that says "not R1" would pick up R4 the day someone writes it. Write the expression alone on the line, without quotes.',
          ],
          starter: '=== features/booking.feature (read-only) ===\n' + selectionFeature + '=== selection.txt ===\n@boundary\n',
          solution: '=== features/booking.feature (read-only) ===\n' + selectionFeature + '=== selection.txt ===\n(@r2 or @r3) and @boundary and not @wip\n',
          hints: [
            'Read the console: which test cases carry `@boundary` and also `@r2` or `@r3`? One of them also carries `@wip`.',
            'You need all three operators, and parentheses around the `or`.',
            'Try `(@r2 or @r3) and @boundary and not @wip`.',
          ],
          tests: [
            { label: 'The expression is a valid tag expression', body: selects + g`
assert expression, "write a tag expression in selection.txt"
assert not expression.startswith(("'", '"')), "write the expression without quotes around it"
assert "~" not in expression and "," not in expression, "that is behave's old syntax; write it with and, or and not"
import re
bare = [word for word in re.findall(r"[^\s()]+", expression) if word not in ("and", "or", "not") and not word.startswith("@")]
assert not bare, f"write each tag with its @, as in @r2: {bare}"
try:
    parse(expression)
except Exception as error:
    raise AssertionError(f"the expression does not parse: {error}")` },
            { label: 'It selects exactly the three test cases', body: selects + g`
chosen = selected(expression, "features/booking.feature")
wanted = ["A second booking is accepted", "A third booking is refused", "Booking 14 days before the session"]
assert chosen == wanted, f"it selects {chosen}; Noor wants {wanted}"` },
            { label: 'behave runs exactly those three', body: selects + g`
result = run("--tags", expression)
assert result.ok, result.why()
# behave names an outline's row "<name> -- @1.1 <block>"; keep the name.
ran = sorted(name.split(" -- @")[0] for name in result.passed)
assert ran == ["A second booking is accepted", "A third booking is refused", "Booking 14 days before the session"], f"behave ran {result.passed}"` },
            { label: 'It still selects the right ones when the suite grows', body: selects + g`
import pathlib
pathlib.Path("features/more.feature").write_text("""Feature: More rules

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    @boundary
    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  @r4
  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    @boundary
    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds no bookings
""")
chosen = selected(expression, "features/booking.feature", "features/more.feature")
assert "Cancelling exactly 2 hours before" not in chosen, "a new R4 boundary was selected too: name the rules you want with or, instead of leaving out the ones you do not"
assert "The limit covers every bench" in chosen, "a new R2 boundary example was not selected"` },
          ],
        },
        {
          id: 'inherit-do-not-repeat',
          title: 'Inherit, do not repeat',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Someone tagged every example by hand: `@booking` on all of them, `@r2` on every example of R2, `@r3` on every example of R3. Move each of those tags to the one place where it is true of everything below it, so that each is written once. The test cases must not change: each must end up with the same tags it has now, no more and no fewer.',
            'Leave `@boundary` where it is. It is true of some examples and not of others.',
          ],
          starter: repeatedTags,
          solution: inheritedTags,
          hints: [
            '`@booking` is true of every example in the file. `@r2` is true of every example under the first rule.',
            'Tags can go above `Feature:` and above `Rule:`. Every test case below inherits them.',
            'Put `@booking` above `Feature:`, `@r2` above the first `Rule:` and `@r3` above the second, then delete them from the examples and the outline. Keep the `@boundary` tags.',
          ],
          tests: [
            { label: 'The test cases are unchanged', body: g`must_have_same_pickles("""` + repeatedTags + g`""")` },
            { label: 'Each shared tag is written once', body: g`source = text()
for tag in ("@booking", "@r2", "@r3"):
    count = source.count(tag)
    assert count == 1, f"{tag} is written {count} times; write it once, at the level where it is true of every example below"` },
            { label: 'Every example still passes', body: g`must_run()` },
          ],
        },
        {
          id: 'en-francais',
          title: 'En français',
          level: 'stretch',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Prove that a dialect changes only the keywords. Put this feature into the French dialect: add the header and replace every keyword with its French form. Leave the names and the step text in English, so that the café\'s English step catalogue still matches them. The file must compile to exactly the test cases it compiles to now, and still pass.',
            { table: { head: ['English', 'French'], rows: [
              ['`Feature`', '`Fonctionnalité`'],
              ['`Rule`', '`Règle`'],
              ['`Background`', '`Contexte`'],
              ['`Example`', '`Exemple`'],
              ['`Scenario Outline`', '`Plan du scénario`'],
              ['`Examples`', '`Exemples`'],
              ['`Given`', '`Soit`'],
              ['`When`', '`Quand`'],
              ['`Then`', '`Alors`'],
              ['`And`', '`Et`'],
              ['`But`', '`Mais`'],
            ] } },
          ],
          starter: englishFeature,
          solution: frenchFeature,
          hints: [
            'The header is a comment on the very first line: `# language: fr`.',
            'Title keywords keep their colon: `Fonctionnalité:`, `Règle:`, `Contexte:`, `Exemple:`, `Plan du scénario:`, `Exemples:`. Step keywords are followed by a space.',
            'Only the first word or words of each line change. `Given Sam has booked a slot for a lamp` becomes `Soit Sam has booked a slot for a lamp`, and `But Sam holds 2 bookings` becomes `Mais Sam holds 2 bookings`.',
          ],
          tests: [
            { label: 'The file is in the French dialect', body: g`import re
first = (text().strip().splitlines() or [""])[0]
assert re.fullmatch(r"#\s*language\s*:\s*fr\s*", first), "add # language: fr as the very first line of the file"` },
            { label: 'Both parsers accept it', body: g`must_parse()` },
            { label: 'It compiles to the same test cases', body: g`assert parse_error(features()[0]) is None, "the file does not parse yet: check every keyword against the table"
must_have_same_pickles("""` + englishFeature + g`""")` },
            { label: 'Every example still passes against the café', body: g`must_run()` },
          ],
        },
      ],
    },
    {
      id: 'text-to-test-cases',
      title: 'From text to test cases',
      category: part,
      minutes: 30,
      summary: 'What the runner executes is not your file. Follow a feature through the reference parser\'s three stages, from tokens to a syntax tree to pickles, learn the rules the compiler applies, and measure where behave\'s own parser departs from them.',
      topics: ['Scanner, parser, compiler', 'The syntax tree', 'Pickles', 'Compile rules', 'behave\'s parser', 'Checks of your own'],
      sections: [
        {
          title: 'Three stages',
          body: [
            'Every lesson so far has handed a feature file to behave and read what came back. In between, the runner takes the file apart and rebuilds it as test cases. The reference parser that the Cucumber project maintains, which defines the language, does this in three stages, each handing the next something simpler:',
            { steps: [
              '**The scanner** reads one line at a time and turns each into a token: what kind of line it is, its keyword, its text and its position. Lesson 4 read files this way, line by line.',
              '**The parser** checks the tokens against the grammar and builds a syntax tree, which the Cucumber project calls the Gherkin document. The grammar\'s top rule is `Feature := FeatureHeader Background? ScenarioDefinition* Rule*`.',
              '**The compiler** walks the tree and produces **pickles**: one flat test case for each example, and one for each row of an outline.',
            ] },
            'This lesson follows one file through all three. It has a feature tag, a description, a rule with a background, an outline with two blocks of rows, and a comment. Here are its tokens:',
            { run: compileFeature, name: 'features/booking.feature', command: 'tokens', expect: `(1:1)TagLine://1:@booking
(2:1)FeatureLine:()Feature/Booking a repair/
(3:1)Other:/  The rules Noor agreed for booking a slot./
(4:1)Other://
(5:3)TagLine://3:@r2
(6:3)RuleLine:()Rule/A visitor holds at most 2 bookings in one session/
(7:1)Empty://
(8:5)BackgroundLine:()Background//
(9:7)StepLine:(Context)Given /Sam has booked a slot for a lamp/
(10:1)Empty://
(11:5)ScenarioLine:()Example/A second booking is accepted/
(12:7)StepLine:(Action)When /Sam books a slot for a kettle/
(13:7)StepLine:(Outcome)Then /the booking is accepted/
(14:1)Empty://
(15:5)ScenarioLine:()Example/A third booking is refused/
(16:7)StepLine:(Context)Given /Sam has booked a slot for a kettle/
(17:7)StepLine:(Action)When /Sam books a slot for a toaster/
(18:7)StepLine:(Outcome)Then /the booking is refused because the booking limit is reached/
(19:7)StepLine:(Conjunction)And /Sam holds 2 bookings/
(20:1)Empty://
(21:3)TagLine://3:@r3
(22:3)RuleLine:()Rule/Booking opens 14 days before the session and closes at 18:00 the day before/
(23:1)Empty://
(24:1)Comment:/    # 14 days is the boundary. 7 days is well inside the window./
(25:5)ScenarioLine:()Scenario Outline/Booking <days> days before the session/
(26:7)StepLine:(Context)Given /it is <days> days before the session/
(27:7)StepLine:(Action)When /Sam books a slot for a lamp/
(28:7)StepLine:(Outcome)Then /Sam holds 1 booking/
(29:1)Empty://
(30:7)TagLine://7:@boundary
(31:7)ExamplesLine:()Examples/On the opening day/
(32:9)TableRow://11:days
(33:9)TableRow://11:14
(34:1)Empty://
(35:7)ExamplesLine:()Examples/Well inside the window/
(36:9)TableRow://11:days
(37:9)TableRow://11:7
EOF
` },
            'Each line reads `(line:column)Type:(keyword type)Keyword/text/`. A tag line lists its tags with their columns, and a table row its cells. Notice line 4: the blank line after the description is `Other`, not `Empty`. The parser tells the scanner what it may expect next, and while it is reading a description, any line that is not a keyword, a tag or a comment counts as more description. The blank lines at its end are dropped when the tree is built. Every token records its column, but nothing in the grammar uses it, which is why lesson 4 could say that indentation means nothing.',
            { link: 'https://github.com/cucumber/gherkin', label: 'The reference parser, its grammar and its dialects (GitHub)' },
          ],
        },
        {
          title: 'The syntax tree keeps everything',
          body: [
            'The parser arranges the tokens into a tree that mirrors the file: the feature holds its rules, each rule holds its background and examples, each example holds its steps. Here is a summary of the tree for the same file:',
            { run: compileFeature, name: 'features/booking.feature', command: 'ast', expect: `Feature: Booking a repair   line 2   @booking
  (description)
  Rule: A visitor holds at most 2 bookings in one session   line 6
    Background:    line 8
      Step (Context) Given Sam has booked a slot for a lamp   line 9
    Example: A second booking is accepted   line 11
      Step (Action) When Sam books a slot for a kettle   line 12
      Step (Outcome) Then the booking is accepted   line 13
    Example: A third booking is refused   line 15
      Step (Context) Given Sam has booked a slot for a kettle   line 16
      Step (Action) When Sam books a slot for a toaster   line 17
      Step (Outcome) Then the booking is refused because the booking limit is reached   line 18
      Step (Conjunction) And Sam holds 2 bookings   line 19
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before   line 22
    Scenario Outline: Booking <days> days before the session   line 25
      Step (Context) Given it is <days> days before the session   line 26
      Step (Action) When Sam books a slot for a lamp   line 27
      Step (Outcome) Then Sam holds 1 booking   line 28
      Examples: On the opening day   line 31 (1 rows)
      Examples: Well inside the window   line 35 (1 rows)
1 comment
` },
            'Nothing written has been lost. The tree keeps every keyword as it was spelt (`Example`, `Scenario Outline`), every position, the description, the rule with its background, the outline with its `Examples` blocks still unexpanded, and the comment, which hangs off the document rather than off any node. The steps still have their keyword types, and `And` is still a `Conjunction`: the parser records what you wrote, not what it means.',
            'The tree is plain Python data, dictionaries and lists, so you can read it yourself:',
            { run: g`=== main.py ===
from gherkin.parser import Parser

with open("features/booking.feature", encoding="utf-8") as file:
    document = Parser().parse(file.read())

feature = document["feature"]
print(sorted(document))
print(feature["keyword"], "|", feature["name"], "|", feature["location"])
print(repr(feature["description"]))
print(document["comments"][0]["text"], document["comments"][0]["location"])

rule = feature["children"][0]["rule"]
print([tag["name"] for tag in rule["tags"]], sorted(rule))

step = rule["children"][2]["scenario"]["steps"][3]
print(repr(step["keyword"]), step["keywordType"], repr(step["text"]), step["location"])
=== features/booking.feature ===
` + compileFeature, command: 'python', expect: `['comments', 'feature']
Feature | Booking a repair | {'line': 2, 'column': 1}
'  The rules Noor agreed for booking a slot.'
    # 14 days is the boundary. 7 days is well inside the window. {'line': 24, 'column': 1}
['@r2'] ['children', 'description', 'id', 'keyword', 'location', 'name', 'tags']
'And ' Conjunction 'Sam holds 2 bookings' {'line': 19, 'column': 7}
` },
            'A step\'s keyword keeps its trailing space, and the description keeps its indentation. A tool that cares about how a file is written, such as a formatter, a linter or an editor plugin, works on this tree.',
          ],
        },
        {
          title: 'A pickle keeps only what runs',
          body: [
            'The compiler throws away everything that does not change what runs. Here are the same file\'s pickles:',
            { run: compileFeature, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A second booking is accepted   @booking @r2
  Context  Sam has booked a slot for a lamp
  Action   Sam books a slot for a kettle
  Outcome  the booking is accepted
Pickle 2: A third booking is refused   @booking @r2
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
  Outcome  Sam holds 2 bookings
Pickle 3: Booking 14 days before the session   @booking @r3 @boundary
  Context  it is 14 days before the session
  Action   Sam books a slot for a lamp
  Outcome  Sam holds 1 booking
Pickle 4: Booking 7 days before the session   @booking @r3
  Context  it is 7 days before the session
  Action   Sam books a slot for a lamp
  Outcome  Sam holds 1 booking
4 pickles
` },
            'Four test cases, each a name, a list of tags and a list of steps. Compare them with the tree:',
            { list: [
              '**No background.** Its step has been copied into the start of both R2 examples.',
              '**No rule.** All that is left of each rule is its tag. The rule\'s name has gone.',
              '**No outline.** Each row became a test case, with `<days>` replaced in the name and the steps.',
              '**No description, no comment, no keywords.** Each step has a **type** instead: `Context`, `Action`, `Outcome`, or `Unknown`. The `And` on line 19 has become an `Outcome`.',
            ] },
            'A pickle is plain data too, and every part of it remembers which nodes of the tree it came from, by id:',
            { run: g`=== main.py ===
from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler

with open("features/booking.feature", encoding="utf-8") as file:
    document = Parser().parse(file.read())
document["uri"] = "features/booking.feature"

pickle = Compiler().compile(document)[2]
print(sorted(pickle))
print(pickle["name"], [tag["name"] for tag in pickle["tags"]])
print(pickle["steps"][0])
=== features/booking.feature ===
` + compileFeature, command: 'python', expect: `['astNodeIds', 'id', 'language', 'location', 'name', 'steps', 'tags', 'uri']
Booking 14 days before the session ['@booking', '@r3', '@boundary']
{'astNodeIds': ['12', '16'], 'id': '10', 'type': 'Context', 'text': 'it is 14 days before the session'}
` },
            '`astNodeIds` is the link back. The first step of the opening-day test case points at two nodes: the outline\'s step and the row that filled in its placeholder. The next section uses those links to draw the whole file beside its pickles.',
            { compare: 'A pickle is to a feature file what a collected test item is to a pytest module. `pytest --collect-only` shows the tests that will run, after parametrize has multiplied them, and before any fixture runs. The compiler is Gherkin\'s collection step.' },
          ],
        },
        {
          title: 'The compile rules',
          body: [
            'Five rules produce every pickle:',
            { table: { head: ['Rule', 'What it means'], rows: [
              ['One pickle per example, and one per row', 'An `Examples` block\'s header row is not a test case. A block with only a header produces nothing.'],
              ['Backgrounds are inlined', 'The feature\'s background steps come first, then the rule\'s, then the example\'s own steps.'],
              ['Tags are joined', 'Feature, rule, example, `Examples` block, in that order. Repeats are kept, as lesson 9 showed.'],
              ['Placeholders are replaced', 'In the name, the step text, table cells and doc strings, before any step is matched to a definition.'],
              ['Keywords become types', '`Given` is `Context`, `When` is `Action`, `Then` is `Outcome`. `And` and `But` take the type of the step before them. `*` is `Unknown`.'],
            ] } },
            'The last rule has a corner worth seeing. `*` can stand for any step keyword, and the compiler does not guess which: it gives a `*` step the type `Unknown`, and an `And` after it inherits `Unknown` too:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      * Sam has booked a slot for a lamp
      * Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      * Sam holds 2 bookings
      And Sam receives 2 messages
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A third booking is refused
  Unknown  Sam has booked a slot for a lamp
  Unknown  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
  Unknown  Sam holds 2 bookings
  Unknown  Sam receives 2 messages
1 pickle
` },
            'The house style never needs `*`. A tool that relies on step types, such as the linters at the end of this lesson, cannot tell what an `Unknown` step is for.',
            'Here is the file beside its pickles, with every pickle and every step traced back to the lines it came from through `astNodeIds`:',
            { run: g`=== main.py ===
` + traceScript + g`=== features/booking.feature ===
` + compileFeature, command: 'python', expect: `A second booking is accepted   from line 11
  Context  Sam has booked a slot for a lamp                             from line 9
  Action   Sam books a slot for a kettle                                from line 12
  Outcome  the booking is accepted                                      from line 13
A third booking is refused   from line 15
  Context  Sam has booked a slot for a lamp                             from line 9
  Context  Sam has booked a slot for a kettle                           from line 16
  Action   Sam books a slot for a toaster                               from line 17
  Outcome  the booking is refused because the booking limit is reached  from line 18
  Outcome  Sam holds 2 bookings                                         from line 19
Booking 14 days before the session   from line 25 + 33
  Context  it is 14 days before the session                             from line 26 + 33
  Action   Sam books a slot for a lamp                                  from line 27 + 33
  Outcome  Sam holds 1 booking                                          from line 28 + 33
Booking 7 days before the session   from line 25 + 37
  Context  it is 7 days before the session                              from line 26 + 37
  Action   Sam books a slot for a lamp                                  from line 27 + 37
  Outcome  Sam holds 1 booking                                          from line 28 + 37
` },
            'Read the R2 test cases: their first step comes from line 9, the rule\'s background, which appears in the file once and in the pickles twice. Read the outline\'s: every step comes from two lines, the step itself on lines 26 to 28 and the row on line 33 or 37. The feature line, the description, the rule and background lines, the comment and the header rows produce no step at all. They are there for readers, and for the compiler.',
          ],
        },
        {
          title: 'From pickle to test case',
          body: [
            'A pickle is still only text. The runner makes it a **test case**: it matches each step\'s text to a step definition, wraps the steps in hooks, runs them, and reports a status for each step against the pickle it came from. Lesson 15 is about matching and lesson 18 about hooks.',
            'behave\'s `--dry-run` does the matching and stops there. With the "pretty" formatter it prints the step definition each step matched, and runs nothing:',
            { run: compileFeature, name: 'features/booking.feature', format: 'pretty', args: ['--dry-run'], expect: `@booking
Feature: Booking a repair # features/booking.feature:2
  The rules Noor agreed for booking a slot.
  @r2
  Rule: A visitor holds at most 2 bookings in one session  # features/booking.feature:6

    Example: A second booking is accepted    # features/booking.feature:11
      Given Sam has booked a slot for a lamp # features/steps/cafe_steps.py:100
      When Sam books a slot for a kettle     # features/steps/cafe_steps.py:123
      Then the booking is accepted           # features/steps/cafe_steps.py:197

    Example: A third booking is refused                                # features/booking.feature:15
      Given Sam has booked a slot for a lamp                           # features/steps/cafe_steps.py:100
      Given Sam has booked a slot for a kettle                         # features/steps/cafe_steps.py:100
      When Sam books a slot for a toaster                              # features/steps/cafe_steps.py:123
      Then the booking is refused because the booking limit is reached # features/steps/cafe_steps.py:186
      And Sam holds 2 bookings                                         # features/steps/cafe_steps.py:143

    @boundary
    Scenario Outline: Booking 14 days before the session -- @1.1 On the opening day  # features/booking.feature:33
      Given it is 14 days before the session                                         # features/steps/cafe_steps.py:48
      When Sam books a slot for a lamp                                               # features/steps/cafe_steps.py:123
      Then Sam holds 1 booking                                                       # features/steps/cafe_steps.py:149

    Scenario Outline: Booking 7 days before the session -- @2.1 Well inside the window  # features/booking.feature:37
      Given it is 7 days before the session                                             # features/steps/cafe_steps.py:48
      When Sam books a slot for a lamp                                                  # features/steps/cafe_steps.py:123
      Then Sam holds 1 booking                                                          # features/steps/cafe_steps.py:149

0 features passed, 0 failed, 0 skipped, 1 untested
1 rule passed, 0 failed, 0 skipped, 1 untested
0 scenarios passed, 0 failed, 0 skipped, 4 untested
0 steps passed, 0 failed, 0 skipped, 14 untested
` },
            'The summary counts everything as untested, because nothing ran. Each step points at a function in `cafe_steps.py`. The lamp and the kettle bookings point at the same line, because their text differs only in a captured value. The formatter prints the background\'s step inside each example, as the compiler does, and names each outline row with behave\'s own `-- @1.1` suffix.',
            { aside: 'behave does not use the reference parser or its pickles. It has its own parser and its own model of features, rules, scenarios and outlines, and it expands outline rows itself, under names like `Booking 14 days before the session -- @1.1`. For a file that both parsers accept, it makes the same test cases in the same order, apart from a few corners, which is why this course can use the pickles to explain behave\'s runs. Section 7 measures the corners.' },
          ],
        },
        {
          title: 'What the model explains',
          body: [
            'Several rules that can look arbitrary follow straight from the compile step.',
            '**A rule cannot change behaviour.** Nothing of a `Rule` reaches the pickle except its tags and its background. Moving an example from one rule to another, or renaming a rule, leaves the test cases exactly as they were, as long as the tags and backgrounds that apply to the example stay the same. That is why the challenges in lesson 2 could ask you to move examples between rules without breaking anything.',
            '**Rows are independent.** Each row is a separate pickle, so each runs in a world of its own: in the café\'s project, `environment.py` builds a fresh café before every test case. Nothing the row for 14 days does is visible to the row for 7 days, and the order of the rows cannot matter.',
            '**An empty example gets no background.** The compiler copies background steps only into an example that has steps of its own. A placeholder written in discovery, with a name and nothing else, compiles to a test case with no steps:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A cancelled booking does not count
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A second booking is accepted
  Context  Sam has booked a slot for a lamp
  Action   Sam books a slot for a kettle
  Outcome  the booking is accepted
Pickle 2: A cancelled booking does not count
2 pickles
` },
            'behave disagrees. It runs the background for the empty example, and reports the example as passed:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A cancelled booking does not count
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session
    Background: 

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then the booking is accepted ... passed

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'So in behave an example that nobody has written yet counts as a pass. If you keep placeholders in a feature file, tag them, and keep them out of the runs that are supposed to tell you something.',
          ],
        },
        {
          title: 'Your runner is an implementation',
          body: [
            'The reference parser defines the language. behave implements it with a parser of its own, and the two disagree at the edges. Each case below is a small feature, read by both. The script prints what the reference compiler makes of it, one line per pickle, and what behave\'s parser makes of it, one line per scenario with its background steps included:',
            { run: comparison, name: 'compare.py', command: 'python', project: false, expect: g`Doc string fenced with backticks
  reference  'S': Context 'a doc string' + doc string 'Hello Sam' (None)
  behave     ParserError
Doc string opened with """json
  reference  'S': Context 'a doc string' + doc string '{"slot": "10:00"}' (json)
  behave     'S': given 'a doc string' + doc string '{"slot": "10:00"}' (text/plain)
Escapes in a table cell
  reference  'S': Context 'a table' + cells ['x|y', 'l1\nl2', 'b\\c']
  behave     'S': given 'a table' + cells ['x|y', 'l1\\nl2', 'b\\\\c']
Scenario: followed by Examples:
  reference  'Booking 14 days before': Context 'it is 14 days before the session'
  behave     ParserError
A scenario that starts with And
  reference  'S': Unknown 'Sam has booked a slot for a lamp'
  behave     ParserError
A * step after a When
  reference  'S': Action 'Sam books a slot for a lamp'; Unknown 'Sam holds 1 booking'
  behave     'S': when 'Sam books a slot for a lamp'; when 'Sam holds 1 booking'
An empty scenario after a Background
  reference  'Not written yet': no steps
  behave     'Not written yet': given 'it is 7 days before the session'
` },
            'Read it case by case. In a doc string line, the value in brackets is the media type, and `None` means there is none:',
            { table: { head: ['Input', 'Reference parser', 'behave'], rows: [
              ['Doc string fenced with backticks', 'Accepted', 'Parse error. Lesson 7'],
              ['Doc string opened with `"""json`', 'Media type `json` kept', 'Accepted, media type always `text/plain`'],
              ['Table cells `x\\|y`, `l1\\nl2`, `b\\\\c`', 'All three escapes decoded: a bar, a line break, one backslash', 'Only `\\|` decoded'],
              ['`Scenario:` followed by `Examples:`', 'An outline', 'Parse error: it needs `Scenario Outline`. Lesson 8'],
              ['A scenario starting with `And`', 'Accepted, type `Unknown`', 'Parse error. Lesson 5'],
              ['`*` after a `When`', 'Type `Unknown`', 'Takes the type of the step before it'],
              ['An empty scenario after a background', 'No steps', 'Runs the background'],
            ] } },
            'One more difference is not in the parser but in the matching. Cucumber ignores the keyword when it matches a step to a definition; behave does not. The café\'s catalogue defines "Sam has booked a slot for a lamp" only as a `@given`, so written under `When` it is undefined:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      When Sam has booked a slot for a lamp
      Then Sam holds 1 booking
`, name: 'features/booking.feature', exits: 1 },
            'None of this is a reason to avoid behave. It is a reason to **stay inside both dialects**: write only what both parsers accept and agree on, which is what every feature in this course does except where a difference is the point. A feature written that way reads the same to behave and to a runner that uses the reference parser, such as pytest-bdd, which lesson 24 tries.',
            { pitfall: 'The differences that bite are the silent ones. A parse error stops you at once. A media type that vanishes, an escape left undecoded or a placeholder example that passes give no sign at all, and the run is green.' },
          ],
        },
        {
          title: 'Tools on top',
          body: [
            'Because the reference parser produces the same tree and the same pickles in every programming language it is written in, tools can be written once against them. The Cucumber project defines **Cucumber Messages**: a run described as a stream of JSON objects, one per line, carrying the source, the Gherkin document, the pickles, then the test cases and each step\'s result. Formatters and report tools read that stream instead of parsing feature files themselves. behave does not write Cucumber Messages; it has report formats of its own, which lesson 23 covers.',
            { link: 'https://github.com/cucumber/messages', label: 'Cucumber Messages and the pickle schema (GitHub)' },
            'You can also write checks of your own. The house style puts every example under a `Rule`. On the syntax tree, checking that takes a few lines:',
            { run: g`=== check.py ===
from gherkin.parser import Parser


def outside_rules(source):
    """The names of the examples that do not sit under a Rule."""
    feature = Parser().parse(source).get("feature") or {}
    return [child["scenario"]["name"] for child in feature.get("children", []) if "scenario" in child]


with open("features/draft.feature", encoding="utf-8") as file:
    for name in outside_rules(file.read()):
        print("not under a rule:", name)
=== features/draft.feature ===
Feature: Booking a repair

  Example: A lamp goes to the electrical bench
    When Sam books a slot for a lamp
    Then Sam's lamp booking is at 10:00

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
`, command: 'python', expect: `not under a rule: A lamp goes to the electrical bench
` },
            'The draft has one example outside any rule; the repair is to put it under R1, the rule it illustrates. Choose the stage that matches the question. Whether an example is written under a rule is a fact about the text, so the check reads the tree. Whether a test case carries a tag is a fact about what runs, inherited from above, so a check for it reads the pickles. The two challenges at the end of this lesson are one of each, and lesson 14 turns checks like these into a review tool.',
          ],
        },
      ],
      takeaways: [
        'The reference parser works in three stages: the scanner makes one token per line, the parser builds the syntax tree, the compiler makes pickles.',
        'The syntax tree keeps everything written: keywords, positions, descriptions, comments, rules, backgrounds and outlines.',
        'A pickle keeps only what runs: a name, tags, and steps typed as context, action, outcome or unknown. Backgrounds are inlined, tags joined, rows expanded.',
        'behave has its own parser. Stay inside what both parsers accept, and know the silent differences: media types, cell escapes, `*` steps, empty scenarios.',
        'Check how a file is written on the tree, and what runs on the pickles.',
      ],
      quiz: [
        {
          kind: 'predict',
          q: 'This program prints how many pickles the reference compiler makes from the feature. What does it print?',
          code: g`=== main.py ===
from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler

with open("features/booking.feature", encoding="utf-8") as file:
    document = Parser().parse(file.read())
document["uri"] = "features/booking.feature"
print(len(Compiler().compile(document)))
=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 10   |
        | 2    |

      Examples: Still to be agreed
        | days |

    Example: At the close
`,
          command: 'python',
          answer: '6',
          explain: 'Two examples in R2; the background makes none of its own. The outline makes one pickle per row: 1, 2 and 0, because a block with only a header has no rows. The empty "At the close" is still an example, so it makes a pickle with no steps. 2 + 3 + 1 = 6.',
          hint: 'Count examples and rows, not headers or backgrounds.',
        },
        {
          kind: 'multi',
          q: 'Which of these does a pickle not contain?',
          options: [
            { t: 'The background', ok: true, why: 'Its steps are copied into each pickle; the background itself is gone.' },
            { t: 'The rule\'s name', ok: true, why: 'Only the rule\'s tags and background steps reach the pickle.' },
            { t: 'The example\'s description', ok: true, why: 'Descriptions are for readers. They stay in the syntax tree.' },
            { t: 'The keywords `Given`, `When` and `Then`', ok: true, why: 'Each step has a type instead: Context, Action, Outcome or Unknown.' },
            { t: 'The tags', why: 'A pickle carries its tags, inherited ones included. Runners select by them.' },
            { t: 'A step\'s data table', why: 'Step arguments are part of what runs, so the pickle keeps them, with placeholders replaced.' },
          ],
          hint: 'There are four.',
        },
        {
          q: 'In a pickle, what type does an `And` step get when it follows a `When` step?',
          options: [
            { t: '`Action`', ok: true, why: '`And` and `But` take the type of the step before them, and a `When` is an action.' },
            { t: '`Conjunction`', why: 'That is its keyword type in the syntax tree. The compiler resolves it to the type of the step before.' },
            { t: '`Context`', why: 'Only if the step before it were a `Given`. Here it is a `When`.' },
            { t: '`Unknown`', why: 'That is the type of a `*` step, or of an `And` with no typed step before it.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which edits change the pickles a file compiles to?',
          options: [
            { t: 'Adding a tag above a `Rule:`', ok: true, why: 'Every pickle under the rule inherits the new tag.' },
            { t: 'Changing a step\'s keyword from `Given` to `When`', ok: true, why: 'The step\'s type changes from Context to Action.' },
            { t: 'Changing a value in an `Examples` row', ok: true, why: 'The row\'s pickle gets different step text, and a different name if the name uses the placeholder.' },
            { t: 'Renaming a rule', why: 'Rule names do not reach the pickles.' },
            { t: 'Adding a description under an example', why: 'Descriptions stay in the syntax tree.' },
            { t: 'Moving the first step that every example of a rule shares into the rule\'s background', why: 'The compiler copies it back into the start of each example, so the pickles are as before.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'In a pickle, what type does a `*` step get?',
          options: [
            { t: '`Unknown`', ok: true, why: '`*` can stand for any keyword, and the reference compiler does not guess. An `And` after it is `Unknown` too.' },
            { t: 'The type of the step before it', why: 'That is what behave does, and what `And` and `But` get in the pickle. The reference compiler gives `*` no type of its own.' },
            { t: '`Context`', why: 'Not even when it comes first. The compiler cannot know that it is meant as a `Given`.' },
            { t: '`Conjunction`', why: 'That is a keyword type in the syntax tree, for `And` and `But`. Pickle steps never have it.' },
          ],
        },
        {
          q: 'A colleague writes this file. Which difference between behave and the reference parser matters for it?',
          code: g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples:
        | days |
        | 14   |
        | 7    |`,
          lang: 'gherkin',
          options: [
            { t: 'behave refuses to parse it: `Examples` needs `Scenario Outline`', ok: true, why: 'The reference parser reads a `Scenario` with `Examples` as an outline. behave reports a parse error, so the fix is to write `Scenario Outline`, which both accept.' },
            { t: 'behave runs it as one scenario and ignores the table', why: 'behave does not get that far. It stops with a parse error.' },
            { t: 'behave drops the rule\'s name', why: 'Both parsers keep the rule in their own models. Pickles drop it, but that is not a difference between the runners.' },
            { t: 'None: both parsers make two test cases from it', why: 'The reference parser makes two. behave makes none, because it rejects the file.' },
          ],
        },
        {
          q: 'An example has a description of three lines under its title. Where is that text in the pickle?',
          options: [
            { t: 'Nowhere. It stays in the syntax tree, where tools that read the text can find it', ok: true, why: 'Pickles keep only what runs. A description is for readers, so only the tree has it.' },
            { t: 'Appended to the pickle\'s name', why: 'The name is the example\'s title, with any placeholders replaced. The description is not added to it.' },
            { t: 'In a step of type `Unknown`', why: 'Descriptions are never steps. `Unknown` is the type of a `*` step.' },
            { t: 'In the pickle\'s tags', why: 'Tags come only from tag lines.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'expand-by-hand',
          title: 'Expand an outline by hand',
          level: 'warm-up',
          command: 'pickles',
          prompt: [
            'Be the compiler. Replace the outline in `booking.feature` with the plain examples it compiles to, one `Example` per row, so that the file\'s test cases stay exactly the same: the same names, tags and steps, in the same order. The console shows the test cases the file compiles to now, and the original outline is kept, read-only, in `original/outline.feature`.',
          ],
          starter: '=== features/booking.feature ===\n' + outlineToExpand + '=== original/outline.feature (read-only) ===\n' + outlineToExpand,
          solution: '=== features/booking.feature ===\n' + expandedByHand + '=== original/outline.feature (read-only) ===\n' + outlineToExpand,
          hints: [
            'There are three rows, so you need three examples. Each name is the outline\'s name with `<days>` replaced.',
            'The row in the first block carries `@boundary`. Tags on the rule are inherited, so `@r3` can stay where it is.',
            'The first example is `@boundary` above `Example: Booking 14 days before the session`, with the steps `Given it is 14 days before the session`, `When Sam books a slot for a lamp` and `Then Sam holds 1 booking`. Then 10 days and 2 days, untagged.',
          ],
          tests: [
            { label: 'No outline is left', body: g`outlines = [s.name for s in scenarios("features/booking.feature") if s.examples or "<" in s.name]
assert not outlines, f"replace the outline with plain examples: {outlines}"` },
            { label: 'The test cases are the same as the outline\'s', body: g`must_have_same_pickles(read("original/outline.feature"), "features/booking.feature")` },
            { label: 'Every example passes against the café', body: g`must_run("features/booking.feature")` },
          ],
        },
        {
          id: 'same-pickles',
          title: 'Nothing changed, they said',
          level: 'core',
          kind: 'fix',
          command: 'pickles',
          prompt: [
            'A colleague refactored the flat file in `original/booking.feature` into `features/booking.feature`, with backgrounds and an outline, and says nothing changed. Three things did. Fix the refactored file so that it compiles to exactly the original\'s test cases. Keep its backgrounds and its outline: the point of the refactoring was to stop repeating steps.',
            'The console shows the refactored file\'s test cases. The tests say which test case differs first, and how.',
          ],
          starter: '=== features/booking.feature ===\n' + refactoredWrong + '=== original/booking.feature (read-only) ===\n' + flatOriginal,
          solution: '=== features/booking.feature ===\n' + refactoredRight + '=== original/booking.feature (read-only) ===\n' + flatOriginal,
          hints: [
            'Compare the pickles in the console with the original, test case by test case: the steps of the R3 examples, the type of each R2 step, and the tags of each row.',
            'A feature background reaches every rule. A tag on an outline reaches every row. An `And` after a `When` is an action.',
            'Move `Given it is 7 days before the session` into R2\'s background, before the lamp booking; turn `And the booking is accepted` into `Then the booking is accepted`; and move `@boundary` from the outline to the "On the opening day" block.',
          ],
          tests: [
            { label: 'The test cases are the same as the original\'s', body: g`must_have_same_pickles(read("original/booking.feature"), "features/booking.feature")` },
            { label: 'The refactoring keeps a background and an outline', body: g`assert backgrounds("features/booking.feature"), "keep a Background: the refactoring exists to stop repeating steps"
assert any(s.examples for s in scenarios("features/booking.feature")), "keep R3 as a Scenario Outline"` },
            { label: 'Every example passes against the café', body: g`must_run("features/booking.feature")` },
          ],
        },
        {
          id: 'one-action-linter',
          title: 'A one-action linter',
          level: 'core',
          command: 'python',
          prompt: [
            'The house style allows one action per example. Write `one_action(source)` in `lint.py`: given the text of a feature file, it returns the names of the examples that do not have exactly one action step, in the order they appear. An action step is a `When`, or an `And` or `But` that follows an action. Check examples under rules as well as outside them, and report an outline once, by the name written in the file.',
            'Work on the syntax tree, `Parser().parse(source)`, as the check in section 8 does. Pressing Run shows what your function reports for the read-only sample, which has two examples that break the rule. The tests run it on feature texts of their own.',
          ],
          starter: '=== lint.py ===\n' + oneActionStarter + '=== features/booking.feature (read-only) ===\n' + actionSample,
          solution: '=== lint.py ===\n' + oneActionSolution + '=== features/booking.feature (read-only) ===\n' + actionSample,
          hints: [
            'A rule\'s examples are in `child["rule"]["children"]`, in the same shape as the feature\'s children. Each scenario has `"steps"`, and each step a `"keywordType"`: `Context`, `Action`, `Outcome`, `Conjunction` or `Unknown`.',
            'Walk the steps keeping the last type that was not `Conjunction`. Each step whose type, after that, is `Action` counts once.',
            'Collect the scenarios from the feature\'s children and from each rule\'s children, then keep the names of those whose count is not 1.',
          ],
          tests: [
            { label: 'A file that keeps the rule has no findings', body: g`reset()
from lint import one_action
found = one_action("""Feature: Booking a repair

  Example: A lamp goes to the electrical bench
    When Sam books a slot for a lamp
    Then Sam's lamp booking is at 10:00

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings
""")
assert found == [], f"every example here has one action, but one_action reported {found}"` },
            { label: 'An And after a When is a second action', body: g`reset()
from lint import one_action
found = one_action("""Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: Booking and cancelling
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      And Sam cancels the lamp booking
      Then Sam holds 1 booking
""")
assert found == ["Booking and cancelling"], f"the And after the When is a second action; one_action reported {found}"` },
            { label: 'An example with no action is reported', body: g`reset()
from lint import one_action
found = one_action("""Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before
      Given it is 14 days before the session
      Then the electrical bench has 6 free slots
""")
assert found == ["Fourteen days before"], f"an example with no When has no action; one_action reported {found}"` },
            { label: 'Rules, outlines and order', body: g`reset()
from lint import one_action
found = one_action("""Feature: Booking a repair

  Example: Two at once
    When Sam books a slot for a lamp
    When Lena books a slot for a kettle
    Then the electrical bench has 4 free slots

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      But Lena books a slot for a lamp
      Then Sam holds 1 booking

      Examples:
        | days |
        | 14   |
        | 7    |

    Example: The window, untouched
      Given it is 20 days before the session
      Then Sam holds no bookings
""")
wanted = ["Two at once", "Booking <days> days before the session", "The window, untouched"]
assert found == wanted, f"one_action reported {found}; expected {wanted}, in file order, with the outline once by its written name"` },
          ],
        },
        {
          id: 'untagged-linter',
          title: 'Every test case traces to a rule',
          level: 'stretch',
          command: 'python',
          prompt: [
            'Every test case should trace to the rule book: it must carry a rule tag, `@r` followed by a number, either its own or inherited from its feature, rule or `Examples` block. Write `untraced(source)` in `lint.py`: given the text of a feature file, it returns the names of the test cases that carry no rule tag, in order. A row of an outline is a test case of its own, named with its placeholders filled in.',
            'Inherited tags are what the compiler joins, so this check is easiest on the pickles. The compiler needs a `"uri"` in the document before it will compile it. Pressing Run shows what your function reports for the read-only sample.',
          ],
          starter: '=== lint.py ===\n' + untracedStarter + '=== features/booking.feature (read-only) ===\n' + tagSample,
          solution: '=== lint.py ===\n' + untracedSolution + '=== features/booking.feature (read-only) ===\n' + tagSample,
          hints: [
            'Set `document["uri"] = "checked.feature"`, then `Compiler().compile(document)` gives the pickles, each with `"name"` and `"tags"` (a list of dictionaries with a `"name"`).',
            'A rule tag matches the regular expression `@r\\d+` as a whole: `@r2` does, `@ready` and `@r2-draft` do not. `re.fullmatch` checks the whole tag.',
            'Return `[pickle["name"] for pickle in pickles if not any(RULE_TAG.fullmatch(tag["name"]) for tag in pickle["tags"])]`.',
          ],
          tests: [
            { label: 'Inherited rule tags count', body: g`reset()
from lint import untraced
found = untraced("""@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
""")
assert found == [], f"both examples inherit @r2 from their rule, but untraced reported {found}"` },
            { label: 'A test case with no rule tag is reported', body: g`reset()
from lint import untraced
found = untraced("""@booking
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @r2
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @boundary
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
""")
assert found == ["A third booking is refused"], f"untraced reported {found}; the third booking carries only @booking and @boundary, and neither is a rule tag"` },
            { label: 'Each row of an outline is checked on its own', body: g`reset()
from lint import untraced
found = untraced("""Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      @r3
      Examples: On the opening day
        | days |
        | 14   |

      Examples: Well inside the window
        | days |
        | 7    |
        | 2    |
""")
wanted = ["Booking 7 days before the session", "Booking 2 days before the session"]
assert found == wanted, f"untraced reported {found}; the rows of the untagged block are untraced, named with <days> filled in"` },
            { label: 'Only @r and a number is a rule tag', body: g`reset()
from lint import untraced
found = untraced("""Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @ready
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    @r2-draft
    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    # @r2
    @r10
    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
""")
wanted = ["A second booking is accepted", "A third booking is refused"]
assert found == wanted, f"untraced reported {found}; @ready and @r2-draft are not rule tags, @r10 is, and a tag in a comment does not count"` },
          ],
        },
      ],
    },
  );
})();
