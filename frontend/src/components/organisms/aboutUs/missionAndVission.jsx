import { CardMissionVission } from "@/components/molecules/aboutUs/cardMissionVission";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveAboutIdentity } from "@/helpers/siteContent";

function MissionAndVission() {
  const { missionVision } = resolveAboutIdentity(
    useSiteBlock("about.identity"),
    [null],
  );

  return (
    <section
      className=" flex flex-col sm:flex-row  items-center gap-5 sm:gap-10
      mx-auto py-8 lg:mt-8 w-[92%] max-w-6xl md:w-[90%] "
    >
      <CardMissionVission list={missionVision} />
    </section>
  );
}

export { MissionAndVission };