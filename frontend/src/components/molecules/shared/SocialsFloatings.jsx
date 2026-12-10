import { FaWhatsapp } from "react-icons/fa";
import { Image } from "@/components/atoms/image";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { buildWhatsAppHref, resolveSiteContact } from "@/helpers/siteContent";

function SocialFloatings() {
  const contact = resolveSiteContact(useSiteBlock("site.contact"));
  const whatsappHref = buildWhatsAppHref(contact.whatsappNumber);

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-center gap-3">
      {/* Q10 */}
      <a
        href={contact.q10Url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Ingresar a Q10"
        className="
          group relative
          flex items-center justify-center
          w-12 h-12 sm:w-14 sm:h-14
          rounded-full bg-white
          shadow-lg shadow-black/30
          transition-all duration-300
          hover:scale-110
        "
      >
        <Image
          transparent
          src="/LOGO_Q10.webp"
          alt="Q10"
          loading="eager"
          className="h-10 w-10 rounded-full sm:h-11 sm:w-11"
          imageClassName="object-contain"
        />

        <span
          className="
            absolute right-full mr-3
            whitespace-nowrap
            rounded-lg bg-[#032d3c]
            px-3 py-2
            text-sm font-medium text-white
            opacity-0 translate-x-2
            pointer-events-none
            transition-all duration-300
            group-hover:opacity-100
            group-hover:translate-x-0
          "
        >
          Ingresar a Q10
        </span>
      </a>

      {/* WhatsApp */}
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          className="
            group relative
            flex items-center justify-center
            w-12 h-12 sm:w-14 sm:h-14
            rounded-full
            bg-[#25D366] text-white
            shadow-lg shadow-black/30
            transition-all duration-300
            hover:scale-110
          "
        >
          <FaWhatsapp className="text-3xl sm:text-4xl" />

          <span
            className="
              absolute right-full mr-3
              whitespace-nowrap
              rounded-lg bg-[#032d3c]
              px-3 py-2
              text-sm font-medium text-white
              opacity-0 translate-x-2
              pointer-events-none
              transition-all duration-300
              group-hover:opacity-100
              group-hover:translate-x-0
            "
          >
            Contáctanos por WhatsApp
          </span>
        </a>
      )}
    </div>
  );
}

export { SocialFloatings };