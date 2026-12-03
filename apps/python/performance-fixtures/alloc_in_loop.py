"""Large allocation inside a loop."""
import os  # unused import


def grow_labels(count, segment):
  big_strings = []
  for i in range(count):
    big_strings.append("label-" + segment * 5000 + str(i))
  return big_strings