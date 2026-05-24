import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  ArrowRightLeft,
  CalendarPlus,
  Pencil,
  Printer,
  Send,
  ThumbsUp,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { QuoteStatusBadge } from "../components/StatusBadge";
import { db } from "../db";
import {
  convertQuoteToInvoice,
  getSettings,
  updateQuote,
} from "../data/repo";
import { computeTotals } from "../utils/calc";
import { formatDate, formatMoney } from "../utils/format";

export default function QuoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const settings = useLiveQuery(() => getSettings(), []);
  const data = useLiveQuery(async () => {
    if (!id) return null;
    const quote = await db.quotes.get(id);
    if (!quote) return { quote: null };
    const customer = await db.customers.get(quote.customerId);
    return { quote, customer };
  }, [id]);

  if (!data) return null;
  if (!data.quote) {
    return (
      <div>
        <Link
          to="/quotes"
          className="text-sm text-ink-500 inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="card p-8 text-center mt-4">Quote not found.</div>
      </div>
    );
  }

  const { quote, customer } = data;
  const totals = computeTotals(quote);
  const addressLine = customer
    ? [customer.address, customer.city, customer.state, customer.zip]
        .filter(Boolean)
        .join(", ")
    : "";

  async function setStatus(status: typeof quote.status) {
    if (!quote) return;
    await updateQuote(quote.id, { status });
  }

  async function convert() {
    if (!quote) return;
    if (
      !confirm(
        "Convert this quote into a new invoice? The quote will be marked accepted."
      )
    )
      return;
    const inv = await convertQuoteToInvoice(quote.id);
    await updateQuote(quote.id, { status: "accepted" });
    navigate(`/invoices/${inv.id}`);
  }

  return (
    <div>
      <Link
        to="/quotes"
        className="text-sm text-ink-500 inline-flex items-center gap-1 mb-2 no-print"
      >
        <ArrowLeft size={14} /> All quotes
      </Link>
      <PageHeader
        title={quote.number}
        subtitle={
          <>
            <QuoteStatusBadge status={quote.status} />{" "}
            <span className="ml-2 text-ink-500">
              Issued {formatDate(quote.issuedAt)}
            </span>
          </>
        }
        actions={
          <div className="flex flex-wrap gap-2 no-print">
            <Link to={`/quotes/${quote.id}/edit`} className="btn-secondary">
              <Pencil size={16} /> Edit
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={16} /> Print
            </button>
            {quote.status === "draft" && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStatus("sent")}
              >
                <Send size={16} /> Mark sent
              </button>
            )}
            {quote.status !== "accepted" && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStatus("accepted")}
              >
                <ThumbsUp size={16} /> Mark accepted
              </button>
            )}
            <Link
              to={`/jobs/new?customerId=${quote.customerId}&quoteId=${quote.id}`}
              className="btn-secondary"
            >
              <CalendarPlus size={16} /> Schedule
            </Link>
            <button type="button" className="btn-primary" onClick={convert}>
              <ArrowRightLeft size={16} /> To invoice
            </button>
          </div>
        }
      />

      <article className="card p-6 md:p-8 max-w-3xl mx-auto print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-100 pb-4 mb-4">
          <div>
            <div className="text-xl font-semibold">{settings?.businessName}</div>
            <div className="text-xs text-ink-500 whitespace-pre-line">
              {settings?.ownerName}
              {settings?.ownerName ? "\n" : ""}
              {[settings?.phone, settings?.email]
                .filter(Boolean)
                .join(" · ")}
              {settings?.address ? `\n${settings.address}` : ""}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase text-ink-500">Quote</div>
            <div className="font-semibold">{quote.number}</div>
            <div className="text-xs text-ink-500">
              Issued {formatDate(quote.issuedAt)}
            </div>
            {quote.expiresAt && (
              <div className="text-xs text-ink-500">
                Expires {formatDate(quote.expiresAt)}
              </div>
            )}
          </div>
        </header>

        <section className="mb-4">
          <div className="text-xs uppercase text-ink-500 mb-1">For</div>
          <div className="font-medium">{customer?.name}</div>
          {addressLine && (
            <div className="text-sm text-ink-600">{addressLine}</div>
          )}
          <div className="text-sm text-ink-600">
            {[customer?.phone, customer?.email].filter(Boolean).join(" · ")}
          </div>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-ink-500 border-b border-ink-100">
              <th className="text-left py-2">Description</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Price</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {quote.lineItems.map((li) => (
              <tr key={li.id} className="border-b border-ink-100/60 align-top">
                <td className="py-2">
                  <div className="font-medium">{li.name}</div>
                  {li.description && (
                    <div className="text-ink-500 text-xs whitespace-pre-wrap">
                      {li.description}
                    </div>
                  )}
                </td>
                <td className="text-right">{li.quantity}</td>
                <td className="text-right">
                  {formatMoney(li.unitPrice, settings?.currency)}
                </td>
                <td className="text-right">
                  {formatMoney(
                    (li.quantity || 0) * (li.unitPrice || 0),
                    settings?.currency
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-4">
          <dl className="w-full max-w-xs space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd>{formatMoney(totals.subtotal, settings?.currency)}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Discount</dt>
                <dd>− {formatMoney(totals.discount, settings?.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">
                Tax {quote.taxRate ? `(${quote.taxRate}%)` : ""}
              </dt>
              <dd>{formatMoney(totals.tax, settings?.currency)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-ink-200">
              <dt>Total</dt>
              <dd>{formatMoney(totals.total, settings?.currency)}</dd>
            </div>
          </dl>
        </div>

        {quote.notes && (
          <section className="mt-4 pt-4 border-t border-ink-100">
            <div className="text-xs uppercase text-ink-500 mb-1">Notes</div>
            <div className="text-sm whitespace-pre-wrap">{quote.notes}</div>
          </section>
        )}

        {settings?.quoteTerms && (
          <section className="mt-4 pt-4 border-t border-ink-100">
            <div className="text-xs uppercase text-ink-500 mb-1">Terms</div>
            <div className="text-sm whitespace-pre-wrap text-ink-600">
              {settings.quoteTerms}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
