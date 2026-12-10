import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveSiteContact } from "@/helpers/siteContent";
import { Title } from "../../atoms/titles";
import { Paragraph } from "../../atoms/paragraph";

function FooterSchedule() {
  const contact = resolveSiteContact(useSiteBlock("site.contact"));
  return (
    <section
      aria-labelledby="footer-schedule-title"
      className="flex min-w-0 flex-col items-center gap-5 text-center sm:items-start sm:text-left lg:self-start lg:pt-[1.2vw]"
    >
      <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
        <Title
          level="h3"
          size="compact"
          text="HORARIOS:"
          className="mb-5 text-gray-400 font-hani lg:mb-7"
        />
        <Paragraph
          variant="primary"
          size="compact"
          className="font-poppins leading-snug"
        >
          {contact.scheduleDays}
          <span className="mt-1 block">{contact.scheduleHours}</span>
        </Paragraph>
      </div>

      <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
        <Title
          level="h3"
          size="compact"
          text="TURNOS:"
          className="mb-5 text-gray-400 font-hani"
        />
        <Paragraph
          size="compact"
          text={contact.shiftsLabel}
          className="font-poppins leading-snug text-gray-400"
        />
      </div>
    </section>
  );
}

export { FooterSchedule };