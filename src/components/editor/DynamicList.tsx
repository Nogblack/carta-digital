import type { ReactNode } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface DynamicListProps<T extends { id: string }> {
  items: T[];
  addLabel: string;
  emptyMessage: string;
  maxItems?: number;
  onAdd: () => void;
  onRemove: (id: string) => void;
  renderItem: (item: T, index: number) => ReactNode;
}

export function DynamicList<T extends { id: string }>({
  items,
  addLabel,
  emptyMessage,
  maxItems = 15,
  onAdd,
  onRemove,
  renderItem,
}: DynamicListProps<T>) {
  const canAdd = items.length < maxItems;

  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <p className="rounded-xl bg-cream-50/70 border border-cream-200 px-3.5 py-3 text-xs text-ink-400 text-center">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 rounded-xl border border-cream-300/80 bg-cream-50/50 p-3"
            >
              <div className="flex-1 min-w-0 space-y-2">{renderItem(item, index)}</div>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label="Eliminar elemento"
                className="mt-1 rounded-lg p-1.5 text-ink-400 hover:bg-burgundy-50 hover:text-burgundy-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={!canAdd}
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-2 text-xs font-medium text-ink-700 hover:border-burgundy-300 hover:text-burgundy-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
}
