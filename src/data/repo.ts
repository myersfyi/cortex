import { db } from "../db";
import { newId, nowIso } from "../utils/id";
import { compressImage } from "../utils/image";
import { nextInvoiceNumber, nextQuoteNumber } from "../utils/numbering";
import type {
  Customer,
  Invoice,
  Job,
  LineItem,
  Payment,
  PhotoRecord,
  Quote,
  Service,
  Settings,
} from "../types";

const DEFAULT_SETTINGS: Settings = {
  id: "settings",
  businessName: "DirtNap Pressure Washing",
  ownerName: "",
  phone: "",
  email: "",
  address: "",
  taxRate: 0,
  currency: "USD",
  quoteTerms:
    "Quote valid for 30 days. 50% deposit required to schedule.",
  invoiceTerms:
    "Payment due within 7 days. Cash, check, Venmo, or Zelle accepted.",
  invoiceDueDays: 7,
  quoteValidDays: 30,
  tagline: "Sending dirt to its final nap.",
};

export async function getSettings(): Promise<Settings> {
  const found = await db.settings.get("settings");
  if (found) return found;
  await db.settings.put(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  const current = await getSettings();
  await db.settings.put({ ...current, ...patch, id: "settings" });
}

// ----- Customers -----

export async function createCustomer(
  input: Omit<Customer, "id" | "createdAt" | "updatedAt">
): Promise<Customer> {
  const now = nowIso();
  const customer: Customer = {
    ...input,
    id: newId("cust"),
    createdAt: now,
    updatedAt: now,
  };
  await db.customers.add(customer);
  return customer;
}

export async function updateCustomer(
  id: string,
  patch: Partial<Customer>
): Promise<void> {
  await db.customers.update(id, { ...patch, updatedAt: nowIso() });
}

export async function deleteCustomer(id: string): Promise<void> {
  await db.transaction(
    "rw",
    [db.customers, db.quotes, db.invoices, db.jobs, db.photos],
    async () => {
      const jobs = await db.jobs.where("customerId").equals(id).toArray();
      for (const job of jobs) {
        await db.photos.where("jobId").equals(job.id).delete();
      }
      await db.jobs.where("customerId").equals(id).delete();
      await db.quotes.where("customerId").equals(id).delete();
      await db.invoices.where("customerId").equals(id).delete();
      await db.customers.delete(id);
    }
  );
}

// ----- Services -----

export async function createService(
  input: Omit<Service, "id" | "createdAt">
): Promise<Service> {
  const service: Service = {
    ...input,
    id: newId("svc"),
    createdAt: nowIso(),
  };
  await db.services.add(service);
  return service;
}

export async function updateService(
  id: string,
  patch: Partial<Service>
): Promise<void> {
  await db.services.update(id, patch);
}

export async function deleteService(id: string): Promise<void> {
  await db.services.delete(id);
}

// ----- Quotes -----

export async function createQuote(
  input: Omit<Quote, "id" | "number" | "createdAt" | "updatedAt">
): Promise<Quote> {
  const now = nowIso();
  const quote: Quote = {
    ...input,
    id: newId("q"),
    number: await nextQuoteNumber(),
    createdAt: now,
    updatedAt: now,
  };
  await db.quotes.add(quote);
  return quote;
}

export async function updateQuote(
  id: string,
  patch: Partial<Quote>
): Promise<void> {
  await db.quotes.update(id, { ...patch, updatedAt: nowIso() });
}

export async function deleteQuote(id: string): Promise<void> {
  await db.quotes.delete(id);
}

export function newLineItem(partial: Partial<LineItem> = {}): LineItem {
  return {
    id: newId("li"),
    name: "",
    quantity: 1,
    unitPrice: 0,
    ...partial,
  };
}

export async function convertQuoteToInvoice(quoteId: string): Promise<Invoice> {
  const quote = await db.quotes.get(quoteId);
  if (!quote) throw new Error("Quote not found");
  const settings = await getSettings();
  const now = nowIso();
  const due = new Date();
  due.setDate(due.getDate() + (settings.invoiceDueDays ?? 7));
  const invoice: Invoice = {
    id: newId("inv"),
    number: await nextInvoiceNumber(),
    customerId: quote.customerId,
    quoteId: quote.id,
    status: "draft",
    issuedAt: now,
    dueAt: due.toISOString(),
    lineItems: quote.lineItems.map((li) => ({ ...li, id: newId("li") })),
    notes: quote.notes,
    taxRate: quote.taxRate,
    discount: quote.discount,
    payments: [],
    createdAt: now,
    updatedAt: now,
  };
  await db.invoices.add(invoice);
  return invoice;
}

// ----- Invoices -----

export async function createInvoice(
  input: Omit<Invoice, "id" | "number" | "createdAt" | "updatedAt">
): Promise<Invoice> {
  const now = nowIso();
  const invoice: Invoice = {
    ...input,
    id: newId("inv"),
    number: await nextInvoiceNumber(),
    createdAt: now,
    updatedAt: now,
  };
  await db.invoices.add(invoice);
  return invoice;
}

export async function updateInvoice(
  id: string,
  patch: Partial<Invoice>
): Promise<void> {
  await db.invoices.update(id, { ...patch, updatedAt: nowIso() });
}

export async function deleteInvoice(id: string): Promise<void> {
  await db.invoices.delete(id);
}

export async function addPayment(
  invoiceId: string,
  payment: Omit<Payment, "id">
): Promise<void> {
  const invoice = await db.invoices.get(invoiceId);
  if (!invoice) return;
  const next: Payment = { ...payment, id: newId("pay") };
  const payments = [...(invoice.payments ?? []), next];
  await db.invoices.update(invoiceId, { payments, updatedAt: nowIso() });
}

export async function removePayment(
  invoiceId: string,
  paymentId: string
): Promise<void> {
  const invoice = await db.invoices.get(invoiceId);
  if (!invoice) return;
  const payments = (invoice.payments ?? []).filter((p) => p.id !== paymentId);
  await db.invoices.update(invoiceId, { payments, updatedAt: nowIso() });
}

// ----- Jobs -----

export async function createJob(
  input: Omit<Job, "id" | "createdAt" | "updatedAt">
): Promise<Job> {
  const now = nowIso();
  const job: Job = {
    ...input,
    id: newId("job"),
    createdAt: now,
    updatedAt: now,
  };
  await db.jobs.add(job);
  return job;
}

export async function updateJob(
  id: string,
  patch: Partial<Job>
): Promise<void> {
  await db.jobs.update(id, { ...patch, updatedAt: nowIso() });
}

export async function deleteJob(id: string): Promise<void> {
  await db.transaction("rw", [db.jobs, db.photos], async () => {
    await db.photos.where("jobId").equals(id).delete();
    await db.jobs.delete(id);
  });
}

// ----- Photos -----

export async function addPhoto(
  jobId: string,
  file: File | Blob,
  kind: PhotoRecord["kind"] = "before",
  caption?: string
): Promise<PhotoRecord> {
  const compressed = await compressImage(file);
  const photo: PhotoRecord = {
    id: newId("ph"),
    jobId,
    kind,
    blob: compressed,
    caption,
    createdAt: nowIso(),
  };
  await db.photos.add(photo);
  return photo;
}

export async function deletePhoto(id: string): Promise<void> {
  await db.photos.delete(id);
}

export async function updatePhoto(
  id: string,
  patch: Partial<PhotoRecord>
): Promise<void> {
  await db.photos.update(id, patch);
}
