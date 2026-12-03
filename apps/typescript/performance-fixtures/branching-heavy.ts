/** Branch-heavy classification for complexity tooling. */
export function scoreParcel(
  weight: number,
  region: string,
  tier: string,
  promo: boolean,
  hazmat: boolean,
  express: boolean,
  zone: number,
): number {
  if (weight < 0) {
    return -1;
  }
  if (hazmat) {
    if (region === "US") {
      if (zone > 5) {
        return 90;
      }
      if (zone > 2) {
        return 70;
      }
      return 50;
    }
    if (region === "EU") {
      return 65;
    }
    return 80;
  }
  if (express) {
    if (tier === "gold") {
      return 30;
    }
    if (tier === "silver") {
      return 40;
    }
    return 55;
  }
  return promo ? 10 : 5;
}