import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MailOpen, PenLine, QrCode, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { THEME_LIST } from '@/utils/theme';

const STEPS = [
  {
    number: '01',
    icon: PenLine,
    title: 'Escribe y personaliza',
    description:
      'Redacta tu carta, agrega hasta 10 fotos, su canción favorita, lugares especiales y fechas que importan.',
  },
  {
    number: '02',
    icon: QrCode,
    title: 'Comparte el enlace o QR',
    description:
      'Al guardar obtienes un link privado y un código QR listo para enviar por mensaje o imprimir.',
  },
  {
    number: '03',
    icon: MailOpen,
    title: 'Un sobre que cobra vida',
    description:
      'Quien la recibe abre un sobre interactivo desde su celular, sin registros ni descargas.',
  },
] as const;

export default function HomePage() {
  useDocumentMeta();
  return (
    <div className="min-h-screen bg-cream-50 text-ink-800 flex flex-col">
      {/* Minimal Header */}
      <header className="mx-auto w-full max-w-5xl px-5 sm:px-8 pt-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy-600 text-cream-50 shadow-sm">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </span>
          <span className="font-serif text-lg font-semibold text-burgundy-700">
            Carta Digital
          </span>
        </Link>

        <Link
          to="/create"
          className="text-xs sm:text-sm font-medium text-burgundy-700 hover:text-burgundy-600 transition-colors"
        >
          Crear carta →
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-5 sm:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/70 bg-cream-100 px-3.5 py-1 text-[11px] uppercase tracking-[0.22em] text-gold-600">
              <Sparkles className="h-3 w-3" />
              Regalos que se sienten
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-burgundy-700 leading-[1.1]">
              Convierte tus palabras en un momento inolvidable
            </h1>

            <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-600 leading-relaxed">
              Crea una carta digital personalizada con fotos, música, lugares especiales y un sobre interactivo que se abre con un toque.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/create"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-burgundy-600 px-8 py-4 text-sm sm:text-base font-medium text-cream-50 shadow-envelope hover:bg-burgundy-700 active:scale-[0.99] transition-all"
              >
                Crear mi carta
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Theme Pills Showcase */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-2">
              {THEME_LIST.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-2 rounded-full border border-cream-300/80 bg-white/80 px-3 py-1 text-[11px] text-ink-600 shadow-sm"
                >
                  <span className="flex -space-x-1">
                    {t.swatches.map((c, idx) => (
                      <span
                        key={idx}
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span className="font-medium">{t.name}</span>
                </span>
              ))}
            </div>
          </motion.div>
        </section>

        {/* How it works */}
        <section className="border-t border-cream-200/90 bg-cream-100/50 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="text-center space-y-2"
            >
              <p className="text-[11px] uppercase tracking-[0.22em] text-gold-600">
                Simple y personal
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-burgundy-700">
                ¿Cómo funciona?
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="rounded-2xl border border-cream-300/80 bg-white/90 p-6 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-burgundy-50 text-burgundy-600">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-serif text-xl font-semibold text-gold-500">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-ink-900">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-cream-200/80 py-6 text-center px-5">
        <p className="text-xs text-ink-400">
          Carta Digital · Sin registros, pensado para emocionar desde el móvil.
        </p>
      </footer>
    </div>
  );
}
