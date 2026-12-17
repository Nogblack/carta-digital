import { useState } from 'react';
import { Check, Copy, ExternalLink, Heart, Pencil, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

interface ShareSuccessModalProps {
  slug: string;
  recipient: string;
  isEditMode?: boolean;
  onEdit: () => void;
  onCreateAnother: () => void;
}

export function ShareSuccessModal({
  slug,
  recipient,
  isEditMode = false,
  onEdit,
  onCreateAnother,
}: ShareSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  const publicPath = `/g/${slug}`;
  const fullUrl = `${window.location.origin}${publicPath}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full max-w-md rounded-3xl border border-cream-300 bg-cream-50 p-6 sm:p-8 shadow-envelope text-center space-y-5"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-burgundy-100 text-burgundy-700">
          <Heart className="h-5 w-5 fill-current" />
        </div>

        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-burgundy-700">
            {isEditMode ? '¡Cambios guardados!' : '¡Tu carta está lista!'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600">
            {isEditMode ? 'El enlace y código QR siguen siendo los mismos para ' : 'Comparte este enlace o código QR con '}
            <strong className="font-medium text-ink-900">{recipient}</strong>.
          </p>
        </div>

        <div className="mx-auto inline-flex rounded-2xl border border-cream-300 bg-white p-4 shadow-sm">
          <QRCodeSVG
            value={fullUrl}
            size={168}
            bgColor="#FFFFFF"
            fgColor="#4E1929"
            level="M"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-3 py-2">
          <input
            type="text"
            readOnly
            value={fullUrl}
            className="flex-1 min-w-0 bg-transparent text-xs text-ink-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-burgundy-600 px-3 py-1.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar link
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <a
            href={publicPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-burgundy-600 px-4 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver carta
          </a>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-burgundy-300 bg-white px-4 py-2.5 text-xs font-medium text-burgundy-700 hover:bg-burgundy-50 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            {isEditMode ? 'Seguir editando' : 'Editar carta'}
          </button>
        </div>

        <button
          type="button"
          onClick={onCreateAnother}
          className="inline-flex items-center justify-center gap-1.5 text-xs text-ink-500 hover:text-ink-800 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Crear otra carta nueva
        </button>
      </motion.div>
    </div>
  );
}
