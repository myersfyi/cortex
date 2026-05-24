import type { InvoiceStatus, JobStatus, QuoteStatus } from "../types";

const QUOTE_STYLES: Record<QuoteStatus, string> = {
  draft: "badge-gray",
  sent: "badge-blue",
  accepted: "badge-green",
  declined: "badge-red",
  expired: "badge-yellow",
};

const INVOICE_STYLES: Record<InvoiceStatus, string> = {
  draft: "badge-gray",
  sent: "badge-blue",
  partial: "badge-yellow",
  paid: "badge-green",
  overdue: "badge-red",
  void: "badge-gray",
};

const JOB_STYLES: Record<JobStatus, string> = {
  scheduled: "badge-blue",
  in_progress: "badge-yellow",
  completed: "badge-green",
  cancelled: "badge-gray",
};

const LABELS: Record<string, string> = {
  in_progress: "In progress",
};

function pretty(s: string): string {
  return LABELS[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
}

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  return <span className={QUOTE_STYLES[status]}>{pretty(status)}</span>;
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={INVOICE_STYLES[status]}>{pretty(status)}</span>;
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return <span className={JOB_STYLES[status]}>{pretty(status)}</span>;
}
