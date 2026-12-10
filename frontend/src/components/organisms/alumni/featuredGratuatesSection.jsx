
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolveAlumniGraduates } from "@/helpers/siteContentStage2";
import { FEATURED_GRADUATES } from "../../../data/alumni/featuredGraduates";
import { GraduateCard } from "../../molecules/alumni/graduateCard";
import { Dost } from "../../molecules/shared/dots";
import { useCardsPerView } from "../../../hooks/globals/useCardPowerView";
import { useCarousel } from "../../../hooks/globals/useCarrusel";
import { motion as Motion } from "motion/react";
import { Title } from "@/components/atoms/titles";
import { staggerContainer } from "../../animations/animation";
import { Paragraph } from "../../atoms/paragraph";

function FeaturedGraduatesSection() {
  const { intro, items } = resolveAlumniGraduates(
    useSiteBlock("alumni.graduates"),
    FEATURED_GRADUATES,
  );
  const cardsPerView = useCardsPerView();

  const {
    extendedSlides,
    isClone,
    activeDot,
    cardWidthExpr,
    translateX,
    goTo,
    setUserPaused,
    withTransition,
  } = useCarousel({
    slides: items,
    cardsPerView,
    getSrc: (grad) => grad.photo,
  });

  return (
    <Motion.section
      variants={staggerContainer}
      initial="hidden"
      whileInView='visible'
      viewport={{ once: true, amount: 0.2 }}
      className="mx-auto w-[92%] md:w-[90%] max-w-7xl py-0 md:py-10">
      <div className="text-center mb-10 md:mb-15">
        <Title
          text={"Egresados Destacados"}
          level="h2"
          className="font-hani"
          weight="bold"
          align="center"
        />

        <Paragraph
          text={intro}
          variant="secondary"
          align="center"
        />
      </div>

      <div
        onMouseEnter={() => setUserPaused(true)}
        onMouseLeave={() => setUserPaused(false)}
      >
        {/* padding vertical generoso: evita que overflow-hidden corte las sombras de las cards */}
        <div className="overflow-hidden px-1 py-6 -my-6">
          <div
            className="flex"
            style={{
              gap: "1.25rem",
              transform: `translateX(${translateX})`,
              transition: withTransition
                ? "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
            }}
          >
            {extendedSlides.map((grad, i) => (
              <div
                key={`${grad.id}-${i}`}
                inert={isClone(i)}
                aria-hidden={isClone(i) || undefined}
                className="shrink-0"
                style={{
                  width: `calc(${cardWidthExpr})`,
                }}
              >
                <GraduateCard {...grad} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Dost
            dots={items}
            next={null}
            current={activeDot}
            goTo={goTo}
            className="mt-8"
          />
        </div>
      </div>
    </Motion.section>
  );
}

export { FeaturedGraduatesSection };