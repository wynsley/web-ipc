import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { createServer } from "vite";

// Prueba de humo: cada página pública se monta (render en servidor con Vite) sin lanzar
// errores, con los proveedores reales y sin backend (los datos se piden en efectos).
const PAGES = [
  ["/", "/src/components/pages/homePage.jsx", "HomePage"],
  ["/alumni", "/src/components/pages/alumniPage.jsx", "AlumniPage"],
  ["/about-us", "/src/components/pages/aboutUsPage.jsx", "AboutUsPage"],
  ["/events", "/src/components/pages/eventsPage.jsx", "EventsPage"],
  ["/admissions", "/src/components/pages/admissionsPage.jsx", "AdmissionPage"],
  ["/privacy", "/src/components/pages/privacyPage.jsx", "PrivacyPage"],
  [
    "/student-life",
    "/src/components/pages/studentLivePage.jsx",
    "StudentLivePage",
  ],
  [
    "/career/administration",
    "/src/components/pages/careers/administration/businessAdministrationPage.jsx",
    "AdministrationPage",
  ],
  [
    "/career/accounting",
    "/src/components/pages/careers/accounting/accountingPage.jsx",
    "AccountingPage",
  ],
  [
    "/career/computer-science",
    "/src/components/pages/careers/computerScience/computerSciencePage.jsx",
    "ComputerSciencePage",
  ],
  [
    "/career/language-translation",
    "/src/components/pages/careers/languageTranslation/languageTranslationPage.jsx",
    "LanguageTranslationPage",
  ],
  ["/no-existe", "/src/components/pages/notFoundPage.jsx", "NotFoundPage"],
];

let vite;
before(async () => {
  vite = await createServer({
    root: new URL("..", import.meta.url).pathname,
    logLevel: "error",
    server: { middlewareMode: true, hmr: false },
    appType: "custom",
  });
});
after(() => vite?.close());

for (const [path, file, name] of PAGES) {
  test(`la página ${path} se monta sin errores`, async () => {
    const { SiteContentProvider } = await vite.ssrLoadModule(
      "/src/context/siteContent/siteContentProvider.jsx",
    );
    const { PdfViewerProvider } = await vite.ssrLoadModule(
      "/src/context/pdfViewer/pdfViewerProvide.jsx",
    );
    const Page = (await vite.ssrLoadModule(file))[name];
    assert.equal(typeof Page, "function", name);
    const html = renderToString(
      h(
        SiteContentProvider,
        null,
        h(
          PdfViewerProvider,
          null,
          h(StaticRouter, { location: path }, h(Page)),
        ),
      ),
    );
    assert.ok(html.length > 200, `${path} renderizó contenido`);
  });
}
