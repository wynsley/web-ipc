import { Link } from "react-router-dom";
import { useSiteBlock } from "@/context/siteContent/siteContentContext";
import { resolvePrivacyPolicy } from "@/helpers/siteContentStage2";
import { MyTemplate } from "../templates/myTemplate";
import { Title } from "../atoms/titles";
import { Paragraph } from "../atoms/paragraph";

function PrivacyPage() {
  const policy = resolvePrivacyPolicy(useSiteBlock("privacy.policy"));

  return (
    <MyTemplate>
      <article className="mx-auto max-w-4xl px-6 py-12 font-poppins text-black sm:py-16">
        <Link
          to="/"
          className="text-sm underline underline-offset-4 focus-visible:outline-2 hover:text-orange"
        >
          Volver a Inicio
        </Link>
        <Title
          level="h1"
          size="hero"
          weight="bold"
          className="mt-6 font-hani"
        >
          {policy.title}
        </Title>
        {(policy.noticeTitle || policy.noticeBody) && (
          <div className="my-8 border-l-4 border-blue bg-blue-dark/5 p-5">
            {policy.noticeTitle && (
              <Paragraph size="base" variant="inherit" weight="bold">
                {policy.noticeTitle}
              </Paragraph>
            )}
            {policy.noticeBody && (
              <Paragraph
                size="small"
                variant="inherit"
                className="mt-2 leading-relaxed"
              >
                {policy.noticeBody}
              </Paragraph>
            )}
          </div>
        )}
        <div className="mt-8 space-y-8">
          {policy.sections.map(({ id, title, text }) => (
            <section key={id} aria-labelledby={`privacy-${id}`}>
              <Title
                id={`privacy-${id}`}
                level="h2"
                size="compact"
                weight="bold"
                className="font-hani"
              >
                {title}
              </Title>
              <Paragraph
                size="small"
                className="mt-3 leading-relaxed"
                variant="secondary"
              >
                {text}
              </Paragraph>
            </section>
          ))}
        </div>
      </article>
    </MyTemplate>
  );
}

export { PrivacyPage };
