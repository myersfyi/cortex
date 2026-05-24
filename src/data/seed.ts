import { db } from "../db";
import { newId, nowIso } from "../utils/id";
import { getSettings } from "./repo";
import { nextInvoiceNumber, nextQuoteNumber } from "../utils/numbering";

export async function seedDemoData(): Promise<void> {
  await getSettings();
  await db.transaction(
    "rw",
    [db.customers, db.services, db.quotes, db.invoices, db.jobs],
    async () => {
      const now = nowIso();
      const services = [
        { id: newId("svc"), name: "House Soft Wash", description: "Low-pressure exterior wash with surfactant.", defaultPrice: 425, unit: "house", createdAt: now },
        { id: newId("svc"), name: "Driveway Pressure Wash", description: "Concrete cleaning, up to 600 sqft.", defaultPrice: 185, unit: "driveway", createdAt: now },
        { id: newId("svc"), name: "Roof Soft Wash", description: "Soft wash treatment for shingle or tile roof.", defaultPrice: 650, unit: "roof", createdAt: now },
        { id: newId("svc"), name: "Deck / Fence Wash", description: "Wood-safe cleaning, per 100 sqft.", defaultPrice: 95, unit: "100 sqft", createdAt: now },
        { id: newId("svc"), name: "Gutter Brightening", description: "Removes oxidation streaks.", defaultPrice: 165, unit: "house", createdAt: now },
      ];
      await db.services.bulkAdd(services);

      const customers = [
        { id: newId("cust"), name: "Linda Carter", email: "linda@example.com", phone: "555-201-9912", address: "44 Magnolia Ln", city: "Charleston", state: "SC", zip: "29401", propertyNotes: "Single story brick. Gate code 4422. Friendly lab in back yard.", tags: ["repeat"], createdAt: now, updatedAt: now },
        { id: newId("cust"), name: "Marcus Reed", phone: "555-340-1188", address: "1820 Palmetto Ct", city: "Mount Pleasant", state: "SC", zip: "29464", propertyNotes: "Long concrete driveway, oil stains near garage.", tags: ["new"], createdAt: now, updatedAt: now },
        { id: newId("cust"), name: "Garden Ridge HOA", email: "manager@gridge.com", phone: "555-882-4410", address: "100 Ridge Pkwy", city: "Summerville", state: "SC", zip: "29483", propertyNotes: "12 unit townhomes, sidewalks + entry signage.", tags: ["commercial"], createdAt: now, updatedAt: now },
      ];
      await db.customers.bulkAdd(customers);

      const houseWash = services[0];
      const driveway = services[1];

      const quote = {
        id: newId("q"),
        number: await nextQuoteNumber(),
        customerId: customers[0].id,
        status: "sent" as const,
        issuedAt: now,
        expiresAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
        lineItems: [
          { id: newId("li"), serviceId: houseWash.id, name: houseWash.name, description: houseWash.description, quantity: 1, unitPrice: houseWash.defaultPrice },
          { id: newId("li"), serviceId: driveway.id, name: driveway.name, description: driveway.description, quantity: 1, unitPrice: driveway.defaultPrice },
        ],
        notes: "Includes window-rinse on first floor.",
        taxRate: 0,
        discount: 0,
        createdAt: now,
        updatedAt: now,
      };
      await db.quotes.add(quote);

      const invoice = {
        id: newId("inv"),
        number: await nextInvoiceNumber(),
        customerId: customers[1].id,
        status: "sent" as const,
        issuedAt: now,
        dueAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
        lineItems: [
          { id: newId("li"), serviceId: driveway.id, name: driveway.name, description: driveway.description, quantity: 1, unitPrice: driveway.defaultPrice },
        ],
        notes: "Two passes on oil stains.",
        taxRate: 0,
        discount: 0,
        payments: [],
        createdAt: now,
        updatedAt: now,
      };
      await db.invoices.add(invoice);

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      const job = {
        id: newId("job"),
        title: "House + driveway wash",
        customerId: customers[0].id,
        quoteId: quote.id,
        status: "scheduled" as const,
        scheduledAt: tomorrow.toISOString(),
        durationMinutes: 180,
        address: `${customers[0].address}, ${customers[0].city}`,
        notes: "Bring softwash mix + surface cleaner.",
        createdAt: now,
        updatedAt: now,
      };
      await db.jobs.add(job);
    }
  );
}

export async function isEmpty(): Promise<boolean> {
  const [c, s, q, i, j] = await Promise.all([
    db.customers.count(),
    db.services.count(),
    db.quotes.count(),
    db.invoices.count(),
    db.jobs.count(),
  ]);
  return c + s + q + i + j === 0;
}
