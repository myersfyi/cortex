import { afterEach, describe, expect, it } from "vitest";
import { db } from "../db";
import {
  addPayment,
  convertQuoteToInvoice,
  createCustomer,
  createQuote,
  deleteCustomer,
  newLineItem,
} from "./repo";

async function clearAll() {
  await Promise.all([
    db.customers.clear(),
    db.services.clear(),
    db.quotes.clear(),
    db.invoices.clear(),
    db.jobs.clear(),
    db.photos.clear(),
    db.settings.clear(),
  ]);
}

afterEach(clearAll);

describe("customer cascades", () => {
  it("deleting a customer removes their quotes/invoices/jobs", async () => {
    const c = await createCustomer({ name: "Test" });
    const q = await createQuote({
      customerId: c.id,
      status: "draft",
      issuedAt: new Date().toISOString(),
      lineItems: [newLineItem({ name: "wash", quantity: 1, unitPrice: 100 })],
      taxRate: 0,
      discount: 0,
    });
    expect(await db.quotes.count()).toBe(1);
    await deleteCustomer(c.id);
    expect(await db.customers.count()).toBe(0);
    expect(await db.quotes.count()).toBe(0);
    expect(q.id).toBeTruthy();
  });
});

describe("quote → invoice conversion", () => {
  it("copies line items and links the quote", async () => {
    const c = await createCustomer({ name: "Test" });
    const q = await createQuote({
      customerId: c.id,
      status: "accepted",
      issuedAt: new Date().toISOString(),
      lineItems: [newLineItem({ name: "wash", quantity: 1, unitPrice: 200 })],
      taxRate: 0,
      discount: 0,
    });
    const inv = await convertQuoteToInvoice(q.id);
    expect(inv.customerId).toBe(c.id);
    expect(inv.quoteId).toBe(q.id);
    expect(inv.lineItems).toHaveLength(1);
    expect(inv.lineItems[0].name).toBe("wash");
    expect(inv.lineItems[0].id).not.toBe(q.lineItems[0].id);
  });
});

describe("payments", () => {
  it("adds a payment to the invoice", async () => {
    const c = await createCustomer({ name: "Test" });
    const q = await createQuote({
      customerId: c.id,
      status: "accepted",
      issuedAt: new Date().toISOString(),
      lineItems: [newLineItem({ name: "wash", quantity: 1, unitPrice: 100 })],
      taxRate: 0,
      discount: 0,
    });
    const inv = await convertQuoteToInvoice(q.id);
    await addPayment(inv.id, {
      amount: 60,
      method: "cash",
      paidAt: new Date().toISOString(),
    });
    const fresh = await db.invoices.get(inv.id);
    expect(fresh?.payments).toHaveLength(1);
    expect(fresh?.payments[0].amount).toBe(60);
  });
});
