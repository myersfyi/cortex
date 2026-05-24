import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: Props) {
  return (
    <div className="card p-8 text-center flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
        <Icon size={22} />
      </div>
      <div>
        <div className="font-semibold text-ink-900">{title}</div>
        {description && (
          <div className="text-sm text-ink-500 mt-1 max-w-md mx-auto">
            {description}
          </div>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
