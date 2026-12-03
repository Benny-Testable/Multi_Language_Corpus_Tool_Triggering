/** Planted performance data: circular dependency with cycle-ledger. */
import { ledgerLabel } from "./cycle-ledger";

export const invoicePrefix = "INV";

export function invoiceLabel(id: number): string {
  return ledgerLabel(`${invoicePrefix}-${id}`);
}
