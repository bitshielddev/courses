from behave import given, when, then

from basket import Basket


@given("an empty basket")
def step_empty_basket(context):
    context.basket = Basket()


@when("I add a {item}")
def step_add(context, item):
    context.basket.add(item)


@then("the basket holds {count:d} items")
def step_count(context, count):
    assert context.basket.count == count, f"the basket holds {context.basket.count}"
