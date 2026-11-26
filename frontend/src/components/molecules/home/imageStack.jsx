import { FaGraduationCap } from "react-icons/fa";
import { MdSchool, MdTipsAndUpdates } from "react-icons/md";
import { Image } from "@/components/atoms/image";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveHomeStats } from "@/helpers/siteContent";
import { CardStats } from "../../organisms/home/cardStats";
import { ScrollReveal } from "../../layouts/scrollReveal";

const STAT_ICONS = [FaGraduationCap, MdSchool, MdTipsAndUpdates];

function ImageStack() {
  const stats = resolveHomeStats(useSiteBlock("home.stats"), STAT_ICONS);
  return (
    <div className="relative w-full mx-auto max-w-[30em]">
      <ScrollReveal y={40}>
        <div className="relative overflow-hidden rounded-xl">
          <Image
            src="/INFRAESTRUCTURA.webp"
            alt="Infraestructura del Instituto Privado Celendín"
            className="aspect-square min-h-[280px] w-full sm:min-h-[380px]"
          />
        </div>
      </ScrollReveal>

      <CardStats stats={stats} />
    </div>
  );
}

export { ImageStack };