import { CareerOverview } from "@/components/organisms/careers/shared/careerOverview";
import { CareerCurriculum } from "@/components/organisms/careers/shared/careerCurriculum";
import { ComputerScienceHero } from "@/components/organisms/careers/computerScience/computerScienceHero";
import { ComputerScienceJourney } from "@/components/organisms/careers/computerScience/computerScienceJourney";
import { CareerLearning } from "@/components/organisms/careers/shared/careerLearning";
import { CareerWorkplaces } from "@/components/organisms/careers/shared/careerWorkplaces";
import { CareerBenefits } from "@/components/organisms/careers/shared/careerBenefits";
import { CareerDocuments } from "@/components/organisms/careers/shared/careerDocuments";
import { MyTemplate } from "@/components/templates/myTemplate";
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
import { computerScienceHero } from "@/data/careers/computerScience/computerScienceHero";
import {
  computerScienceLearning,
  computerScienceWorkplaces,
  computerScienceBenefits,
  computerScienceDocuments,
  computerScienceJourney,
  computerScienceContent,
} from "@/data/careers/computerScience/computerScienceSections";

const career = careers.find(({ href }) => href === "/career/computer-science");

function ComputerSciencePage() {
  const publishedCareer = usePublishedCareer("computer-science");
  const publishedDocs = usePublishedDocuments();

  const title = publishedCareer?.title || career.title;
  const heroContent = publishedCareer?.coverImageUrl
    ? {
        ...computerScienceHero,
        background: publishedCareer.coverImageUrl,
        backgroundCrop: publishedCareer.coverImageCrop,
      }
    : computerScienceHero;
  const learning = mergeCareerLearning(computerScienceLearning, publishedCareer);
  const workplaces = mergeCareerWorkplaces(
    computerScienceWorkplaces,
    publishedCareer,
  );
  const benefits = mergeCareerBenefits(
    computerScienceBenefits,
    publishedCareer,
  );
  const documents = applyPublishedDocuments(
    computerScienceDocuments,
    ["computer_science.study_plan", "computer_science.curriculum"],
    publishedDocs,
  );

  return (
    <MyTemplate className="computer-science-page overflow-x-clip">
      <div className="pt-3.5 sm:pt-5.5 md:pt-0">
        <ComputerScienceHero title={title} content={heroContent} />
      </div>
      <CareerOverview id="computer-science-overview" career={publishedCareer} />
      <CareerLearning
        topics={learning}
        {...computerScienceContent.learning}
        digital
        presentation="static"
        emphasizeCenter={false}
      />
      <ComputerScienceJourney
        steps={computerScienceJourney}
        heading={computerScienceContent.journey}
      />
      <CareerWorkplaces workplaces={workplaces} digital />
      <CareerBenefits
        benefits={benefits}
        image={heroContent.background}
        imageCrop={heroContent.backgroundCrop}
        {...computerScienceContent.benefits}
      />
      <CareerCurriculum id="computer-science" career={publishedCareer} />
      <CareerDocuments
        documents={documents}
        {...computerScienceContent.documents}
      />
    </MyTemplate>
  );
}
export { ComputerSciencePage };
