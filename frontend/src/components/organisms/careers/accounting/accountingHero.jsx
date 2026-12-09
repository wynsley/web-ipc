import { AccountingHeroIntro } from "@/components/molecules/careers/accounting/accountingHeroIntro";
import { BrandedHeroFrame } from "@/components/molecules/shared/brandedHeroFrame";
import accountingImage from "@assets/images/careers/accounting/CONTABILIDAD.webp";
import { usePublishedCareer } from "@/context/siteContent/siteContentContext";
import { AccountingHeroStudent } from "@/components/molecules/careers/accounting/accountingHeroStudent";

function AccountingHero({ onRequest }) {
  const published = usePublishedCareer("accounting");
  const title = published?.title || "Contabilidad";
  const image = published?.coverImageUrl || accountingImage;
  return (
    <section
      aria-labelledby="accounting-title"
      className="relative z-0 pb-6 sm:pb-8"
    >
      <BrandedHeroFrame
        image={image}
        imageCrop={published?.coverImageUrl ? published.coverImageCrop : undefined}
        variant="institutional"
        className="h-136 sm:min-h-80"
      >
        <AccountingHeroIntro title={title} onRequest={onRequest} />
      </BrandedHeroFrame>
      <AccountingHeroStudent />
    </section>
  );
}

export { AccountingHero };
