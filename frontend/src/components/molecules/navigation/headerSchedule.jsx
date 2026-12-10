import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveSiteContact } from "@/helpers/siteContent";

function Schedule() {
  const contact = resolveSiteContact(useSiteBlock("site.contact"));
  return (
    <div
      className="
      gap-2 sm:gap-5 md:gap-8 lg-gap-10
      flex items-center"
    >
      <span className="w-px h-3 md:h-6.5 bg-white "></span>
      <small
        className="
        text-[0.4rem] sm:text-[0.6rem] md:text-[.7em] lg:text-[.8em]
      text-white 
      hover:text-[#DAB08B] transition duration-200"
      >
        {contact.headerSchedule}
      </small>
    </div>
  );
}
export { Schedule };
