import { FiUser } from "react-icons/fi";
import { ROLE_LABELS } from "../../data/workspaceAreas";
import { Badge } from "../atoms/badge";
import { Paragraph } from "../atoms/paragraph";
import { Title } from "../atoms/titles";
import { Breadcrumbs } from "../molecules/breadcrumbs";
import { ChangePasswordForm } from "../organisms/auth/changePasswordForm";
import { RegenerateCodesForm } from "../organisms/auth/regenerateCodesForm";

export function AccountPage({ admin }) {
  return (
    <section className="md:pt-5">
      <Breadcrumbs items={[{ label: "Escritorio", to: "/" }, { label: "Mi cuenta" }]} />
      <div className="mt-3 border-b border-line pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <FiUser aria-hidden="true" className="text-xl text-blue-light" />
          <Title level="h2" text="Mi cuenta" />
          <Badge variant="institutional" text={ROLE_LABELS[admin.role]} />
        </div>
        <Paragraph
          text={admin.email ? `${admin.name} · ${admin.email}` : admin.name}
          className="mt-1.5 max-w-2xl wrap-break-word"
        />
      </div>

      <div className="mt-6">
        <Title level="h3" text="Seguridad" />
        <Paragraph
          size="sm"
          text="Opciones protegidas con tu contraseña actual y un código nuevo de tu autenticador."
          className="mt-0.5"
        />
        <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <RegenerateCodesForm />
          <ChangePasswordForm />
        </div>
      </div>
    </section>
  );
}
