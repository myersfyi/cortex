import Dexie, { type Table } from "dexie";
import type {
  Customer,
  Invoice,
  Job,
  PhotoRecord,
  Quote,
  Service,
  Settings,
} from "./types";

class DirtNapDB extends Dexie {
  customers!: Table<Customer, string>;
  services!: Table<Service, string>;
  quotes!: Table<Quote, string>;
  invoices!: Table<Invoice, string>;
  jobs!: Table<Job, string>;
  photos!: Table<PhotoRecord, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super("dirtnap-crm");
    this.version(1).stores({
      customers: "id, name, createdAt, updatedAt",
      services: "id, name, createdAt",
      quotes: "id, number, customerId, status, issuedAt, createdAt",
      invoices: "id, number, customerId, status, issuedAt, dueAt, createdAt",
      jobs: "id, customerId, status, scheduledAt, createdAt",
      photos: "id, jobId, kind, createdAt",
      settings: "id",
    });
  }
}

export const db = new DirtNapDB();
