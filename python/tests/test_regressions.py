"""Regression tests for the input-validation fixes."""
import pytest

from orderlab.models.tax_table import TaxTable, UnknownChannel
from orderlab.services.pricing_rules import PricingRules


def test_promo_code_ignores_surrounding_whitespace():
    assert PricingRules().promo_discount('  spring10 ') == 0.10
