import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, FileText, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { QuoteStatusBadge } from "../components/StatusBadge";
import { db } from "../db";
import { getSettings } from "../data/repo";
import { computeTotals } from "../utils/calc";
import { formatDate, formatMoney } from "../utils/format";
import type { QuoteStatus } from "../types";

const FILTERS: { value: "all" | QuoteStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
];

export default function Quotes() {
  const [filter, setFilter] = useState<"all" | QuoteStatus>("all");
  const settings = useLiveQuery(() => getSettings(), []);
  const data = useLiveQuery(async () => {
    const [quotes, customers] = await Promise.all([
      db.quotes.orderBy("createdAt").reverse().toArray(),
      db.customers.toArray(),
    ]);
    const cmap = new Map(customers.map((c) => [c.id, c]));
    return { quotes, cmap };
  }, []);

  const filtered = (data?.quotes ?? []).filter(
    (q) => filter === "all" || q.status === filter
  );

  return (
    <div>
      <PageHeader
        title="Quotes"
        subtitle={`${data?.quotes.length ?? 0} total`}
        actions={
          <Link to="/quotes/new" className="btn-primary">
            <Plus size={16} /> New quote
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

      {data && data.quotes.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No quotes yet"
          description="Create your first quote to start winning jobs."
          action={
            <Link to="/quotes/new" className="btn-primary">
              <Plus size={16} /> New quote
            </Link>
          }
        />
      )}

      {filtered.length > 0 && (
        <ul className="card divide-y divide-ink-100">
          {filtered.map((q) => {
            const customer = data?.cmap.get(q.customerId);
            return (
              <li key={q.id}>
                <Link
                  to={`/quotes/${q.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {q.number}{" "}
                      <span className="text-ink-500 font-normal">
                        · {customer?.name ?? "—"}
                      </span>
                    </div>
                    <div className="text-xs text-ink-500">
                      {formatDate(q.issuedAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {formatMoney(computeTotals(q).total, settings?.currency)}
                    </div>
                    <QuoteStatusBadge status={q.status} />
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
