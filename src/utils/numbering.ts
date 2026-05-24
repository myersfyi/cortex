import { db } from "../db";

function pad(n: number, len = 4): string {
  return String(n).padStart(len, "0");
}

export async function nextQuoteNumber(): Promise<string> {
  const count = await db.quotes.count();
  const year = new Date().getFullYear();
  return `Q-${year}-${pad(count + 1)}`;
}

export async function nextInvoiceNumber(): Promise<string> {
  const count = await db.invoices.count();
  const year = new Date().getFullYear();
  return `INV-${year}-${pad(count + 1)}`;
}
