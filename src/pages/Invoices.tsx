import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, Plus, Receipt } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { InvoiceStatusBadge } from "../components/StatusBadge";
import { db } from "../db";
import { getSettings } from "../data/repo";
import { amountPaid, computeTotals } from "../utils/calc";
import { formatDate, formatMoney } from "../utils/format";
import type { InvoiceStatus } from "../types";

const FILTERS: { value: "all" | "unpaid" | InvoiceStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unpaid", label: "Unpaid" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
];

export default function Invoices() {
  const [filter, setFilter] = useState<"all" | "unpaid" | InvoiceStatus>("all");
  const settings = useLiveQuery(() => getSettings(), []);
  const data = useLiveQuery(async () => {
    const [invoices, customers] = await Promise.all([
      db.invoices.orderBy("createdAt").reverse().toArray(),
      db.customers.toArray(),
    ]);
    const cmap = new Map(customers.map((c) => [c.id, c]));
    return { invoices, cmap };
  }, []);

  const filtered = (data?.invoices ?? []).filter((inv) => {
    if (filter === "all") return true;
    if (filter === "unpaid") {
      if (inv.status === "paid" || inv.status === "void") return false;
      return computeTotals(inv).total - amountPaid(inv) > 0.001;
    }
    return inv.status === filter;
  });

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle={`${data?.invoices.length ?? 0} total`}
        actions={
          <Link to="/invoices/new" className="btn-primary">
            <Plus size={16} /> New invoice
          </Link>
        }
      />

      <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
              filter === f.value
                ? "bg-brand-600 text-white"
                : "bg-ink-100 text-ink-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {data && data.invoices.length === 0 && (
        <EmptyState
          icon={Receipt}
          title="No invoices yet"
          description="Convert a quote, or create one from scratch."
          action={
            <Link to="/invoices/new" className="btn-primary">
              <Plus size={16} /> New invoice
            </Link>
          }
        />
      )}

      {filtered.length > 0 && (
        <ul className="card divide-y divide-ink-100">
          {filtered.map((inv) => {
            const customer = data?.cmap.get(inv.customerId);
            const total = computeTotals(inv).total;
            const paid = amountPaid(inv);
            const balance = Math.max(0, total - paid);
            return (
              <li key={inv.id}>
                <Link
                  to={`/invoices/${inv.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {inv.number}{" "}
                      <span className="text-ink-500 font-normal">
                        · {customer?.name ?? "—"}
                      </span>
                    </div>
                    <div className="text-xs text-ink-500">
                      {inv.dueAt ? `Due ${formatDate(inv.dueAt)}` : `Issued ${formatDate(inv.issuedAt)}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {formatMoney(balance, settings?.currency)}
                    </div>
                    <InvoiceStatusBadge status={inv.status} />
                  </div>
                  <ChevronRight size={16} className="text-ink-400" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
