import { CareerOverview } from "@/components/organisms/careers/shared/careerOverview";
import { CareerCurriculum } from "@/components/organisms/careers/shared/careerCurriculum";
import { MyTemplate } from "@/components/templates/myTemplate";
import { AdministrationHero } from "@/components/organisms/careers/administration/administrationHero";
import { CareerLearning } from "@/components/organisms/careers/shared/careerLearning";
import { administrationLearning } from "@/data/careers/administration/administrationLearning";
import { CareerWorkplaces } from "@/components/organisms/careers/shared/careerWorkplaces";
import { administrationWorkplaces } from "@/data/careers/administration/administrationWorkplaces";
import { CareerBenefits } from "@/components/organisms/careers/shared/careerBenefits";
import { administrationBenefits } from "@/data/careers/administration/administrationBenefits";
import { CareerDocuments } from "@/components/organisms/careers/shared/careerDocuments";
import { administrationDocuments } from "@/data/careers/administration/administrationDocuments";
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

const administration = careers.find(
  ({ href }) => href === "/career/administration",
);

function AdministrationPage() {
  const publishedCareer = usePublishedCareer("administration");
  const publishedDocs = usePublishedDocuments();

  const title = publishedCareer?.title || administration.title;
  const coverImage = publishedCareer?.coverImageUrl || administration.img;
  const description =
    publishedCareer?.shortSummary || administration.hero.description;
  const highlights = publishedCareer?.highlights?.length
    ? publishedCareer.highlights
    : administration.hero.highlights;
  const learning = mergeCareerLearning(administrationLearning, publishedCareer);
  const workplaces = mergeCareerWorkplaces(
    administrationWorkplaces,
    publishedCareer,
  );
  const benefits = mergeCareerBenefits(administrationBenefits, publishedCareer);
  const documents = applyPublishedDocuments(
    administrationDocuments,
    ["administration.study_plan", "administration.curriculum"],
    publishedDocs,
  );

  return (
    <MyTemplate>
      <div className="pt-4 sm:pt-6 md:pt-0">
        <AdministrationHero
          title={title}
          image={coverImage}
          description={description}
          highlights={highlights}
        />
      </div>
      <CareerOverview
        id="administration-overview"
        career={publishedCareer}
        title="Datos de la carrera"
        showSummary={false}
        showHighlights={false}
      />
      <CareerLearning
        topics={learning}
        label={`Áreas de aprendizaje de ${title}`}
      />

      <CareerWorkplaces workplaces={workplaces} />

      <CareerBenefits
        benefits={benefits}
        imageAlt="Presentación de gestión empresarial en un entorno de trabajo"
        image={coverImage}
      />
      <CareerCurriculum id="administration" career={publishedCareer} />
      <CareerDocuments
        documents={documents}
        title="Conoce tu formación en Administración"
      />
    </MyTemplate>
  );
}

export { AdministrationPage };
