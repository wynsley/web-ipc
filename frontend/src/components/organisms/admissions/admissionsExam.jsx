import { AdmissionsExamContent } from "@/components/molecules/admissions/admissionsExamContent";
import { AdmissionsExamBanner } from "@/components/molecules/admissions/admissionsExamBanner";
import { ScrollReveal } from "@/components/layouts/scrollReveal";
import { useAdmissionCampaign } from "@/hooks/admissions/useAdmissionCampaign";

function AdmissionsExam({ onRegister }) {
  const { campaign } = useAdmissionCampaign();

  return (
    <section
      aria-labelledby="admissions-exam-title"
      className="bg-blue-dark py-14 sm:py-18 lg:py-20"
    >
      <div className="mx-auto grid w-[90%] max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <ScrollReveal y={28} duration={0.6} className="min-w-0">
          <AdmissionsExamContent content={campaign} onRequest={onRegister} />
        </ScrollReveal>
        <ScrollReveal y={28} delay={0.12} duration={0.6} className="min-w-0">
          <AdmissionsExamBanner content={campaign} onRegister={onRegister} />
        </ScrollReveal>
      </div>
    </section>
  );
}

export { AdmissionsExam };
