"""The money alias in the language fixture stays a plain float."""
from language.version_features import Money, total


def test_total_of_prices_uses_the_money_alias():
    assert Money is float
    assert total([1.5, 2.5]) == 4.0
    assert total([]) == 0.0
