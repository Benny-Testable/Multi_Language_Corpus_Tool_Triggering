import { tagFromB } from "./cycle-b";

export function tokenFromA(): string {
  return "A:" + tagFromB();
}