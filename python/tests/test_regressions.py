"""Regression tests for the input-validation fixes."""
import pytest

from orderlab.models.tax_table import TaxTable, UnknownChannel
from orderlab.services.pricing_rules import PricingRules


def test_promo_code_ignores_surrounding_whitespace():
    assert PricingRules().promo_discount('  spring10 ') == 0.10


def test_negative_discount_cap_is_rejected():
    with pytest.raises(ValueError):
        PricingRules(max_combined=-0.1)


def test_tax_channel_lookup_ignores_case_and_whitespace():
    assert TaxTable().rate_for(' Retail ', 'US') == 0.0825
    with pytest.raises(UnknownChannel):
        TaxTable().rate_for('kiosk', 'US')


def test_volume_bonus_rejects_negative_units():
    with pytest.raises(ValueError):
        PricingRules().volume_bonus(-1)
