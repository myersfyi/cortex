import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Receipt,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { db } from "../db";
import { getSettings } from "../data/repo";
import { formatDate, formatMoney } from "../utils/format";
import { computeTotals } from "../utils/calc";
import {
  InvoiceStatusBadge,
  JobStatusBadge,
  QuoteStatusBadge,
} from "../components/StatusBadge";

export default function CustomerDetail() {
  const { id } = useParams();
  const settings = useLiveQuery(() => getSettings(), []);
  const data = useLiveQuery(async () => {
    if (!id) return null;
    const [customer, quotes, invoices, jobs] = await Promise.all([
      db.customers.get(id),
      db.quotes.where("customerId").equals(id).reverse().sortBy("createdAt"),
      db.invoices.where("customerId").equals(id).reverse().sortBy("createdAt"),
      db.jobs.where("customerId").equals(id).reverse().sortBy("scheduledAt"),
    ]);
    return { customer, quotes, invoices, jobs };
  }, [id]);

  if (!data) return null;
  if (!data.customer) {
    return (
      <div>
        <Link
          to="/customers"
          className="text-sm text-ink-500 inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="card p-8 text-center mt-4">Customer not found.</div>
      </div>
    );
  }
  const c = data.customer;
  const addressLine = [c.address, c.city, c.state, c.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <div>
      <Link
        to="/customers"
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2"
      >
        <ArrowLeft size={14} /> All customers
      </Link>
      <PageHeader
        title={c.name}
        subtitle={c.tags?.join(" · ")}
        actions={
          <div className="flex gap-2">
            <Link to={`/customers/${c.id}/edit`} className="btn-secondary">
              <Pencil size={16} /> Edit
            </Link>
            <Link
              to={`/quotes/new?customerId=${c.id}`}
              className="btn-primary"
            >
              <Plus size={16} /> Quote
            </Link>
          </div>
        }
      />

      <div className="grid md:grid-cols-3 gap-4">
        <section className="card p-5 md:col-span-1 space-y-3">
          {c.phone && (
            <a
              href={`tel:${c.phone}`}
              className="flex items-center gap-2 text-sm hover:text-brand-600"
            >
              <Phone size={14} className="text-ink-500" /> {c.phone}
            </a>
          )}
          {c.email && (
            <a
              href={`mailto:${c.email}`}
              className="flex items-center gap-2 text-sm hover:text-brand-600 break-all"
            >
              <Mail size={14} className="text-ink-500" /> {c.email}
            </a>
          )}
          {addressLine && (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(addressLine)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2 text-sm hover:text-brand-600"
            >
              <MapPin size={14} className="text-ink-500 mt-0.5" />
              <span>{addressLine}</span>
            </a>
          )}
          {c.propertyNotes && (
            <div className="pt-2 border-t border-ink-100">
              <div className="text-xs uppercase text-ink-500 mb-1">
                Property notes
              </div>
              <div className="text-sm whitespace-pre-wrap">
                {c.propertyNotes}
              </div>
            </div>
          )}
        </section>

        <div className="md:col-span-2 space-y-4">
          <section className="card p-4">
            <SectionHeader
              icon={CalendarDays}
              title="Jobs"
              action={
                <Link
                  to={`/jobs/new?customerId=${c.id}`}
                  className="btn-secondary btn-sm"
                >
                  <Plus size={14} /> Job
                </Link>
              }
            />
            {data.jobs.length === 0 ? (
              <div className="text-sm text-ink-500 py-3">No jobs yet.</div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {data.jobs.map((j) => (
                  <li key={j.id}>
                    <Link
                      to={`/jobs/${j.id}`}
                      className="flex items-center gap-3 py-2 hover:bg-ink-50 px-1 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{j.title}</div>
                        <div className="text-xs text-ink-500">
                          {formatDate(j.scheduledAt)}
                        </div>
                      </div>
                      <JobStatusBadge status={j.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-4">
            <SectionHeader
              icon={FileText}
              title="Quotes"
              action={
                <Link
                  to={`/quotes/new?customerId=${c.id}`}
                  className="btn-secondary btn-sm"
                >
                  <Plus size={14} /> Quote
                </Link>
              }
            />
            {data.quotes.length === 0 ? (
              <div className="text-sm text-ink-500 py-3">No quotes yet.</div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {data.quotes.map((q) => (
                  <li key={q.id}>
                    <Link
                      to={`/quotes/${q.id}`}
                      className="flex items-center gap-3 py-2 hover:bg-ink-50 px-1 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{q.number}</div>
                        <div className="text-xs text-ink-500">
                          {formatDate(q.issuedAt)}
                        </div>
                      </div>
                      <div className="font-semibold">
                        {formatMoney(
                          computeTotals(q).total,
                          settings?.currency
                        )}
                      </div>
                      <QuoteStatusBadge status={q.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-4">
            <SectionHeader
              icon={Receipt}
              title="Invoices"
              action={
                <Link
                  to={`/invoices/new?customerId=${c.id}`}
                  className="btn-secondary btn-sm"
                >
                  <Plus size={14} /> Invoice
                </Link>
              }
            />
            {data.invoices.length === 0 ? (
              <div className="text-sm text-ink-500 py-3">No invoices yet.</div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {data.invoices.map((inv) => (
                  <li key={inv.id}>
                    <Link
                      to={`/invoices/${inv.id}`}
                      className="flex items-center gap-3 py-2 hover:bg-ink-50 px-1 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {inv.number}
                        </div>
                        <div className="text-xs text-ink-500">
                          {formatDate(inv.issuedAt)}
                        </div>
                      </div>
                      <div className="font-semibold">
                        {formatMoney(
                          computeTotals(inv).total,
                          settings?.currency
                        )}
                      </div>
                      <InvoiceStatusBadge status={inv.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  action,
}: {
  icon: typeof CalendarDays;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-ink-500" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      {action}
    </div>
  );
}
