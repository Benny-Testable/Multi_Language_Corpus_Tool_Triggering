/** Planted performance data: circular dependency with cycle-invoice. */
import { invoicePrefix } from "./cycle-invoice";

export function ledgerLabel(entry: string): string {
  return entry.startsWith(invoicePrefix) ? `ledger:${entry}` : entry;
}
