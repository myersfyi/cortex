import { useLiveQuery } from "dexie-react-hooks";
import {
  CalendarDays,
  ChevronRight,
  DollarSign,
  FileText,
  PlusCircle,
  Receipt,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { db } from "../db";
import { getSettings } from "../data/repo";
import {
  endOfDay,
  formatMoney,
  formatTime,
  isSameDay,
  startOfDay,
} from "../utils/format";
import { amountPaid, computeTotals } from "../utils/calc";
import {
  InvoiceStatusBadge,
  JobStatusBadge,
} from "../components/StatusBadge";

export default function Dashboard() {
  const settings = useLiveQuery(() => getSettings(), []);

  const data = useLiveQuery(async () => {
    const [customers, quotes, invoices, jobs] = await Promise.all([
      db.customers.toArray(),
      db.quotes.toArray(),
      db.invoices.toArray(),
      db.jobs.toArray(),
    ]);
    const customerMap = new Map(customers.map((c) => [c.id, c]));

    const now = new Date();
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let revenueMonth = 0;
    let outstanding = 0;
    for (const inv of invoices) {
      const paid = amountPaid(inv);
      const total = computeTotals(inv).total;
      revenueMonth += inv.payments
        .filter((p) => new Date(p.paidAt) >= startMonth)
        .reduce((s, p) => s + (Number(p.amount) || 0), 0);
      if (inv.status !== "void") outstanding += Math.max(0, total - paid);
    }

    const today = startOfDay(now);
    const todayEnd = endOfDay(now);
    const upcomingJobs = jobs
      .filter((j) => {
        const s = new Date(j.scheduledAt);
        return s >= today && j.status !== "cancelled";
      })
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      )
      .slice(0, 5);

    const todayJobs = jobs.filter((j) => {
      const s = new Date(j.scheduledAt);
      return s >= today && s <= todayEnd && j.status !== "cancelled";
    });

    const openQuotes = quotes.filter(
      (q) => q.status === "sent" || q.status === "draft"
    );
    const unpaidInvoices = invoices
      .filter(
        (inv) =>
          inv.status !== "paid" &&
          inv.status !== "void" &&
          computeTotals(inv).total - amountPaid(inv) > 0.001
      )
      .sort((a, b) => (a.dueAt ?? "").localeCompare(b.dueAt ?? ""))
      .slice(0, 5);

    return {
      customerCount: customers.length,
      jobsThisMonth: jobs.filter((j) => new Date(j.scheduledAt) >= startMonth)
        .length,
      revenueMonth,
      outstanding,
      todayCount: todayJobs.length,
      upcomingJobs,
      openQuotes,
      unpaidInvoices,
      customerMap,
    };
  }, []);

  return (
    <div>
      <PageHeader
        title={`Howdy${settings?.ownerName ? `, ${settings.ownerName}` : ""}`}
        subtitle={settings?.tagline ?? "DirtNap CRM"}
        actions={
          <div className="flex gap-2">
            <Link to="/quotes/new" className="btn-secondary">
              <PlusCircle size={16} /> Quote
            </Link>
            <Link to="/invoices/new" className="btn-secondary">
              <PlusCircle size={16} /> Invoice
            </Link>
            <Link to="/jobs/new" className="btn-primary">
              <PlusCircle size={16} /> Job
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Stat
          icon={DollarSign}
          label="Revenue this month"
          value={formatMoney(data?.revenueMonth ?? 0, settings?.currency)}
        />
        <Stat
          icon={Receipt}
          label="Outstanding"
          value={formatMoney(data?.outstanding ?? 0, settings?.currency)}
          accent="amber"
        />
        <Stat
          icon={CalendarDays}
          label="Jobs today"
          value={String(data?.todayCount ?? 0)}
        />
        <Stat
          icon={Users}
          label="Customers"
          value={String(data?.customerCount ?? 0)}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-4">
          <SectionHeader
            icon={CalendarDays}
            title="Upcoming jobs"
            link="/schedule"
            linkLabel="Schedule"
          />
          {data?.upcomingJobs.length === 0 && (
            <div className="text-sm text-ink-500 px-1 py-4">
              Nothing on the calendar yet.{" "}
              <Link to="/jobs/new" className="text-brand-600">
                Add a job
              </Link>
              .
            </div>
          )}
          <ul className="divide-y divide-ink-100">
            {data?.upcomingJobs.map((j) => {
              const customer = data.customerMap.get(j.customerId);
              const date = new Date(j.scheduledAt);
              const todayBadge = isSameDay(date, new Date());
              return (
                <li key={j.id}>
                  <Link
                    to={`/jobs/${j.id}`}
                    className="flex items-center gap-3 py-2.5 hover:bg-ink-50 rounded-lg px-1"
                  >
                    <div className="w-12 text-center">
                      <div className="text-xs text-ink-500 uppercase">
                        {date.toLocaleString("en-US", { month: "short" })}
                      </div>
                      <div className="text-lg font-semibold leading-none">
                        {date.getDate()}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{j.title}</div>
                      <div className="text-xs text-ink-500 truncate">
                        {customer?.name ?? "Unknown"} · {formatTime(j.scheduledAt)}
                        {todayBadge && (
                          <span className="ml-2 badge-blue">Today</span>
                        )}
                      </div>
                    </div>
                    <JobStatusBadge status={j.status} />
                    <ChevronRight size={16} className="text-ink-400" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card p-4">
          <SectionHeader
            icon={Receipt}
            title="Unpaid invoices"
            link="/invoices"
            linkLabel="All invoices"
          />
          {data?.unpaidInvoices.length === 0 && (
            <div className="text-sm text-ink-500 px-1 py-4">
              No outstanding invoices. Nice.
            </div>
          )}
          <ul className="divide-y divide-ink-100">
            {data?.unpaidInvoices.map((inv) => {
              const customer = data.customerMap.get(inv.customerId);
              const total = computeTotals(inv).total;
              const balance = total - amountPaid(inv);
              return (
                <li key={inv.id}>
                  <Link
                    to={`/invoices/${inv.id}`}
                    className="flex items-center gap-3 py-2.5 px-1 hover:bg-ink-50 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        {inv.number}
                      </div>
                      <div className="text-xs text-ink-500 truncate">
                        {customer?.name ?? "Unknown"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatMoney(balance, settings?.currency)}
                      </div>
                      <InvoiceStatusBadge status={inv.status} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card p-4 lg:col-span-2">
          <SectionHeader
            icon={FileText}
            title="Open quotes"
            link="/quotes"
            linkLabel="All quotes"
          />
          {data?.openQuotes.length === 0 && (
            <div className="text-sm text-ink-500 px-1 py-4">
              No open quotes. Send one to get a job on the books.
            </div>
          )}
          <ul className="divide-y divide-ink-100">
            {data?.openQuotes.slice(0, 6).map((q) => {
              const customer = data.customerMap.get(q.customerId);
              const total = computeTotals(q).total;
              return (
                <li key={q.id}>
                  <Link
                    to={`/quotes/${q.id}`}
                    className="flex items-center gap-3 py-2.5 px-1 hover:bg-ink-50 rounded-lg"
                  >
                    <Sparkles size={16} className="text-brand-500" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        {q.number} · {customer?.name ?? "Unknown"}
                      </div>
                      <div className="text-xs text-ink-500 truncate">
                        {q.lineItems.length} line item
                        {q.lineItems.length === 1 ? "" : "s"}
                      </div>
                    </div>
                    <div className="font-semibold">
                      {formatMoney(total, settings?.currency)}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string;
  accent?: "amber" | "green";
}) {
  const iconBg =
    accent === "amber"
      ? "bg-amber-100 text-amber-700"
      : accent === "green"
        ? "bg-emerald-100 text-emerald-700"
        : "bg-brand-100 text-brand-700";
  return (
    <div className="card p-4 flex items-center gap-3">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}
      >
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-ink-500 uppercase tracking-wide">{label}</div>
        <div className="font-semibold text-lg truncate">{value}</div>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  link,
  linkLabel,
}: {
  icon: typeof DollarSign;
  title: string;
  link?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-ink-500" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      {link && (
        <Link to={link} className="text-xs text-brand-600 hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
