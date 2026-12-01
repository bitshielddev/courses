"""Hooks: each scenario gets a fresh café, so no scenario can depend on another."""

from cafe import Cafe, Clock


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
    context.form = None
