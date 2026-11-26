import { Link } from "react-router-dom";
import { Image } from "@/components/atoms/image";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveSiteContact } from "@/helpers/siteContent";
import { Link as ExternalLink } from "../../atoms/links";

function FooterBrand() {
  const contact = resolveSiteContact(useSiteBlock("site.contact"));
  return (
    <div className="flex max-w-lg items-center justify-between gap-4 rounded-xl bg-neutral-black px-4 py-4 sm:max-w-none sm:justify-start sm:gap-6 sm:px-5 lg:gap-3 lg:px-4 xl:gap-5 xl:px-5">
      <Link
        to="/"
        aria-label="Instituto Privado Celendín, inicio"
        className="block min-w-0 max-w-44 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-dark"
      >
        <Image
          src="/LOGO.webp"
          alt="Instituto Privado Celendín"
          className="aspect-[479/231] w-full transition-transform duration-300 hover:scale-105"
          imageClassName="object-contain"
        />
      </Link>

      <ExternalLink
        href={contact.q10Url}
        target="_blank"
        rel="noopener noreferrer"
        variant="plain"
        aria-label="Acceder a Q10 (abre en una pestaña nueva)"
        className="block w-16 shrink-0 rounded-sm transition-transform duration-300 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-dark sm:w-20 lg:w-14 xl:w-20"
      >
        <Image
          transparent
          src="/LOGO_Q10.webp"
          alt="Q10"
          className="aspect-square w-full"
          imageClassName="object-contain"
        />
      </ExternalLink>
    </div>
  );
}

export { FooterBrand };