import { describe, expect, it } from "vitest";
import { amountPaid, balanceDue, computeTotals, lineSubtotal } from "./calc";
import type { Invoice } from "../types";

describe("computeTotals", () => {
  it("subtotals quantity * unit price", () => {
    const t = computeTotals({
      lineItems: [
        { id: "a", name: "x", quantity: 2, unitPrice: 50 },
        { id: "b", name: "y", quantity: 1, unitPrice: 100 },
      ],
      taxRate: 0,
      discount: 0,
    });
    expect(t.subtotal).toBe(200);
    expect(t.total).toBe(200);
  });

  it("applies discount before tax", () => {
    const t = computeTotals({
      lineItems: [{ id: "a", name: "x", quantity: 1, unitPrice: 100 }],
      taxRate: 10,
      discount: 20,
    });
    expect(t.taxableBase).toBe(80);
    expect(t.tax).toBeCloseTo(8);
    expect(t.total).toBeCloseTo(88);
  });

  it("clamps negative discount and tax", () => {
    const t = computeTotals({
      lineItems: [{ id: "a", name: "x", quantity: 1, unitPrice: 100 }],
      taxRate: -5,
      discount: -50,
    });
    expect(t.discount).toBe(0);
    expect(t.tax).toBe(0);
    expect(t.total).toBe(100);
  });

  it("handles empty line items", () => {
    const t = computeTotals({ lineItems: [], taxRate: 10, discount: 0 });
    expect(t.subtotal).toBe(0);
    expect(t.total).toBe(0);
  });
});

describe("payments", () => {
  const inv: Invoice = {
    id: "i",
    number: "INV-1",
    customerId: "c",
    status: "sent",
    issuedAt: "",
    lineItems: [{ id: "a", name: "x", quantity: 1, unitPrice: 100 }],
    payments: [
      {
        id: "p1",
        amount: 30,
        method: "cash",
        paidAt: "",
      },
      {
        id: "p2",
        amount: 25,
        method: "card",
        paidAt: "",
      },
    ],
    createdAt: "",
    updatedAt: "",
  };

  it("amountPaid sums payments", () => {
    expect(amountPaid(inv)).toBe(55);
  });

  it("balanceDue subtracts from total", () => {
    expect(balanceDue(inv)).toBe(45);
  });
});

describe("lineSubtotal", () => {
  it("treats missing values as zero", () => {
    expect(
      lineSubtotal([
        { id: "a", name: "x", quantity: NaN, unitPrice: 10 },
        { id: "b", name: "y", quantity: 2, unitPrice: NaN },
      ])
    ).toBe(0);
  });
});
