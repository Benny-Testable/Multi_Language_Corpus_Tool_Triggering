'use strict';

/** A deliberately high-complexity function (planted, fake data). */
function shippingCost(weightKg, zone, express, fragile, insured, member, coupon, value) {
  let cost = 5.0;
  if (weightKg > 30) cost += 40;
  else if (weightKg > 20) cost += 25;
  else if (weightKg > 10) cost += 12;
  else if (weightKg > 5) cost += 6;
  if (zone === 'local') cost *= 1.0;
  else if (zone === 'national') cost *= 1.4;
  else if (zone === 'regional') cost *= 1.8;
  else if (zone === 'international') cost *= 3.2;
  else cost *= 4.0;
  if (express && fragile) cost += 18;
  else if (express) cost += 12;
  else if (fragile) cost += 7;
  if (insured && value > 1000) cost += value * 0.02;
  else if (insured) cost += value * 0.01;
  if (member && coupon === 'FREESHIP') cost = 0.0;
  else if (member) cost *= 0.9;
  else if (coupon === 'HALF') cost *= 0.5;
  if (cost < 0 || (weightKg <= 0 && !express)) cost = 0.0;
  return Math.round(cost * 100) / 100;
}

module.exports = { shippingCost };
