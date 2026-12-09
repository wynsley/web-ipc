import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiCalendar, FiMaximize2, FiX } from "react-icons/fi";
import { Image } from "@/components/atoms/image";
import { Title } from "@/components/atoms/titles";
import { Paragraph } from "@/components/atoms/paragraph";
import { Button } from "@/components/atoms/button";

function BannerLightbox({ src, alt, onClose }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Afiche de admisión ampliado"
      onClick={onClose}
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs sm:p-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[92svh] w-full max-w-4xl flex-col items-center gap-3"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista ampliada"
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center self-end rounded-full border border-white/25 bg-blue-deep/90 text-white transition-colors hover:bg-orange hover:text-blue-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <FiX aria-hidden="true" className="size-5" />
        </button>

        <div className="w-full overflow-hidden rounded-xl border border-white/15 bg-blue-deep p-2 shadow-2xl">
          <Image
            src={src}
            alt={alt}
            loading="eager"
            className="mx-auto w-full rounded-lg"
            imageClassName="mx-auto h-auto max-h-[80svh] w-full object-contain"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AdmissionsExamBanner({ content, onRegister }) {
  const [zoomed, setZoomed] = useState(false);
  const [failedUrl, setFailedUrl] = useState(null);
  const bannerUrl = content.bannerUrl;
  const hasBanner = Boolean(bannerUrl) && failedUrl !== bannerUrl;
  const bannerAlt =
    content.bannerAlt || `Afiche de ${content.title} — Instituto Privado Celendín`;

  if (!hasBanner) {
    return (
      <article
        aria-label="Resumen de la convocatoria de admisión"
        className="mx-auto flex w-full max-w-lg flex-col justify-between gap-6 rounded-2xl border border-white/15 bg-blue-deep p-7 text-neutral-white shadow-2xl sm:p-9"
      >
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-poppins text-xs font-bold tracking-wider text-orange uppercase">
            {content.eyebrow}
          </span>
          <Title
            level="h3"
            variant="primary"
            weight="bold"
            className="font-hani text-3xl leading-tight sm:text-4xl"
          >
            {content.title}
          </Title>
          {content.examDateLabel && (
            <div className="flex items-center gap-2.5 rounded-lg border border-white/15 bg-blue-dark/80 px-4 py-3 font-poppins text-sm font-semibold text-neutral-white">
              <FiCalendar
                aria-hidden="true"
                className="size-4 shrink-0 text-orange"
              />
              <span>{content.examDateLabel}</span>
            </div>
          )}
          <Paragraph
            size="compact"
            variant="primary"
            className="leading-relaxed text-neutral-white/80"
          >
            El afiche oficial de la próxima convocatoria aparecerá aquí en cuanto
            sea publicado por el área de Admisión.
          </Paragraph>
        </div>

        <div className="border-t border-white/15 pt-5">
          <Button
            type="button"
            onClick={onRegister}
            className="w-full min-h-12 cursor-pointer rounded-lg bg-blue px-5 py-3 font-hani text-lg font-bold text-white transition-colors hover:bg-blue-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {content.ctaLabel}
          </Button>
        </div>
      </article>
    );
  }

  return (
    <>
      <figure className="mx-auto w-full max-w-lg">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={`Ampliar ${bannerAlt}`}
          className="group mx-auto block w-fit max-w-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/15 bg-blue-deep p-2.5 text-left shadow-2xl transition-transform duration-300 hover:-translate-y-0.5 hover:border-orange/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange sm:p-3"
        >
          <Image
            src={bannerUrl}
            alt={bannerAlt}
            loading="eager"
            onError={() => setFailedUrl(bannerUrl)}
            className="overflow-hidden rounded-xl bg-blue-dark"
            imageClassName="mx-auto h-auto max-h-[34rem] w-auto max-w-full object-contain"
          />
          <span className="mt-2.5 flex items-center justify-center gap-2 font-poppins text-xs font-medium text-neutral-white/80 transition-colors group-hover:text-orange">
            <FiMaximize2 aria-hidden="true" className="size-3.5" />
            Haz clic para ampliar el afiche
          </span>
        </button>
      </figure>

      {zoomed && (
        <BannerLightbox
          src={bannerUrl}
          alt={bannerAlt}
          onClose={() => setZoomed(false)}
        />
      )}
    </>
  );
}

export { AdmissionsExamBanner };
