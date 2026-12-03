import { tokenFromA } from "./cycle-a";

export function tagFromB(): string {
  return tokenFromA() + ":B";
}