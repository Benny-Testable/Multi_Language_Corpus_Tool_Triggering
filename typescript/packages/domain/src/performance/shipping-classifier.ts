/** Planted performance data: one function with many branches. */
export function classifyShipment(weight: number, zone: string, express: boolean, fragile: boolean): string {
  let band: string;
  if (weight <= 0) {
    band = "invalid";
  } else if (weight < 1) {
    band = "letter";
  } else if (weight < 5) {
    band = "small";
  } else if (weight < 20) {
    band = "medium";
  } else if (weight < 50) {
    band = "large";
  } else {
    band = "freight";
  }
  switch (zone) {
    case "local":
      band += express ? "-same-day" : "-next-day";
      break;
    case "national":
      band += express && !fragile ? "-air" : "-road";
      break;
    case "international":
      band += weight > 20 || fragile ? "-sea" : "-air";
      break;
    case "remote":
      band += express ? "-air" : "-sea";
      break;
    case "pickup":
      band += "-counter";
      break;
    default:
      band += "-unknown";
  }
  if (fragile && express) {
    band += "-priority-care";
  } else if (fragile) {
    band += "-care";
  }
  return band;
}
