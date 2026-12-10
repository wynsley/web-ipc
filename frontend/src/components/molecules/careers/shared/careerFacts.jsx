import { FiAward, FiClock, FiUsers } from "react-icons/fi";

const ICONS = { duration: FiClock, modality: FiUsers, degree: FiAward };

const TONES = {
  light: {
    list: "divide-blue-dark/15 border-blue-dark/15",
    icon: "bg-orange/12 text-orange",
    label: "text-blue",
    value: "text-blue-dark",
  },
  dark: {
    list: "divide-white/20 border-white/20",
    icon: "bg-white/10 text-orange",
    label: "text-white/70",
    value: "text-white",
  },
};

// Duración, modalidad y título obtenido publicados desde el panel.
function CareerFacts({ items, tone = "light", className = "" }) {
  if (!items?.length) return null;
  const styles = TONES[tone] ?? TONES.light;
  return (
    <dl
      className={`grid divide-y border-y sm:grid-cols-[auto_auto_1fr] sm:divide-x sm:divide-y-0 ${styles.list} ${className}`}
    >
      {items.map(({ key, label, value }) => {
        const Icon = ICONS[key];
        return (
          <div
            key={key ?? label}
            className="flex min-w-0 items-start gap-3 py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0"
          >
            {Icon && (
              <span
                aria-hidden="true"
                className={`flex size-10 shrink-0 items-center justify-center rounded-sm ${styles.icon}`}
              >
                <Icon className="size-5" />
              </span>
            )}
            <div className="min-w-0">
              <dt>
                <span
                  className={`block font-poppins text-xs tracking-[0.14em] uppercase ${styles.label}`}
                >
                  {label}
                </span>
              </dt>
              <dd>
                <span
                  className={`mt-1 block font-hani text-base leading-snug font-bold text-balance sm:text-lg ${styles.value}`}
                >
                  {value}
                </span>
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}

export { CareerFacts };
