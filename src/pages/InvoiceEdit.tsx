import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import CustomerPicker from "../components/CustomerPicker";
import LineItemsEditor from "../components/LineItemsEditor";
import { db } from "../db";
import {
  createInvoice,
  deleteInvoice,
  getSettings,
  newLineItem,
  updateInvoice,
} from "../data/repo";
import type { InvoiceStatus, LineItem } from "../types";
import { computeTotals } from "../utils/calc";
import {
  formatMoney,
  fromDateInput,
  toDateInputValue,
} from "../utils/format";

const STATUSES: { value: InvoiceStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "partial", label: "Partial" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "void", label: "Void" },
];

export default function InvoiceEdit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const settings = useLiveQuery(() => getSettings(), []);
  const existing = useLiveQuery(
    async () => (id ? await db.invoices.get(id) : undefined),
    [id]
  );

  const [form, setForm] = useState({
    customerId: params.get("customerId") ?? "",
    status: "draft" as InvoiceStatus,
    issuedAt: new Date().toISOString(),
    dueAt: undefined as string | undefined,
    lineItems: [newLineItem()] as LineItem[],
    notes: "",
    taxRate: 0,
    discount: 0,
  });

  useEffect(() => {
    if (existing) {
      setForm({
        customerId: existing.customerId,
        status: existing.status,
        issuedAt: existing.issuedAt,
        dueAt: existing.dueAt,
        lineItems: existing.lineItems,
        notes: existing.notes ?? "",
        taxRate: existing.taxRate ?? 0,
        discount: existing.discount ?? 0,
      });
    }
  }, [existing]);

  useEffect(() => {
    if (!id && settings) {
      const due = new Date();
      due.setDate(due.getDate() + (settings.invoiceDueDays ?? 7));
      setForm((f) => ({
        ...f,
        dueAt: f.dueAt ?? due.toISOString(),
        taxRate: settings.taxRate ?? 0,
      }));
    }
  }, [id, settings]);

  const totals = computeTotals(form);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerId) {
      alert("Pick a customer");
      return;
    }
    if (form.lineItems.length === 0) {
      alert("Add at least one line item");
      return;
    }
    const cleaned = form.lineItems.filter(
      (li) => li.name.trim() || li.unitPrice > 0
    );
    const payload = {
      customerId: form.customerId,
      status: form.status,
      issuedAt: form.issuedAt,
      dueAt: form.dueAt,
      lineItems: cleaned,
      notes: form.notes.trim() || undefined,
      taxRate: form.taxRate,
      discount: form.discount,
      payments: existing?.payments ?? [],
    };
    if (id) {
      await updateInvoice(id, payload);
      navigate(`/invoices/${id}`);
    } else {
      const created = await createInvoice(payload);
      navigate(`/invoices/${created.id}`);
    }
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Delete this invoice?")) return;
    await deleteInvoice(id);
    navigate("/invoices");
  }

  return (
    <div>
      <Link
        to={id ? `/invoices/${id}` : "/invoices"}
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2"
      >
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader
        title={
          id ? `Edit invoice ${existing?.number ?? ""}` : "New invoice"
        }
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="card p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <label className="label">Customer *</label>
            <CustomerPicker
              value={form.customerId}
              onChange={(customerId) => setForm({ ...form, customerId })}
              required
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="field"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as InvoiceStatus })
              }
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Issued</label>
            <input
              className="field"
              type="date"
              value={toDateInputValue(form.issuedAt)}
              onChange={(e) =>
                setForm({ ...form, issuedAt: fromDateInput(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label">Due</label>
            <input
              className="field"
              type="date"
              value={toDateInputValue(form.dueAt)}
              onChange={(e) =>
                setForm({
                  ...form,
                  dueAt: e.target.value
                    ? fromDateInput(e.target.value)
                    : undefined,
                })
              }
            />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-3">Line items</h2>
          <LineItemsEditor
            items={form.lineItems}
            onChange={(lineItems) => setForm({ ...form, lineItems })}
            currency={settings?.currency}
          />
        </div>

        <div className="card p-5 grid md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="label">Notes (shown on invoice)</label>
              <textarea
                className="field min-h-[100px]"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Discount</label>
                <input
                  className="field"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.discount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discount: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="label">Tax rate %</label>
                <input
                  className="field"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.taxRate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      taxRate: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
          </div>
          <div className="bg-ink-50 rounded-xl p-4 self-start">
            <dl className="space-y-1 text-sm">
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
                <dt className="text-ink-500">Tax</dt>
                <dd>{formatMoney(totals.tax, settings?.currency)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-ink-200">
                <dt>Total</dt>
                <dd>{formatMoney(totals.total, settings?.currency)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex justify-between gap-2">
          {id ? (
            <button type="button" className="btn-danger" onClick={onDelete}>
              <Trash2 size={16} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Link
              to={id ? `/invoices/${id}` : "/invoices"}
              className="btn-secondary"
            >
              Cancel
            </Link>
            <button type="submit" className="btn-primary">
              Save invoice
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
