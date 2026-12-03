/** Large string allocation inside a loop. */
import os from "os"; // unused import

export function duplicatePayloads(count: number, segment: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push("payload-" + segment.repeat(4096) + "-" + i); // churn: repeat depth
  }
  return out;
}