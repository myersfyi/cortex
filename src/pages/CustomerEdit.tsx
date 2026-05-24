import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { db } from "../db";
import {
  createCustomer,
  deleteCustomer,
  updateCustomer,
} from "../data/repo";

export default function CustomerEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = useLiveQuery(
    async () => (id ? await db.customers.get(id) : undefined),
    [id]
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    propertyNotes: "",
    tags: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name ?? "",
        email: existing.email ?? "",
        phone: existing.phone ?? "",
        address: existing.address ?? "",
        city: existing.city ?? "",
        state: existing.state ?? "",
        zip: existing.zip ?? "",
        propertyNotes: existing.propertyNotes ?? "",
        tags: (existing.tags ?? []).join(", "),
      });
    }
  }, [existing]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      alert("Name is required");
      return;
    }
    const payload = {
      name: form.name.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
      city: form.city.trim() || undefined,
      state: form.state.trim() || undefined,
      zip: form.zip.trim() || undefined,
      propertyNotes: form.propertyNotes.trim() || undefined,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    if (id) {
      await updateCustomer(id, payload);
      navigate(`/customers/${id}`);
    } else {
      const created = await createCustomer(payload);
      navigate(`/customers/${created.id}`);
    }
  }

  async function onDelete() {
    if (!id) return;
    if (
      !confirm(
        "Delete this customer? All their quotes, invoices, jobs, and photos will also be removed."
      )
    )
      return;
    await deleteCustomer(id);
    navigate("/customers");
  }

  return (
    <div>
      <Link
        to={id ? `/customers/${id}` : "/customers"}
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2"
      >
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader title={id ? "Edit customer" : "New customer"} />

      <form onSubmit={onSubmit} className="card p-5 space-y-4 max-w-2xl">
        <div>
          <label className="label">Name *</label>
          <input
            className="field"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Phone</label>
            <input
              className="field"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              className="field"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Street address</label>
          <input
            className="field"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="label">City</label>
            <input
              className="field"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div>
            <label className="label">State</label>
            <input
              className="field"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
          <div>
            <label className="label">ZIP</label>
            <input
              className="field"
              value={form.zip}
              onChange={(e) => setForm({ ...form, zip: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Property notes</label>
          <textarea
            className="field min-h-[100px]"
            value={form.propertyNotes}
            onChange={(e) =>
              setForm({ ...form, propertyNotes: e.target.value })
            }
            placeholder="Gate codes, dog warnings, surface details, repeat-customer history…"
          />
        </div>
        <div>
          <label className="label">Tags (comma-separated)</label>
          <input
            className="field"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="repeat, commercial, referral"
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
              to={id ? `/customers/${id}` : "/customers"}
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
