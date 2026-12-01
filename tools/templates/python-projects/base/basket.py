"""A sample system under test. Replace it with the course's own."""


class Basket:
    def __init__(self):
        self.items = []

    def add(self, item):
        self.items.append(item)

    @property
    def count(self):
        return len(self.items)
