import { WORKSPACE_AREAS } from "../../data/workspaceAreas";
import { groupAreasForRole } from "../../helpers/workspaceNavigation";
import { Paragraph } from "../atoms/paragraph";
import { Title } from "../atoms/titles";
import { RegenerateCodesForm } from "./auth/regenerateCodesForm";
import { ChangePasswordForm } from "./auth/changePasswordForm";
import { AreaCard } from "../molecules/areaCard";

export function WorkspaceDashboard({ admin }) {
  const { groups, showGroupHeadings } = groupAreasForRole(
    WORKSPACE_AREAS,
    admin.role,
  );
  const isAdmin = admin.role === "admin";

  return (
    <>
      <section aria-labelledby="areas-heading" className="pt-2 md:pt-8">
        <div className="mb-6">
          <Title level="h2" id="areas-heading" text="Áreas de trabajo" />
          <Paragraph
            size="sm"
            text={
              isAdmin
                ? "Organizadas por responsabilidad: dirección del sitio, supervisión de áreas operativas y control de seguridad."
                : "Selecciona un módulo según las funciones asignadas a tu cuenta."
            }
            className="mt-1"
          />
        </div>

        <div className="space-y-8">
          {groups.map((group) => (
            <div key={group.id} className="space-y-3.5">
              {showGroupHeadings && (
                <div className="border-b border-line/60 pb-2">
                  <Title level="h3" text={group.title} />
                  <Paragraph size="sm" text={group.description} className="mt-0.5" />
                </div>
              )}

              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-4">
                {group.areas.map(
                  ({
                    slug,
                    path,
                    Icon,
                    title,
                    description,
                    pending,
                    scopeLabel,
                    scopeVariant,
                  }) => (
                    <AreaCard
                      key={slug}
                      path={path}
                      Icon={Icon}
                      title={title}
                      description={description}
                      pending={pending}
                      scopeLabel={isAdmin ? scopeLabel : undefined}
                      scopeVariant={scopeVariant}
                    />
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="security-heading"
        className="mt-10 border-t border-line/75 pt-8 md:mt-12"
      >
        <Title
          level="h2"
          id="security-heading"
          text="Seguridad de mi cuenta"
        />
        <Paragraph
          size="sm"
          text="Opciones protegidas con contraseña actual y un código nuevo de tu autenticador."
          className="mt-1"
        />
        <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <RegenerateCodesForm />
          <ChangePasswordForm />
        </div>
      </section>
    </>
  );
}
