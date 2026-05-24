import { useLiveQuery } from "dexie-react-hooks";
import {
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Wrench,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import { db } from "../db";
import {
  createService,
  deleteService,
  getSettings,
  saveSettings,
  updateService,
} from "../data/repo";
import { downloadBlob, exportBackup, importBackup } from "../utils/backup";
import { formatMoney } from "../utils/format";
import type { Service } from "../types";

export default function Settings() {
  const settings = useLiveQuery(() => getSettings(), []);
  const services = useLiveQuery(() => db.services.orderBy("name").toArray(), []);
  const importRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    taxRate: 0,
    currency: "USD",
    quoteTerms: "",
    invoiceTerms: "",
    invoiceDueDays: 7,
    quoteValidDays: 30,
    tagline: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        businessName: settings.businessName,
        ownerName: settings.ownerName ?? "",
        phone: settings.phone ?? "",
        email: settings.email ?? "",
        address: settings.address ?? "",
        taxRate: settings.taxRate,
        currency: settings.currency,
        quoteTerms: settings.quoteTerms ?? "",
        invoiceTerms: settings.invoiceTerms ?? "",
        invoiceDueDays: settings.invoiceDueDays,
        quoteValidDays: settings.quoteValidDays,
        tagline: settings.tagline ?? "",
      });
    }
  }, [settings]);

  const [editing, setEditing] = useState<Service | null>(null);
  const [showService, setShowService] = useState(false);
  const [svcForm, setSvcForm] = useState({
    name: "",
    description: "",
    defaultPrice: 0,
    unit: "",
  });

  async function saveBusiness(e: React.FormEvent) {
    e.preventDefault();
    await saveSettings({
      businessName: form.businessName.trim() || "DirtNap Pressure Washing",
      ownerName: form.ownerName.trim() || undefined,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      address: form.address.trim() || undefined,
      taxRate: form.taxRate || 0,
      currency: form.currency.trim() || "USD",
      quoteTerms: form.quoteTerms.trim() || undefined,
      invoiceTerms: form.invoiceTerms.trim() || undefined,
      invoiceDueDays: form.invoiceDueDays || 7,
      quoteValidDays: form.quoteValidDays || 30,
      tagline: form.tagline.trim() || undefined,
    });
    alert("Saved");
  }

  function openServiceEditor(svc?: Service) {
    if (svc) {
      setEditing(svc);
      setSvcForm({
        name: svc.name,
        description: svc.description ?? "",
        defaultPrice: svc.defaultPrice,
        unit: svc.unit ?? "",
      });
    } else {
      setEditing(null);
      setSvcForm({ name: "", description: "", defaultPrice: 0, unit: "" });
    }
    setShowService(true);
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!svcForm.name.trim()) {
      alert("Name is required");
      return;
    }
    const payload = {
      name: svcForm.name.trim(),
      description: svcForm.description.trim() || undefined,
      defaultPrice: svcForm.defaultPrice || 0,
      unit: svcForm.unit.trim() || undefined,
    };
    if (editing) {
      await updateService(editing.id, payload);
    } else {
      await createService(payload);
    }
    setShowService(false);
  }

  async function onExport() {
    const blob = await exportBackup();
    const ts = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `dirtnap-backup-${ts}.json`);
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !confirm(
        "Import will REPLACE all current data with the backup contents. Continue?"
      )
    ) {
      e.target.value = "";
      return;
    }
    try {
      await importBackup(file);
      alert("Imported.");
    } catch (err) {
      alert(`Import failed: ${(err as Error).message}`);
    } finally {
      e.target.value = "";
    }
  }

  async function wipeAll() {
    if (
      !confirm(
        "Erase ALL data (customers, quotes, invoices, jobs, photos)? This cannot be undone."
      )
    )
      return;
    await db.transaction(
      "rw",
      [db.customers, db.services, db.quotes, db.invoices, db.jobs, db.photos],
      async () => {
        await Promise.all([
          db.customers.clear(),
          db.services.clear(),
          db.quotes.clear(),
          db.invoices.clear(),
          db.jobs.clear(),
          db.photos.clear(),
        ]);
      }
    );
    alert("All data erased.");
  }

  return (
    <div>
      <PageHeader title="Settings" />

      <form
        onSubmit={saveBusiness}
        className="card p-5 space-y-4 max-w-2xl mb-4"
      >
        <h2 className="font-semibold">Business info</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <label className="label">Business name</label>
            <input
              className="field"
              value={form.businessName}
              onChange={(e) =>
                setForm({ ...form, businessName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Owner name</label>
            <input
              className="field"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Tagline</label>
            <input
              className="field"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Phone</label>
            <input
              className="field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              className="field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Address</label>
            <input
              className="field"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Tax rate %</label>
            <input
              className="field"
              type="number"
              step="0.01"
              min={0}
              value={form.taxRate}
              onChange={(e) =>
                setForm({
                  ...form,
                  taxRate: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <label className="label">Currency</label>
            <input
              className="field"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Quote valid (days)</label>
            <input
              className="field"
              type="number"
              min={1}
              value={form.quoteValidDays}
              onChange={(e) =>
                setForm({
                  ...form,
                  quoteValidDays: parseInt(e.target.value, 10) || 30,
                })
              }
            />
          </div>
          <div>
            <label className="label">Invoice due (days)</label>
            <input
              className="field"
              type="number"
              min={0}
              value={form.invoiceDueDays}
              onChange={(e) =>
                setForm({
                  ...form,
                  invoiceDueDays: parseInt(e.target.value, 10) || 7,
                })
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Quote terms</label>
            <textarea
              className="field min-h-[80px]"
              value={form.quoteTerms}
              onChange={(e) =>
                setForm({ ...form, quoteTerms: e.target.value })
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Invoice terms</label>
            <textarea
              className="field min-h-[80px]"
              value={form.invoiceTerms}
              onChange={(e) =>
                setForm({ ...form, invoiceTerms: e.target.value })
              }
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            Save business info
          </button>
        </div>
      </form>

      <section className="card p-5 max-w-2xl mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold inline-flex items-center gap-2">
            <Wrench size={16} className="text-ink-500" /> Service catalog
          </h2>
          <button
            className="btn-primary btn-sm"
            onClick={() => openServiceEditor()}
          >
            <Plus size={14} /> Add service
          </button>
        </div>
        {services && services.length === 0 ? (
          <div className="text-sm text-ink-500 py-2">
            No services yet. Add reusable services to speed up quotes.
          </div>
        ) : (
          <ul className="divide-y divide-ink-100">
            {services?.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 py-2 text-sm"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">
                    {s.name}{" "}
                    {s.unit && (
                      <span className="text-ink-500 font-normal">
                        / {s.unit}
                      </span>
                    )}
                  </div>
                  {s.description && (
                    <div className="text-xs text-ink-500 truncate">
                      {s.description}
                    </div>
                  )}
                </div>
                <div className="font-semibold">
                  {formatMoney(s.defaultPrice, settings?.currency)}
                </div>
                <button
                  className="btn-ghost btn-sm"
                  onClick={() => openServiceEditor(s)}
                  aria-label="Edit service"
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="btn-ghost btn-sm text-red-600"
                  onClick={async () => {
                    if (confirm(`Delete service “${s.name}”?`)) {
                      await deleteService(s.id);
                    }
                  }}
                  aria-label="Delete service"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5 max-w-2xl space-y-3">
        <h2 className="font-semibold">Data</h2>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={onExport}>
            <Download size={16} /> Export backup
          </button>
          <button
            className="btn-secondary"
            onClick={() => importRef.current?.click()}
          >
            <Upload size={16} /> Import backup
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={onImport}
          />
          <button className="btn-danger" onClick={wipeAll}>
            <Trash2 size={16} /> Erase all data
          </button>
        </div>
        <p className="text-xs text-ink-500">
          All data is stored only in this browser. Back up regularly. Imports
          replace existing data.
        </p>
      </section>

      <Modal
        open={showService}
        onClose={() => setShowService(false)}
        title={editing ? "Edit service" : "Add service"}
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() => setShowService(false)}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              form="service-form"
              type="submit"
            >
              Save
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={saveService} className="space-y-3">
          <div>
            <label className="label">Name *</label>
            <input
              className="field"
              autoFocus
              value={svcForm.name}
              onChange={(e) =>
                setSvcForm({ ...svcForm, name: e.target.value })
              }
              required
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="field min-h-[60px]"
              value={svcForm.description}
              onChange={(e) =>
                setSvcForm({ ...svcForm, description: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Default price</label>
              <input
                className="field"
                type="number"
                step="0.01"
                min={0}
                value={svcForm.defaultPrice}
                onChange={(e) =>
                  setSvcForm({
                    ...svcForm,
                    defaultPrice: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="label">Unit</label>
              <input
                className="field"
                placeholder="house, 100 sqft, hour…"
                value={svcForm.unit}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, unit: e.target.value })
                }
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
