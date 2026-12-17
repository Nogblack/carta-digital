import { useEffect } from 'react';

const DEFAULT_TITLE = 'Carta Digital — Regalos y cartas interactivas';
const DEFAULT_DESCRIPTION =
  'Crea cartas digitales interactivas con fotos, música, lugares especiales y un sobre que cobra vida al abrirse. Sin registros ni descargas.';

/**
 * Updates document.title and meta[name="description"] reactively per route.
 */
export function useDocumentMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Carta Digital` : DEFAULT_TITLE;

    const metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    if (metaDesc) {
      metaDesc.content = description ?? DEFAULT_DESCRIPTION;
    }

    return () => {
      document.title = DEFAULT_TITLE;
      if (metaDesc) {
        metaDesc.content = DEFAULT_DESCRIPTION;
      }
    };
  }, [title, description]);
}
