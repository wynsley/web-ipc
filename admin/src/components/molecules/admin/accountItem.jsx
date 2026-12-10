import { ROLE_LABELS } from "../../../data/workspaceAreas";
import { accountStatus } from "../../../helpers/accountActions";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { ReauthFields } from "../auth/reauthFields";
import { SelectField } from "../selectField";
import { StatusBanner } from "../statusBanner";

// Administration is a single fixed account: the panel only moves staff between
// non-admin roles and never promotes anyone to admin.
const STAFF_ROLES = ["admissions", "events"];

const STATUS = {
  active: { label: "Activa", variant: "success" },
  pending: { label: "Pendiente de activación", variant: "warning" },
  deactivated: { label: "Desactivada", variant: "light" },
};

const ACTIONS = {
  deactivate: {
    region: "Confirmar desactivación",
    submit: "Confirmar baja",
    busy: "Desactivando…",
    note: "Se revocarán de inmediato sus sesiones activas.",
  },
  role: {
    region: "Cambiar rol",
    submit: "Cambiar rol",
    busy: "Cambiando rol…",
    note: "Sus sesiones abiertas se cerrarán para aplicar el nuevo rol.",
  },
  reactivate: {
    region: "Reactivar cuenta",
    submit: "Emitir código de reactivación",
    busy: "Reactivando…",
    note: "Se emitirá un código de activación nuevo (24 h). La persona elegirá una contraseña nueva y volverá a configurar su autenticador.",
  },
};

export function AccountItem({
  account,
  isSelf,
  isProtectedLastAdmin,
  action,
  submitting,
  error,
  onStartAction,
  onCancelAction,
  onSubmitAction,
}) {
  const status = accountStatus(account);
  const { label: statusLabel, variant: statusVariant } = STATUS[status];
  const current = action ? ACTIONS[action] : null;
  const canManage = !isSelf && !action;
  const isAdminAccount = account.role === "admin";
  const roleOptions = STAFF_ROLES.filter((value) => value !== account.role).map(
    (value) => ({ value, text: ROLE_LABELS[value] }),
  );

  function submit(event) {
    event.preventDefault();
    if (submitting) return;
    onSubmitAction(account, action, new FormData(event.currentTarget));
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 wrap-anywhere">
          <Paragraph
            as="strong"
            size="sm"
            variant="ink"
            weight="bold"
            text={account.name}
          />
          <Paragraph size="small">
            {account.email} · {ROLE_LABELS[account.role]}
          </Paragraph>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={statusVariant} text={statusLabel} />
          {isSelf && <Badge variant="institutional" text="Tu cuenta" />}
          {status === "active" && isProtectedLastAdmin && (
            <Badge variant="institutional" text="Último admin activo" />
          )}

          {canManage && status !== "deactivated" && !isAdminAccount && (
            <Button
              variant="link"
              size="small"
              disabled={submitting}
              onClick={() => onStartAction(account.id, "role")}
              text="Cambiar rol"
            />
          )}
          {canManage && status === "active" && !isProtectedLastAdmin && (
            <Button
              variant="outline"
              size="small"
              disabled={submitting}
              data-deactivate-account={account.email}
              onClick={() => onStartAction(account.id, "deactivate")}
              text="Desactivar cuenta"
            />
          )}
          {canManage && status === "deactivated" && (
            <Button
              variant="outline"
              size="small"
              disabled={submitting}
              onClick={() => onStartAction(account.id, "reactivate")}
              text="Reactivar"
            />
          )}
        </div>
      </div>

      {current && (
        <form
          onSubmit={submit}
          aria-busy={submitting}
          aria-label={`${current.region} de ${account.name}`}
          className="grid grid-cols-1 gap-3 rounded-lg border border-orange/40 bg-soft p-3 sm:max-w-md"
        >
          <Paragraph size="small" variant="ink" text={current.note} />
          {action === "role" && (
            <SelectField
              label="Nuevo rol"
              name="role"
              defaultValue={roleOptions[0]?.value}
              options={roleOptions}
              required
              disabled={submitting}
            />
          )}
          <ReauthFields disabled={submitting} />
          {error && <StatusBanner role="alert" variant="danger" text={error} />}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              variant="secondary"
              size="small"
              disabled={submitting}
              data-confirm-action={`${action}:${account.email}`}
              text={submitting ? current.busy : current.submit}
            />
            <Button
              variant="link"
              size="small"
              disabled={submitting}
              onClick={onCancelAction}
              text="Cancelar"
            />
          </div>
        </form>
      )}
    </li>
  );
}
