import {
  FaAward,
  FaClipboardCheck,
  FaHandHoldingHeart,
  FaHandsHelping,
  FaLightbulb,
  FaShieldAlt,
} from "react-icons/fa";
import { Title } from "@/components/atoms/titles";
import { ScrollReveal } from "@/components/layouts/scrollReveal";
import { Values } from "@/components/molecules/aboutUs/valuesContent";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveAboutIdentity } from "@/helpers/siteContent";

const VALUE_ICONS = [
  FaHandHoldingHeart,
  FaClipboardCheck,
  FaShieldAlt,
  FaAward,
  FaLightbulb,
  FaHandsHelping,
];

function OurValues() {
  const { valuesIntro, values } = resolveAboutIdentity(
    useSiteBlock("about.identity"),
    VALUE_ICONS,
  );

  return (
    <section className="w-full bg-white px-6 py-16 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Title
          level="h2"
          text={"Nuestros Valores"}
          weight="bold"
          className="font-hani"
        />
        <small className="text-base font-pippins">{valuesIntro}</small>

        <ul className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {values.map((value, i) => (
            <ScrollReveal key={`${value.title}-${i}`} delay={0.2 * i} y={60}>
              <Values value={value} />
            </ScrollReveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export { OurValues };