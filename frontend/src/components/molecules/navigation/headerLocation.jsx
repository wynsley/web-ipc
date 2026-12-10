import { MdLocationPin } from "react-icons/md";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveSiteContact } from "@/helpers/siteContent";

function Location() {
  const contact = resolveSiteContact(useSiteBlock("site.contact"));
  const textClass =
    "text-white text-[0.4rem] sm:text-[0.6rem] md:text-[.7em] lg:text-[.8em] hover:text-[#DAB08B] transition duration-200 hover:underline text-center md:text-left";

  return (
    <div className="flex items-center gap-1 md:gap-2 justify-center md:justify-start">
      <MdLocationPin
        aria-hidden="true"
        className="text-red-500 text-base md:text-lg lg:text-xl hover:scale-110 transition duration-200"
      />
      {contact.mapsUrl ? (
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={contact.mapsUrl}
          className={textClass}
        >
          {contact.address}
        </a>
      ) : (
        <span className={textClass}>{contact.address}</span>
      )}
    </div>
  );
}

export { Location };