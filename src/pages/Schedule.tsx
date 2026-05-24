import { useLiveQuery } from "dexie-react-hooks";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { JobStatusBadge } from "../components/StatusBadge";
import { db } from "../db";
import { formatTime, isSameDay, startOfDay } from "../utils/format";

type View = "day" | "week" | "list";

export default function Schedule() {
  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const data = useLiveQuery(async () => {
    const [jobs, customers] = await Promise.all([
      db.jobs.orderBy("scheduledAt").toArray(),
      db.customers.toArray(),
    ]);
    const cmap = new Map(customers.map((c) => [c.id, c]));
    return { jobs, cmap };
  }, []);

  const weekStart = useMemo(() => {
    const d = new Date(cursor);
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    return startOfDay(d);
  }, [cursor]);

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  function shift(delta: number) {
    const d = new Date(cursor);
    if (view === "day") d.setDate(d.getDate() + delta);
    else d.setDate(d.getDate() + delta * 7);
    setCursor(startOfDay(d));
  }

  function jobsFor(day: Date) {
    return (data?.jobs ?? []).filter((j) => isSameDay(new Date(j.scheduledAt), day));
  }

  const upcoming = (data?.jobs ?? [])
    .filter((j) => new Date(j.scheduledAt) >= startOfDay(new Date()))
    .filter((j) => j.status !== "cancelled");

  return (
    <div>
      <PageHeader
        title="Schedule"
        actions={
          <Link to="/jobs/new" className="btn-primary">
            <Plus size={16} /> New job
          </Link>
        }
      />

      <div className="card p-3 mb-4 flex items-center gap-2 flex-wrap">
        <div className="flex bg-ink-100 rounded-lg p-0.5">
          {(["day", "week", "list"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 text-xs font-medium rounded ${
                view === v ? "bg-white shadow-sm" : "text-ink-600"
              }`}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
        {view !== "list" && (
          <>
            <button
              onClick={() => shift(-1)}
              className="btn-ghost btn-sm"
              aria-label="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCursor(startOfDay(new Date()))}
              className="btn-secondary btn-sm"
            >
              Today
            </button>
            <button
              onClick={() => shift(1)}
              className="btn-ghost btn-sm"
              aria-label="Next"
            >
              <ChevronRight size={16} />
            </button>
            <div className="text-sm font-medium text-ink-700 ml-2">
              {view === "day"
                ? cursor.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })
                : `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${days[6].toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
            </div>
          </>
        )}
      </div>

      {data && data.jobs.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="Nothing scheduled"
          description="Schedule a job to start filling out the calendar."
          action={
            <Link to="/jobs/new" className="btn-primary">
              <Plus size={16} /> Schedule a job
            </Link>
          }
        />
      )}

      {view === "day" && data && (
        <DayList
          day={cursor}
          jobs={jobsFor(cursor)}
          cmap={data.cmap}
          empty="No jobs today."
        />
      )}

      {view === "week" && data && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {days.map((d) => (
            <DayColumn
              key={d.toISOString()}
              day={d}
              jobs={jobsFor(d)}
              cmap={data.cmap}
            />
          ))}
        </div>
      )}

      {view === "list" && data && (
        <div className="card divide-y divide-ink-100">
          {upcoming.length === 0 && (
            <div className="p-6 text-sm text-ink-500 text-center">
              Nothing upcoming.
            </div>
          )}
          {upcoming.map((j) => {
            const customer = data.cmap.get(j.customerId);
            const d = new Date(j.scheduledAt);
            return (
              <Link
                to={`/jobs/${j.id}`}
                key={j.id}
                className="flex items-center gap-3 p-3 hover:bg-ink-50"
              >
                <div className="w-12 text-center">
                  <div className="text-xs text-ink-500 uppercase">
                    {d.toLocaleString("en-US", { month: "short" })}
                  </div>
                  <div className="text-lg font-semibold leading-none">
                    {d.getDate()}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{j.title}</div>
                  <div className="text-xs text-ink-500 truncate">
                    {customer?.name ?? "—"} · {formatTime(j.scheduledAt)}
                  </div>
                </div>
                <JobStatusBadge status={j.status} />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DayColumn({
  day,
  jobs,
  cmap,
}: {
  day: Date;
  jobs: any[];
  cmap: Map<string, any>;
}) {
  const isToday = isSameDay(day, new Date());
  return (
    <div className={`card p-3 ${isToday ? "ring-2 ring-brand-500" : ""}`}>
      <div className="text-xs uppercase text-ink-500">
        {day.toLocaleString("en-US", { weekday: "short" })}
      </div>
      <div className="text-lg font-semibold mb-2">{day.getDate()}</div>
      {jobs.length === 0 ? (
        <div className="text-xs text-ink-400">—</div>
      ) : (
        <ul className="space-y-2">
          {jobs.map((j) => {
            const c = cmap.get(j.customerId);
            return (
              <li key={j.id}>
                <Link
                  to={`/jobs/${j.id}`}
                  className="block p-2 bg-ink-50 hover:bg-ink-100 rounded-lg"
                >
                  <div className="text-xs text-ink-500">
                    {formatTime(j.scheduledAt)}
                  </div>
                  <div className="text-sm font-medium truncate">{j.title}</div>
                  <div className="text-xs text-ink-500 truncate">
                    {c?.name ?? "—"}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function DayList({
  day,
  jobs,
  cmap,
  empty,
}: {
  day: Date;
  jobs: any[];
  cmap: Map<string, any>;
  empty: string;
}) {
  void day;
  if (jobs.length === 0) {
    return (
      <div className="card p-6 text-sm text-ink-500 text-center">{empty}</div>
    );
  }
  return (
    <div className="card divide-y divide-ink-100">
      {jobs.map((j) => {
        const c = cmap.get(j.customerId);
        return (
          <Link
            to={`/jobs/${j.id}`}
            key={j.id}
            className="flex items-center gap-3 p-3 hover:bg-ink-50"
          >
            <div className="font-mono text-sm text-ink-600 w-16">
              {formatTime(j.scheduledAt)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{j.title}</div>
              <div className="text-xs text-ink-500 truncate">
                {c?.name ?? "—"}
                {j.durationMinutes ? ` · ${j.durationMinutes} min` : ""}
              </div>
            </div>
            <JobStatusBadge status={j.status} />
          </Link>
        );
      })}
    </div>
  );
}

