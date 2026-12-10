import { BannerDescription } from "../../molecules/home/bannerDescriptions";
import { useCarousel } from "../../../hooks/globals/useCarrusel";
import { Dost } from "../../molecules/shared/dots";
import { Image } from "../../atoms/image";
import { useSiteBlock } from "../../../context/siteContent/siteContentContext";
import { MEDIA_PRESETS } from "../../../data/mediaPresets";
import { resolveHomeHero } from "../../../helpers/siteContentMedia";

const TRANSITION_MS = 700;

function HomeBanner({toggleModal}) {
  // Frase, título y fotos editables desde /admin (bloque home.hero).
  const { eyebrow: cta, title, slides: SLIDES } = resolveHomeHero(
    useSiteBlock("home.hero"),
    MEDIA_PRESETS,
  );

  const { current, next, sliding, goTo, dragHandlers } = useCarousel({
    slides: SLIDES,
    autoplayDelay: 5000,
    transitionMs: TRANSITION_MS,
  });

  return (
    <section
      className="
        relative
        h-[32vh] xs:h-[36vh] sm:h-[47vh] md:h-[63vh] xl:h-[75vh]
        overflow-hidden bg-blue-dark
        z-0
        select-none
      "
      {...dragHandlers}
    >
      {/* Slide actual */}
      <Image
        src={SLIDES[current].src}
        crop={SLIDES[current].crop}
        alt=""
        fill
        loading="eager"
        fetchPriority={current === 0 ? "high" : "auto"}
        draggable={false}
      />

      {/* Slide entrante con crossfade */}
      {next !== null && (
        <div
          className="absolute inset-0"
          style={{
            opacity: sliding ? 1 : 0,
            transition: `opacity ${TRANSITION_MS}ms ease-in-out`,
          }}
        >
          <Image
            src={SLIDES[next].src}
            crop={SLIDES[next].crop}
            alt=""
            fill
            loading="eager"
            draggable={false}
          />
        </div>
      )}

      <div className="absolute inset-0 z-10 pointer-events-none">
        <div
          className="
            absolute inset-0 z-20
            bg-linear-to-r
            from-neutral-black
            via-neutral-black/85
            via-50%
            to-neutral-black/0
            to-100%
          "
        />
      </div>

      <div className="absolute inset-0 z-10 flex items-center">
        <BannerDescription 
          toggleModal= {toggleModal} 
          title={title} 
          cta={cta} 
        />
      </div>
      {SLIDES.length > 1 && (
      <Dost
        dots={SLIDES}
        next={next}
        current={current}
        goTo={(index) => goTo(index, true)}
        onAbsolute = {true}
        variant="dark"
      />
      )}
    </section>
  );
}

export { HomeBanner };
