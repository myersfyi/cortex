import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, Phone, Plus, Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { db } from "../db";

export default function Customers() {
  const [q, setQ] = useState("");
  const customers = useLiveQuery(async () => {
    const all = await db.customers.orderBy("name").toArray();
    if (!q.trim()) return all;
    const needle = q.toLowerCase();
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(needle) ||
        c.email?.toLowerCase().includes(needle) ||
        c.phone?.toLowerCase().includes(needle) ||
        c.address?.toLowerCase().includes(needle) ||
        c.city?.toLowerCase().includes(needle)
    );
  }, [q]);

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers?.length ?? 0} on file`}
        actions={
          <Link to="/customers/new" className="btn-primary">
            <Plus size={16} /> New
          </Link>
        }
      />

      <div className="card p-3 mb-4 flex items-center gap-2">
        <Search size={16} className="text-ink-400" />
        <input
          className="flex-1 bg-transparent outline-none text-sm"
          placeholder="Search by name, phone, address…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {customers && customers.length === 0 && !q && (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Add your first customer to start sending quotes and tracking jobs."
          action={
            <Link to="/customers/new" className="btn-primary">
              <Plus size={16} /> Add customer
            </Link>
          }
        />
      )}

      {customers && customers.length === 0 && q && (
        <div className="text-sm text-ink-500 text-center py-8">
          No matches for “{q}”.
        </div>
      )}

      {customers && customers.length > 0 && (
        <ul className="card divide-y divide-ink-100">
          {customers.map((c) => (
            <li key={c.id}>
              <Link
                to={`/customers/${c.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50"
              >
                <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold">
                  {initials(c.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{c.name}</div>
                  <div className="text-xs text-ink-500 truncate flex items-center gap-2">
                    {c.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone size={12} /> {c.phone}
                      </span>
                    )}
                    {c.address && <span>{c.address}</span>}
                  </div>
                </div>
                {c.tags?.[0] && (
                  <span className="badge-violet">{c.tags[0]}</span>
                )}
                <ChevronRight size={16} className="text-ink-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
}
