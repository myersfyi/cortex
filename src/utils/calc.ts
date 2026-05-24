import type { Invoice, LineItem, Quote } from "../types";

export function lineSubtotal(items: LineItem[]): number {
  return items.reduce(
    (sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0),
    0
  );
}

export interface Totals {
  subtotal: number;
  discount: number;
  taxableBase: number;
  tax: number;
  total: number;
}

export function computeTotals(
  doc: Pick<Quote | Invoice, "lineItems" | "taxRate" | "discount">
): Totals {
  const subtotal = lineSubtotal(doc.lineItems);
  const discount = Math.max(0, Number(doc.discount) || 0);
  const taxableBase = Math.max(0, subtotal - discount);
  const taxRate = Math.max(0, Number(doc.taxRate) || 0);
  const tax = (taxableBase * taxRate) / 100;
  const total = taxableBase + tax;
  return { subtotal, discount, taxableBase, tax, total };
}

export function amountPaid(invoice: Invoice): number {
  return (invoice.payments ?? []).reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );
}

export function balanceDue(invoice: Invoice): number {
  return Math.max(0, computeTotals(invoice).total - amountPaid(invoice));
}
