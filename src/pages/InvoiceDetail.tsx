import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  CheckCircle2,
  Pencil,
  Plus,
  Printer,
  Send,
  Trash2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { InvoiceStatusBadge } from "../components/StatusBadge";
import Modal from "../components/Modal";
import { db } from "../db";
import {
  addPayment,
  getSettings,
  removePayment,
  updateInvoice,
} from "../data/repo";
import { amountPaid, computeTotals } from "../utils/calc";
import {
  formatDate,
  formatMoney,
  fromDateInput,
  toDateInputValue,
} from "../utils/format";
import type { Payment } from "../types";

export default function InvoiceDetail() {
  const { id } = useParams();
  const settings = useLiveQuery(() => getSettings(), []);
  const data = useLiveQuery(async () => {
    if (!id) return null;
    const invoice = await db.invoices.get(id);
    if (!invoice) return { invoice: null };
    const customer = await db.customers.get(invoice.customerId);
    return { invoice, customer };
  }, [id]);

  const [showPayment, setShowPayment] = useState(false);
  const [payForm, setPayForm] = useState({
    amount: 0,
    method: "cash" as Payment["method"],
    paidAt: new Date().toISOString(),
    note: "",
  });

  if (!data) return null;
  if (!data.invoice) {
    return (
      <div>
        <Link
          to="/invoices"
          className="text-sm text-ink-500 inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="card p-8 text-center mt-4">Invoice not found.</div>
      </div>
    );
  }

  const { invoice, customer } = data;
  const totals = computeTotals(invoice);
  const paid = amountPaid(invoice);
  const balance = Math.max(0, totals.total - paid);
  const addressLine = customer
    ? [customer.address, customer.city, customer.state, customer.zip]
        .filter(Boolean)
        .join(", ")
    : "";

  async function setStatus(status: typeof invoice.status) {
    await updateInvoice(invoice.id, { status });
  }

  async function recordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (payForm.amount <= 0) {
      alert("Enter an amount");
      return;
    }
    await addPayment(invoice.id, {
      amount: payForm.amount,
      method: payForm.method,
      paidAt: payForm.paidAt,
      note: payForm.note.trim() || undefined,
    });
    const fresh = await db.invoices.get(invoice.id);
    if (fresh) {
      const newTotals = computeTotals(fresh);
      const newPaid = amountPaid(fresh);
      const status =
        newPaid >= newTotals.total - 0.001
          ? "paid"
          : newPaid > 0
            ? "partial"
            : fresh.status;
      if (status !== fresh.status) {
        await updateInvoice(fresh.id, { status });
      }
    }
    setShowPayment(false);
    setPayForm({
      amount: 0,
      method: "cash",
      paidAt: new Date().toISOString(),
      note: "",
    });
  }

  async function deletePayment(pid: string) {
    if (!confirm("Remove this payment?")) return;
    await removePayment(invoice.id, pid);
  }

  return (
    <div>
      <Link
        to="/invoices"
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2 no-print"
      >
        <ArrowLeft size={14} /> All invoices
      </Link>
      <PageHeader
        title={invoice.number}
        subtitle={
          <>
            <InvoiceStatusBadge status={invoice.status} />{" "}
            <span className="ml-2 text-ink-500">
              Issued {formatDate(invoice.issuedAt)}
              {invoice.dueAt ? ` · Due ${formatDate(invoice.dueAt)}` : ""}
            </span>
          </>
        }
        actions={
          <div className="flex flex-wrap gap-2 no-print">
            <Link to={`/invoices/${invoice.id}/edit`} className="btn-secondary">
              <Pencil size={16} /> Edit
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={16} /> Print
            </button>
            {invoice.status === "draft" && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStatus("sent")}
              >
                <Send size={16} /> Mark sent
              </button>
            )}
            {invoice.status !== "paid" && balance < 0.001 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStatus("paid")}
              >
                <CheckCircle2 size={16} /> Mark paid
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowPayment(true)}
            >
              <Plus size={16} /> Record payment
            </button>
          </div>
        }
      />

      <article className="card p-6 md:p-8 max-w-3xl mx-auto print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-100 pb-4 mb-4">
          <div>
            <div className="text-xl font-semibold">{settings?.businessName}</div>
            <div className="text-xs text-ink-500 whitespace-pre-line">
              {settings?.ownerName}
              {settings?.ownerName ? "\n" : ""}
              {[settings?.phone, settings?.email]
                .filter(Boolean)
                .join(" · ")}
              {settings?.address ? `\n${settings.address}` : ""}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase text-ink-500">Invoice</div>
            <div className="font-semibold">{invoice.number}</div>
            <div className="text-xs text-ink-500">
              Issued {formatDate(invoice.issuedAt)}
            </div>
            {invoice.dueAt && (
              <div className="text-xs text-ink-500">
                Due {formatDate(invoice.dueAt)}
              </div>
            )}
          </div>
        </header>

        <section className="mb-4">
          <div className="text-xs uppercase text-ink-500 mb-1">Bill to</div>
          <div className="font-medium">{customer?.name}</div>
          {addressLine && (
            <div className="text-sm text-ink-600">{addressLine}</div>
          )}
          <div className="text-sm text-ink-600">
            {[customer?.phone, customer?.email].filter(Boolean).join(" · ")}
          </div>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-ink-500 border-b border-ink-100">
              <th className="text-left py-2">Description</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Price</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((li) => (
              <tr key={li.id} className="border-b border-ink-100/60 align-top">
                <td className="py-2">
                  <div className="font-medium">{li.name}</div>
                  {li.description && (
                    <div className="text-ink-500 text-xs whitespace-pre-wrap">
                      {li.description}
                    </div>
                  )}
                </td>
                <td className="text-right">{li.quantity}</td>
                <td className="text-right">
                  {formatMoney(li.unitPrice, settings?.currency)}
                </td>
                <td className="text-right">
                  {formatMoney(
                    (li.quantity || 0) * (li.unitPrice || 0),
                    settings?.currency
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-4">
          <dl className="w-full max-w-xs space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd>{formatMoney(totals.subtotal, settings?.currency)}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Discount</dt>
                <dd>− {formatMoney(totals.discount, settings?.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">
                Tax {invoice.taxRate ? `(${invoice.taxRate}%)` : ""}
              </dt>
              <dd>{formatMoney(totals.tax, settings?.currency)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-ink-200">
              <dt>Total</dt>
              <dd>{formatMoney(totals.total, settings?.currency)}</dd>
            </div>
            <div className="flex justify-between text-sm pt-1">
              <dt className="text-ink-500">Paid</dt>
              <dd>{formatMoney(paid, settings?.currency)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <dt>Balance due</dt>
              <dd className={balance > 0 ? "text-red-700" : "text-emerald-700"}>
                {formatMoney(balance, settings?.currency)}
              </dd>
            </div>
          </dl>
        </div>

        {invoice.notes && (
          <section className="mt-4 pt-4 border-t border-ink-100">
            <div className="text-xs uppercase text-ink-500 mb-1">Notes</div>
            <div className="text-sm whitespace-pre-wrap">{invoice.notes}</div>
          </section>
        )}

        {settings?.invoiceTerms && (
          <section className="mt-4 pt-4 border-t border-ink-100">
            <div className="text-xs uppercase text-ink-500 mb-1">Terms</div>
            <div className="text-sm whitespace-pre-wrap text-ink-600">
              {settings.invoiceTerms}
            </div>
          </section>
        )}
      </article>

      {invoice.payments.length > 0 && (
        <section className="card p-5 mt-4 max-w-3xl mx-auto no-print">
          <h2 className="font-semibold mb-3">Payments</h2>
          <ul className="divide-y divide-ink-100">
            {invoice.payments.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 py-2 text-sm"
              >
                <div className="flex-1">
                  <div className="font-medium">
                    {formatMoney(p.amount, settings?.currency)}
                    <span className="ml-2 text-ink-500 font-normal capitalize">
                      {p.method}
                    </span>
                  </div>
                  <div className="text-xs text-ink-500">
                    {formatDate(p.paidAt)}
                    {p.note ? ` · ${p.note}` : ""}
                  </div>
                </div>
                <button
                  className="btn-ghost btn-sm text-red-600"
                  onClick={() => deletePayment(p.id)}
                  aria-label="Remove payment"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        title="Record payment"
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() => setShowPayment(false)}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              form="record-payment-form"
              type="submit"
            >
              Save
            </button>
          </>
        }
      >
        <form
          id="record-payment-form"
          onSubmit={recordPayment}
          className="space-y-3"
        >
          <div>
            <label className="label">Amount</label>
            <input
              className="field"
              type="number"
              min={0}
              step="0.01"
              autoFocus
              value={payForm.amount || ""}
              onChange={(e) =>
                setPayForm({
                  ...payForm,
                  amount: parseFloat(e.target.value) || 0,
                })
              }
            />
            <button
              type="button"
              className="text-xs text-brand-600 mt-1"
              onClick={() => setPayForm({ ...payForm, amount: balance })}
            >
              Use balance ({formatMoney(balance, settings?.currency)})
            </button>
          </div>
          <div>
            <label className="label">Method</label>
            <select
              className="field"
              value={payForm.method}
              onChange={(e) =>
                setPayForm({
                  ...payForm,
                  method: e.target.value as Payment["method"],
                })
              }
            >
              <option value="cash">Cash</option>
              <option value="check">Check</option>
              <option value="card">Card</option>
              <option value="transfer">Transfer (Venmo/Zelle/etc)</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              className="field"
              type="date"
              value={toDateInputValue(payForm.paidAt)}
              onChange={(e) =>
                setPayForm({
                  ...payForm,
                  paidAt: fromDateInput(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="label">Note</label>
            <input
              className="field"
              value={payForm.note}
              onChange={(e) =>
                setPayForm({ ...payForm, note: e.target.value })
              }
              placeholder="Check #, reference, etc."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
