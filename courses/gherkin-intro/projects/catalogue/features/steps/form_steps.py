"""Legacy steps from the café's first suite, written against its booking form.

They describe clicks and a database table instead of behaviour. They are kept so that old
features still run while they are rewritten: lessons 5, 11 and 13 rewrite them. Set the
environment variable CAFE_FORM=redesigned to run against the redesigned form, whose labels changed.
"""

import os

from behave import given, then, when

from cafe import Refused

LABELS = {
    "current": {"page": "Book a repair", "item": "Item", "book": "Book"},
    "redesigned": {"page": "Get something fixed", "item": "What needs fixing?", "book": "Reserve"},
}


class Form:
    def __init__(self, cafe, visitor):
        self.cafe = cafe
        self.visitor = visitor
        self.labels = LABELS[os.environ.get("CAFE_FORM", "current")]
        self.page = None
        self.fields = {}
        self.shown = ""

    def open(self):
        self.page = self.labels["page"]
        self.shown = self.page

    def fill(self, field, value):
        assert self.page, "the booking page is not open"
        assert field == self.labels["item"], f"there is no field called {field!r} on the page"
        self.fields[field] = value

    def click(self, button):
        assert self.page, "the booking page is not open"
        assert button == self.labels["book"], f"there is no button called {button!r} on the page"
        item = self.fields.get(self.labels["item"], "")
        try:
            booking = self.cafe.book(self.visitor, item)
            self.shown = f"Booked: {booking.slot} at the {booking.bench} bench"
        except Refused as refusal:
            self.shown = f"Sorry: {refusal}"


@given("{visitor} is logged in")
def step_logged_in(context, visitor):
    context.form = Form(context.cafe, visitor)


@when("{visitor} opens the booking page")
def step_opens_page(context, visitor):
    context.form = getattr(context, "form", None) or Form(context.cafe, visitor)
    context.form.open()


@when('{visitor} chooses "{option}" in the "{field}" list')
def step_chooses(context, visitor, option, field):
    context.form.fill(field, option)


@when('{visitor} clicks "{button}"')
def step_clicks(context, visitor, button):
    context.form.click(button)


@then('the page shows "{text}"')
def step_page_shows(context, text):
    assert text in context.form.shown, f"the page shows {context.form.shown!r}"


@then("the bookings table has {count:d} rows")
def step_table_rows(context, count):
    rows = [b for b in context.cafe.bookings if b.status != "cancelled"]
    assert len(rows) == count, f"the bookings table has {len(rows)} rows"


@then('the bookings table has a row for "{visitor}"')
def step_table_row_for(context, visitor):
    assert any(b.visitor == visitor for b in context.cafe.bookings), f"no row for {visitor!r}"
