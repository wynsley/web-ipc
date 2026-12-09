import { useEffect, useState } from "react";
import { FiGrid, FiLogOut, FiMenu, FiUser, FiX } from "react-icons/fi";
import { ROLE_LABELS, WORKSPACE_AREAS } from "../../data/workspaceAreas";
import { groupAreasForRole } from "../../helpers/workspaceNavigation";
import { Badge } from "../atoms/badge";
import { Button } from "../atoms/button";
import { Link } from "../atoms/links";
import { Paragraph } from "../atoms/paragraph";
import { Brand } from "../molecules/brand";

export function SidebarNav({ admin, busy, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Menú móvil: Escape lo cierra y el fondo no se desplaza mientras está abierto.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const { groups, showGroupHeadings } = groupAreasForRole(
    WORKSPACE_AREAS,
    admin.role,
  );

  return (
    <aside className="sticky top-0 z-40 self-start border-b border-line bg-blue-deep/95 px-4 py-2.5 text-ink backdrop-blur-md sm:px-6 lg:flex lg:h-svh lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0 lg:bg-blue-deep lg:px-5 lg:py-6 lg:backdrop-blur-none">
      {open && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={close}
          className="absolute inset-x-0 top-full h-svh cursor-default bg-black/60 lg:hidden"
        />
      )}
      <div className="flex items-center justify-between gap-3 lg:border-b lg:border-line lg:pb-5">
        <Link
          onClick={close}
          to="/"
          variant="plain"
          className="origin-left scale-[0.82] text-white sm:scale-100"
        >
          <Brand />
        </Link>
        <Button
          variant="light"
          size="sm"
          className="lg:hidden"
          aria-expanded={open}
          aria-controls="workspace-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          {open ? "Cerrar" : "Menú"}
        </Button>
      </div>
      <div
        id="workspace-menu"
        className={
          open
            ? "absolute inset-x-0 top-full flex max-h-[calc(100svh-100%)] flex-col gap-5 overflow-y-auto overscroll-contain border-b border-line bg-blue-deep px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:px-6 lg:static lg:mt-6 lg:max-h-none lg:flex-1 lg:overflow-visible lg:border-0 lg:p-0 lg:shadow-none"
            : "hidden lg:mt-6 lg:flex lg:flex-1 lg:flex-col lg:gap-5"
        }
      >
        <nav aria-label="Navegación del panel" className="flex flex-col gap-1">
          <Link nav onClick={close} to="/" end className="min-h-11 lg:min-h-10">
            <FiGrid aria-hidden="true" className="shrink-0 text-[17px]" />
            <Paragraph as="span" text="Escritorio" />
          </Link>

          {groups.map((group) => (
            <div
              key={group.id}
              className={
                showGroupHeadings
                  ? "mt-3 border-t border-line/70 pt-3 first-of-type:mt-2"
                  : "flex flex-col gap-1"
              }
            >
              {showGroupHeadings && (
                <Paragraph
                  variant="inherit"
                  size="inherit"
                  weight="inherit"
                  align="inherit"
                  className="mb-1.5 px-3 font-poppins text-[11px] font-semibold tracking-wider text-muted/80 uppercase"
                >
                  {group.navLabel}
                </Paragraph>
              )}
              <div className="flex flex-col gap-1">
                {group.areas.map(({ slug, path, Icon, title, pending }) => (
                  <Link
                    nav
                    onClick={close}
                    key={slug}
                    to={path}
                    className="min-h-11 justify-between lg:min-h-10"
                  >
                    <Paragraph as="span" className="flex items-center gap-3">
                      <Icon
                        aria-hidden="true"
                        className="shrink-0 text-[17px]"
                      />
                      <Paragraph as="span" text={title} />
                    </Paragraph>
                    {pending && (
                      <Paragraph
                        as="span"
                        size="small"
                        weight="normal"
                        text="En preparación"
                        className="text-[11px] opacity-75"
                      />
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto border-t border-line pt-4">
          <div className="mb-3 flex flex-col items-start gap-1.5 px-1">
            <Paragraph
              size="sm"
              variant="ink"
              weight="bold"
              text={admin.name}
              title={admin.name}
              className="line-clamp-2 wrap-break-word"
            />
            <Badge variant="institutional" text={ROLE_LABELS[admin.role]} />
          </div>
          <Link
            nav
            onClick={close}
            to="/cuenta"
            className="mb-2 min-h-11 lg:min-h-10"
          >
            <FiUser aria-hidden="true" className="shrink-0 text-[17px]" />
            <Paragraph as="span" text="Mi cuenta y seguridad" />
          </Link>
          <Button
            variant="secondary"
            size="sm"
            data-logout
            disabled={busy}
            onClick={onLogout}
            className="w-full"
          >
            <FiLogOut aria-hidden="true" />
            {busy ? "Cerrando sesión…" : "Cerrar sesión"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
