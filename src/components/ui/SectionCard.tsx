import { useState, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  badge,
  defaultOpen = true,
  children,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="rounded-2xl border border-cream-300/80 bg-white/80 backdrop-blur-sm shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-cream-50/70 transition-colors"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-burgundy-50 text-burgundy-600">
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg font-semibold text-ink-900 truncate">
                {title}
              </h2>
              {badge && (
                <span className="rounded-full bg-cream-200/80 px-2 py-0.5 text-[11px] font-medium text-ink-600">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-ink-400 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-cream-200/70 px-5 py-4 space-y-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
