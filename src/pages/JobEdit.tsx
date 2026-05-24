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
import { db } from "../db";
import { createJob, deleteJob, updateJob } from "../data/repo";
import type { JobStatus } from "../types";
import { fromDateInput, toDateTimeInputValue } from "../utils/format";

const STATUSES: { value: JobStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function JobEdit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const existing = useLiveQuery(
    async () => (id ? await db.jobs.get(id) : undefined),
    [id]
  );

  const customerPreset = params.get("customerId") ?? "";
  const quotePreset = params.get("quoteId") ?? "";
  const invoicePreset = params.get("invoiceId") ?? "";

  const customer = useLiveQuery(
    async () =>
      customerPreset ? await db.customers.get(customerPreset) : undefined,
    [customerPreset]
  );

  const [form, setForm] = useState(() => {
    const start = new Date();
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() + 1);
    return {
      title: "",
      customerId: customerPreset,
      quoteId: quotePreset || undefined,
      invoiceId: invoicePreset || undefined,
      status: "scheduled" as JobStatus,
      scheduledAt: start.toISOString(),
      durationMinutes: 120,
      address: "",
      notes: "",
    };
  });

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        customerId: existing.customerId,
        quoteId: existing.quoteId,
        invoiceId: existing.invoiceId,
        status: existing.status,
        scheduledAt: existing.scheduledAt,
        durationMinutes: existing.durationMinutes ?? 120,
        address: existing.address ?? "",
        notes: existing.notes ?? "",
      });
    }
  }, [existing]);

  useEffect(() => {
    if (!id && customer && !form.address) {
      const addr = [customer.address, customer.city, customer.state, customer.zip]
        .filter(Boolean)
        .join(", ");
      if (addr) setForm((f) => ({ ...f, address: addr }));
    }
  }, [id, customer, form.address]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerId) {
      alert("Pick a customer");
      return;
    }
    if (!form.title.trim()) {
      alert("Add a title");
      return;
    }
    const payload = {
      title: form.title.trim(),
      customerId: form.customerId,
      quoteId: form.quoteId || undefined,
      invoiceId: form.invoiceId || undefined,
      status: form.status,
      scheduledAt: form.scheduledAt,
      durationMinutes: form.durationMinutes,
      address: form.address.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };
    if (id) {
      await updateJob(id, payload);
      navigate(`/jobs/${id}`);
    } else {
      const created = await createJob(payload);
      navigate(`/jobs/${created.id}`);
    }
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Delete this job and its photos?")) return;
    await deleteJob(id);
    navigate("/schedule");
  }

  return (
    <div>
      <Link
        to={id ? `/jobs/${id}` : "/schedule"}
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2"
      >
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader title={id ? "Edit job" : "Schedule job"} />

      <form onSubmit={onSubmit} className="card p-5 space-y-4 max-w-2xl">
        <div>
          <label className="label">Title *</label>
          <input
            className="field"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. House wash + driveway"
            autoFocus
            required
          />
        </div>
        <div>
          <label className="label">Customer *</label>
          <CustomerPicker
            value={form.customerId}
            onChange={(customerId) => setForm({ ...form, customerId })}
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">When</label>
            <input
              className="field"
              type="datetime-local"
              value={toDateTimeInputValue(form.scheduledAt)}
              onChange={(e) =>
                setForm({
                  ...form,
                  scheduledAt: fromDateInput(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input
              className="field"
              type="number"
              min={0}
              step="15"
              value={form.durationMinutes}
              onChange={(e) =>
                setForm({
                  ...form,
                  durationMinutes: parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </div>
        </div>
        <div>
          <label className="label">Status</label>
          <select
            className="field"
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as JobStatus })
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
          <label className="label">Address</label>
          <input
            className="field"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Service address (defaults to customer's)"
          />
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea
            className="field min-h-[100px]"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Bring softwash mix, gate code 4422, etc."
          />
        </div>
        <div className="flex justify-between gap-2 pt-2">
          {id ? (
            <button type="button" className="btn-danger" onClick={onDelete}>
              <Trash2 size={16} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Link
              to={id ? `/jobs/${id}` : "/schedule"}
              className="btn-secondary"
            >
              Cancel
            </Link>
            <button type="submit" className="btn-primary">
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
