import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
  Play,
  Trash2,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useRef } from "react";
import PageHeader from "../components/PageHeader";
import PhotoThumb from "../components/PhotoThumb";
import { JobStatusBadge } from "../components/StatusBadge";
import { db } from "../db";
import {
  addPhoto,
  deletePhoto,
  updateJob,
  updatePhoto,
} from "../data/repo";
import { formatDateTime } from "../utils/format";
import type { PhotoRecord } from "../types";

export default function JobDetail() {
  const { id } = useParams();
  const beforeRef = useRef<HTMLInputElement>(null);
  const afterRef = useRef<HTMLInputElement>(null);
  const data = useLiveQuery(async () => {
    if (!id) return null;
    const job = await db.jobs.get(id);
    if (!job) return { job: null };
    const customer = await db.customers.get(job.customerId);
    const photos = await db.photos.where("jobId").equals(job.id).toArray();
    return { job, customer, photos };
  }, [id]);

  if (!data) return null;
  if (!data.job) {
    return (
      <div>
        <Link
          to="/schedule"
          className="text-sm text-ink-500 inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="card p-8 text-center mt-4">Job not found.</div>
      </div>
    );
  }
  const { job, customer, photos } = data;
  const before = photos.filter((p) => p.kind === "before");
  const after = photos.filter((p) => p.kind === "after");

  async function setStatus(status: typeof job.status) {
    await updateJob(job.id, { status });
  }

  async function onUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: PhotoRecord["kind"]
  ) {
    const files = Array.from(e.target.files ?? []);
    for (const f of files) {
      await addPhoto(job.id, f, kind);
    }
    e.target.value = "";
  }

  return (
    <div>
      <Link
        to="/schedule"
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2"
      >
        <ArrowLeft size={14} /> Schedule
      </Link>
      <PageHeader
        title={job.title}
        subtitle={
          <>
            <JobStatusBadge status={job.status} />{" "}
            <span className="ml-2 text-ink-500">
              {formatDateTime(job.scheduledAt)}
            </span>
          </>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to={`/jobs/${job.id}/edit`} className="btn-secondary">
              <Pencil size={16} /> Edit
            </Link>
            {job.status === "scheduled" && (
              <button
                className="btn-secondary"
                onClick={() => setStatus("in_progress")}
              >
                <Play size={16} /> Start
              </button>
            )}
            {job.status !== "completed" && (
              <button
                className="btn-primary"
                onClick={() => setStatus("completed")}
              >
                <CheckCircle2 size={16} /> Mark complete
              </button>
            )}
          </div>
        }
      />

      <div className="grid md:grid-cols-3 gap-4">
        <section className="card p-5 space-y-3 md:col-span-1">
          {customer && (
            <Link
              to={`/customers/${customer.id}`}
              className="flex items-center gap-2 text-sm hover:text-brand-600"
            >
              <User size={14} className="text-ink-500" /> {customer.name}
            </Link>
          )}
          <div className="flex items-center gap-2 text-sm">
            <Clock size={14} className="text-ink-500" />
            {formatDateTime(job.scheduledAt)}
            {job.durationMinutes ? ` · ${job.durationMinutes} min` : ""}
          </div>
          {job.address && (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(job.address)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2 text-sm hover:text-brand-600"
            >
              <MapPin size={14} className="text-ink-500 mt-0.5" />
              <span>{job.address}</span>
            </a>
          )}
          {job.notes && (
            <div className="pt-2 border-t border-ink-100">
              <div className="text-xs uppercase text-ink-500 mb-1">Notes</div>
              <div className="text-sm whitespace-pre-wrap">{job.notes}</div>
            </div>
          )}
          {(job.quoteId || job.invoiceId) && (
            <div className="pt-2 border-t border-ink-100 flex flex-col gap-1">
              {job.quoteId && (
                <Link
                  to={`/quotes/${job.quoteId}`}
                  className="text-sm text-brand-600 hover:underline"
                >
                  View quote →
                </Link>
              )}
              {job.invoiceId && (
                <Link
                  to={`/invoices/${job.invoiceId}`}
                  className="text-sm text-brand-600 hover:underline"
                >
                  View invoice →
                </Link>
              )}
            </div>
          )}
        </section>

        <div className="md:col-span-2 space-y-4">
          <PhotoSection
            title="Before"
            kind="before"
            photos={before}
            onPick={() => beforeRef.current?.click()}
          />
          <input
            ref={beforeRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => onUpload(e, "before")}
          />
          <PhotoSection
            title="After"
            kind="after"
            photos={after}
            onPick={() => afterRef.current?.click()}
          />
          <input
            ref={afterRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => onUpload(e, "after")}
          />
        </div>
      </div>
    </div>
  );
}

function PhotoSection({
  title,
  kind,
  photos,
  onPick,
}: {
  title: string;
  kind: PhotoRecord["kind"];
  photos: PhotoRecord[];
  onPick: () => void;
}) {
  void kind;
  return (
    <section className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">{title}</h2>
        <button className="btn-secondary btn-sm" onClick={onPick}>
          <Camera size={14} /> Add
        </button>
      </div>
      {photos.length === 0 ? (
        <div className="text-sm text-ink-500 py-2">No photos yet.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {photos.map((p) => (
            <PhotoCard key={p.id} photo={p} />
          ))}
        </div>
      )}
    </section>
  );
}

function PhotoCard({ photo }: { photo: PhotoRecord }) {
  async function onDelete() {
    if (!confirm("Delete this photo?")) return;
    await deletePhoto(photo.id);
  }
  async function onCaption() {
    const v = prompt("Caption", photo.caption ?? "");
    if (v == null) return;
    await updatePhoto(photo.id, { caption: v });
  }
  return (
    <div className="relative group rounded-xl overflow-hidden bg-ink-100 aspect-square">
      <PhotoThumb
        blob={photo.blob}
        className="absolute inset-0 w-full h-full object-cover"
        alt={photo.caption}
      />
      <button
        onClick={onDelete}
        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-white/90 rounded-md p-1 shadow"
        aria-label="Delete photo"
      >
        <Trash2 size={12} className="text-red-600" />
      </button>
      <button
        onClick={onCaption}
        className="absolute bottom-0 left-0 right-0 text-xs bg-gradient-to-t from-black/60 to-transparent text-white p-2 text-left"
      >
        {photo.caption || "Add caption…"}
      </button>
    </div>
  );
}
