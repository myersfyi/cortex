import { db } from "../db";

export async function exportBackup(): Promise<Blob> {
  const [customers, services, quotes, invoices, jobs, settings] =
    await Promise.all([
      db.customers.toArray(),
      db.services.toArray(),
      db.quotes.toArray(),
      db.invoices.toArray(),
      db.jobs.toArray(),
      db.settings.toArray(),
    ]);
  const photos = await db.photos.toArray();
  const photosEncoded = await Promise.all(
    photos.map(async (p) => ({
      id: p.id,
      jobId: p.jobId,
      kind: p.kind,
      caption: p.caption,
      createdAt: p.createdAt,
      mime: p.blob.type,
      data: await blobToBase64(p.blob),
    }))
  );
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    customers,
    services,
    quotes,
    invoices,
    jobs,
    settings,
    photos: photosEncoded,
  };
  return new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
}

export async function importBackup(file: File): Promise<void> {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || data.version !== 1) {
    throw new Error("Unrecognized backup file");
  }
  await db.transaction(
    "rw",
    [
      db.customers,
      db.services,
      db.quotes,
      db.invoices,
      db.jobs,
      db.photos,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.customers.clear(),
        db.services.clear(),
        db.quotes.clear(),
        db.invoices.clear(),
        db.jobs.clear(),
        db.photos.clear(),
        db.settings.clear(),
      ]);
      if (Array.isArray(data.customers)) await db.customers.bulkAdd(data.customers);
      if (Array.isArray(data.services)) await db.services.bulkAdd(data.services);
      if (Array.isArray(data.quotes)) await db.quotes.bulkAdd(data.quotes);
      if (Array.isArray(data.invoices)) await db.invoices.bulkAdd(data.invoices);
      if (Array.isArray(data.jobs)) await db.jobs.bulkAdd(data.jobs);
      if (Array.isArray(data.settings)) await db.settings.bulkAdd(data.settings);
      if (Array.isArray(data.photos)) {
        const photos = await Promise.all(
          data.photos.map(async (p: any) => ({
            id: p.id,
            jobId: p.jobId,
            kind: p.kind,
            caption: p.caption,
            createdAt: p.createdAt,
            blob: await base64ToBlob(p.data, p.mime ?? "image/jpeg"),
          }))
        );
        await db.photos.bulkAdd(photos);
      }
    }
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const i = result.indexOf(",");
      resolve(i >= 0 ? result.slice(i + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function base64ToBlob(base64: string, mime: string): Promise<Blob> {
  const res = await fetch(`data:${mime};base64,${base64}`);
  return res.blob();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
