import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";

interface Props {
  value: string;
  onChange: (id: string) => void;
  required?: boolean;
}

export default function CustomerPicker({ value, onChange, required }: Props) {
  const customers = useLiveQuery(
    () => db.customers.orderBy("name").toArray(),
    []
  );
  return (
    <select
      className="field"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
    >
      <option value="">— Select customer —</option>
      {customers?.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
