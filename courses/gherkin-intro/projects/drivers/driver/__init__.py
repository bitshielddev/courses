"""Drivers: the café's operations in the glossary's words, over one way in to the system.

Step definitions talk to a driver, never to the café itself. Two drivers do the same job:
CafeDriver calls the café's Python objects, JsonDriver sends requests to its JSON interface.
A refusal is raised as cafe.Refused by both, with the café's reason as the message.

make_driver() picks one from the environment variable CAFE_DRIVER ("python" or "json").
"""

import os

from driver.in_process import CafeDriver
from driver.json_api import JsonDriver


def make_driver():
    name = os.environ.get("CAFE_DRIVER", "python")
    return {"python": CafeDriver, "json": JsonDriver}[name]()


__all__ = ["CafeDriver", "JsonDriver", "make_driver"]
