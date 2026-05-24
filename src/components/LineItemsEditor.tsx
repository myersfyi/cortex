import { Plus, Trash2 } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { newLineItem } from "../data/repo";
import type { LineItem } from "../types";
import { lineSubtotal } from "../utils/calc";
import { formatMoney } from "../utils/format";

interface Props {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  currency?: string;
}

export default function LineItemsEditor({ items, onChange, currency }: Props) {
  const services = useLiveQuery(() => db.services.orderBy("name").toArray(), []);

  function update(id: string, patch: Partial<LineItem>) {
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function remove(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  function add() {
    onChange([...items, newLineItem()]);
  }

  function pickService(itemId: string, serviceId: string) {
    if (!serviceId) {
      update(itemId, { serviceId: undefined });
      return;
    }
    const svc = services?.find((s) => s.id === serviceId);
    if (!svc) return;
    update(itemId, {
      serviceId: svc.id,
      name: svc.name,
      description: svc.description,
      unitPrice: svc.defaultPrice,
    });
  }

  return (
    <div>
      <div className="hidden md:grid grid-cols-12 gap-2 px-1 pb-2 text-xs uppercase text-ink-500">
        <div className="col-span-5">Service / Description</div>
        <div className="col-span-2">Qty</div>
        <div className="col-span-2">Unit price</div>
        <div className="col-span-2 text-right">Total</div>
        <div className="col-span-1" />
      </div>
      <ul className="space-y-3 md:space-y-2">
        {items.map((item) => {
          const total = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
          return (
            <li
              key={item.id}
              className="grid grid-cols-12 gap-2 items-start bg-ink-50 md:bg-transparent p-3 md:p-0 rounded-xl"
            >
              <div className="col-span-12 md:col-span-5 space-y-2">
                {services && services.length > 0 && (
                  <select
                    className="field"
                    value={item.serviceId ?? ""}
                    onChange={(e) => pickService(item.id, e.target.value)}
                  >
                    <option value="">— Custom —</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  className="field"
                  placeholder="Item name"
                  value={item.name}
                  onChange={(e) => update(item.id, { name: e.target.value })}
                />
                <textarea
                  className="field min-h-[40px]"
                  placeholder="Description (optional)"
                  value={item.description ?? ""}
                  onChange={(e) =>
                    update(item.id, { description: e.target.value })
                  }
                />
              </div>
              <div className="col-span-4 md:col-span-2">
                <div className="md:hidden label">Qty</div>
                <input
                  className="field"
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.quantity}
                  onChange={(e) =>
                    update(item.id, {
                      quantity: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="col-span-4 md:col-span-2">
                <div className="md:hidden label">Price</div>
                <input
                  className="field"
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) =>
                    update(item.id, {
                      unitPrice: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="col-span-3 md:col-span-2 text-right pt-1 md:pt-2 font-semibold">
                {formatMoney(total, currency)}
              </div>
              <div className="col-span-1 flex justify-end pt-1 md:pt-2">
                <button
                  type="button"
                  className="btn-ghost btn-sm text-red-600"
                  onClick={() => remove(item.id)}
                  aria-label="Remove line"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="btn-secondary mt-3 w-full md:w-auto"
        onClick={add}
      >
        <Plus size={16} /> Add line
      </button>

      <div className="text-right mt-3 text-sm text-ink-500">
        Subtotal:{" "}
        <span className="font-semibold text-ink-900">
          {formatMoney(lineSubtotal(items), currency)}
        </span>
      </div>
    </div>
  );
}
