import {
  PiBuildings,
  PiChalkboardTeacher,
  PiLaptop,
  PiMonitorPlay,
  PiStudent,
  PiUsersThree,
} from "react-icons/pi";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveHomeAgreements } from "@/helpers/siteContent";
import { Title } from "../../atoms/titles";
import { ContinuousCarousel } from "../../molecules/shared/continuousCarousel";
import { ConvCard } from "../../molecules/home/convCard";

const AGREEMENT_ICONS = {
  buildings: PiBuildings,
  student: PiStudent,
  teacher: PiChalkboardTeacher,
  users: PiUsersThree,
  monitor: PiMonitorPlay,
  laptop: PiLaptop,
};

function Agreements() {
  const items = resolveHomeAgreements(
    useSiteBlock("home.agreements"),
    AGREEMENT_ICONS,
    PiBuildings,
  );

  return (
    <section
      className="
      flex flex-col justify-center 
      mx-auto my-10 md:my-20 
      w-[90%] md:w-[90%] md:max-w-7xl py-6
    "
    >
      <Title
        level="h2"
        text="CONVENIOS"
        weight="bold"
        className="font-hani mb-3 md:mb-8"
      />

      <ContinuousCarousel
        items={items}
        label="Convenios institucionales"
        draggable
        renderItem={(card) => <ConvCard {...card} />}
      />
    </section>
  );
}

export { Agreements };