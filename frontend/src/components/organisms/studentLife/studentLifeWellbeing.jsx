import {
  FiCompass,
  FiHeart,
  FiSmile,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi"
import { Title } from "@/components/atoms/titles"
import { ScrollReveal } from "@/components/layouts/scrollReveal"
import { useSiteBlock } from "@/context/siteContent/siteContentContext"
import { resolveStudentLifeWellbeing } from "@/helpers/siteContentStage2"

const WELLBEING_ICONS = {
  heart: FiHeart,
  compass: FiCompass,
  users: FiUsers,
  trending: FiTrendingUp,
  smile: FiSmile,
}

// Rejilla de 6 columnas en lg: 3 ítems por fila (span 2). La última fila,
// si queda incompleta, reparte el ancho (2 ítems → span 3, 1 ítem → span 6).
const COLS = 6
const PER_ROW = 3
const LG_SPAN = { 2: "lg:col-span-2", 3: "lg:col-span-3", 6: "lg:col-span-6" }

function getSpanClasses(i, total) {
  const rest = total % PER_ROW
  const inLastRow = rest > 0 && i >= total - rest
  const lg = LG_SPAN[inLastRow ? COLS / rest : COLS / PER_ROW]
  // En sm (2 columnas), si el total es impar el último ocupa el ancho completo.
  const sm = total % 2 === 1 && i === total - 1 ? "sm:col-span-2" : ""
  return `${sm} ${lg}`
}

function StudentLifeWellbeing() {
  const { title, intro, items } = resolveStudentLifeWellbeing(
    useSiteBlock("studentLife.wellbeing"),
    WELLBEING_ICONS,
    FiHeart,
  )

  return (
    <section aria-labelledby="wellbeing-title" className="bg-white">
      <div className="mx-auto w-[92%] md:w-[90%] max-w-6xl pt-6 sm:pt-10 md:pt-14 pb-16 sm:pb-20 md:pb-24">
        {/* Encabezado */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <ScrollReveal y={30}>
            <Title
              id="wellbeing-title"
              text={title}
              level="h2"
              weight="bold"
              className="font-hani"
            />
          </ScrollReveal>

          <ScrollReveal y={30} delay={0.15}>
            <p className="max-w-2xl font-poppins text-base leading-relaxed text-neutral-600">
              {intro}
            </p>
          </ScrollReveal>
        </div>

        <div className="mt-10 overflow-hidden md:mt-14">
          <ul className="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
            {items.map((item, i) => {
              const Icon = item.icon

              return (
                <li
                  key={item.id}
                  className={`group flex border-b border-r border-blue-deep/40 bg-white ${getSpanClasses(
                    i,
                    items.length
                  )}`}
                >
                  <ScrollReveal
                    y={30}
                    delay={i * 0.1}
                    className="relative w-full p-7 transition-colors duration-300 group-hover:bg-sky/5 md:p-9 lg:p-10"
                  >
                    {/* Línea naranja que se extiende al pasar el mouse */}
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 h-0.5 w-0 bg-orange transition-all duration-500 group-hover:w-full"
                    />

                    <Icon
                      aria-hidden="true"
                      size={38}
                      strokeWidth={1.5}
                      className="text-orange transition-transform duration-300 group-hover:-translate-y-1"
                    />

                    <h3 className="mt-7 font-euro text-sm font-semibold uppercase tracking-[0.15em] text-blue-deep sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-3 font-poppins text-sm leading-relaxed text-neutral-600">
                      {item.description}
                    </p>
                  </ScrollReveal>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

export { StudentLifeWellbeing }