import { Image } from "@/components/atoms/image"
import { Paragraph } from "@/components/atoms/paragraph"
import { Title } from "@/components/atoms/titles"

function ActivityCard({ title, description, image, imageCrop, alt }) {
  return (
    <article className="group relative isolate h-full">
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 translate-x-3 translate-y-3 border-2 border-blue transition-transform duration-500 ease-out group-hover:translate-x-4 group-hover:translate-y-4"
      />

      <div className="relative aspect-[4/5] overflow-hidden bg-blue-deep shadow-xl shadow-blue-deep/30">
        <Image
          fill
          src={image}
          crop={imageCrop}
          alt={alt}
          decoding="async"
          draggable={false}
          // Acercamiento sutil (5 %) solo con ratón; sin giro ni movimiento si se reduce el movimiento.
          imageClassName="object-cover transition-transform duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] will-change-transform motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-blue-deep/75 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
        />

        <div className="absolute inset-0 flex flex-col items-start justify-end px-6 pb-4 text-left">
          <Title
            text={title}
            level="h3"
            variant="primary"
            className="font-hani uppercase text-shadow-[2px_2px_3px] text-shadow-black"
            weight="bold"
          />

          <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
            <Paragraph
              text={description}
              variant="primary"
              size="small"
              className="overflow-hidden font-poppins leading-relaxed"
            />
          </div>
        </div>
      </div>
    </article>
  )
}

export { ActivityCard }