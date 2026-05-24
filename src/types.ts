export type ID = string;

export type ISODate = string;

export interface Customer {
  id: ID;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  propertyNotes?: string;
  tags?: string[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Service {
  id: ID;
  name: string;
  description?: string;
  defaultPrice: number;
  unit?: string;
  createdAt: ISODate;
}

export interface LineItem {
  id: ID;
  serviceId?: ID;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
}

export type QuoteStatus = "draft" | "sent" | "accepted" | "declined" | "expired";

export interface Quote {
  id: ID;
  number: string;
  customerId: ID;
  status: QuoteStatus;
  issuedAt: ISODate;
  expiresAt?: ISODate;
  lineItems: LineItem[];
  notes?: string;
  taxRate?: number;
  discount?: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type InvoiceStatus =
  | "draft"
  | "sent"
  | "partial"
  | "paid"
  | "overdue"
  | "void";

export interface Payment {
  id: ID;
  amount: number;
  method: "cash" | "check" | "card" | "transfer" | "other";
  paidAt: ISODate;
  note?: string;
}

export interface Invoice {
  id: ID;
  number: string;
  customerId: ID;
  quoteId?: ID;
  jobId?: ID;
  status: InvoiceStatus;
  issuedAt: ISODate;
  dueAt?: ISODate;
  lineItems: LineItem[];
  notes?: string;
  taxRate?: number;
  discount?: number;
  payments: Payment[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type JobStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Job {
  id: ID;
  title: string;
  customerId: ID;
  quoteId?: ID;
  invoiceId?: ID;
  status: JobStatus;
  scheduledAt: ISODate;
  durationMinutes?: number;
  address?: string;
  notes?: string;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface PhotoRecord {
  id: ID;
  jobId: ID;
  kind: "before" | "after" | "other";
  blob: Blob;
  caption?: string;
  createdAt: ISODate;
}

export interface Settings {
  id: "settings";
  businessName: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxRate: number;
  currency: string;
  quoteTerms?: string;
  invoiceTerms?: string;
  invoiceDueDays: number;
  quoteValidDays: number;
  tagline?: string;
}
