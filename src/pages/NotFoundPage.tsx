import { Link } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export default function NotFoundPage() {
  useDocumentMeta('Página no encontrada');
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-600">
        <Heart className="h-5 w-5" />
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-gold-600">
          Error 404
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-burgundy-700">
          Página no encontrada
        </h1>
        <p className="max-w-sm text-sm text-ink-600">
          La dirección que buscas no existe o fue movida.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-5 py-2.5 text-xs font-medium text-ink-700 hover:border-burgundy-300 hover:text-burgundy-700 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al inicio
        </Link>
        <Link
          to="/create"
          className="inline-flex items-center gap-2 rounded-full bg-burgundy-600 px-5 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
        >
          Crear mi carta
        </Link>
      </div>
    </main>
  );
}
