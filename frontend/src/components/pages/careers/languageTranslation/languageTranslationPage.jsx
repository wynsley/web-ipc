import { CareerCurriculum } from "@/components/organisms/careers/shared/careerCurriculum";
import { MyTemplate } from "@/components/templates/myTemplate";
import { LanguageTranslationHero } from "@/components/organisms/careers/languageTranslation/languageTranslationHero";
import { LanguageTranslationJourney } from "@/components/organisms/careers/languageTranslation/languageTranslationJourney";
import { LanguageTranslationLearning } from "@/components/organisms/careers/languageTranslation/languageTranslationLearning";
import { LanguageTranslationWorkplaces } from "@/components/organisms/careers/languageTranslation/languageTranslationWorkplaces";
import { CareerBenefits } from "@/components/organisms/careers/shared/careerBenefits";
import { CareerDocuments } from "@/components/organisms/careers/shared/careerDocuments";
import {
  usePublishedCareer,
  usePublishedDocuments,
} from "@/context/siteContent/siteContentContext";
import {
  applyPublishedDocuments,
  mergeCareerBenefits,
  mergeCareerLearning,
  mergeCareerWorkplaces,
} from "@/helpers/siteContentStage3";
import { careers } from "@/data/careers";
import { translationImages } from "@/data/careers/languageTranslation/images";
import { translationLearning } from "@/data/careers/languageTranslation/learning";
import { translationWorkplaces } from "@/data/careers/languageTranslation/workplaces";
import { translationBenefits } from "@/data/careers/languageTranslation/benefits";
import { translationSteps } from "@/data/careers/languageTranslation/journey";
import { translationDocuments } from "@/data/careers/languageTranslation/documents";

const career = careers.find(
  ({ href }) => href === "/career/language-translation",
);

function LanguageTranslationPage() {
  const publishedCareer = usePublishedCareer("language-translation");
  const publishedDocs = usePublishedDocuments();

  const title = publishedCareer?.title || career.title;
  const heroImage = publishedCareer?.coverImageUrl || translationImages.hero;
  const learning = mergeCareerLearning(translationLearning, publishedCareer);
  const workplaces = mergeCareerWorkplaces(
    translationWorkplaces,
    publishedCareer,
  );
  const benefits = mergeCareerBenefits(translationBenefits, publishedCareer);
  const documents = applyPublishedDocuments(
    translationDocuments,
    ["language_translation.study_plan", "language_translation.curriculum"],
    publishedDocs,
  );

  return (
    <MyTemplate className="[&_article]:rounded-sm [&_li]:rounded-sm [&_button]:rounded-sm [&_.rounded-xl]:rounded-sm [&_section[id]]:scroll-mt-28">
      <div className="pt-4 sm:pt-6 md:pt-0">
        <LanguageTranslationHero
          title={title}
          image={heroImage}
          imageCrop={
            publishedCareer?.coverImageUrl
              ? publishedCareer.coverImageCrop
              : undefined
          }
          career={publishedCareer}
        />
      </div>
      <LanguageTranslationLearning topics={learning} />
      <LanguageTranslationJourney steps={translationSteps} />
      <LanguageTranslationWorkplaces
        workplaces={workplaces}
        image={translationImages.workplaces}
      />
      <CareerBenefits
        benefits={benefits}
        image={translationImages.benefits}
        imageAlt="Escena ilustrativa de dos personas descubriendo literatura y compartiendo perspectivas en una librería"
        eyebrow="03 / Lo que aporta esta disciplina"
        title="Una forma diferente de ver el mundo"
        description="Habilidades que conectan el lenguaje con las personas, dentro y fuera del entorno profesional."
      />
      <CareerCurriculum id="language-translation" career={publishedCareer} />
      <CareerDocuments
        documents={documents}
        title="Tu formación, con una ruta clara"
      />
    </MyTemplate>
  );
}
export { LanguageTranslationPage };
