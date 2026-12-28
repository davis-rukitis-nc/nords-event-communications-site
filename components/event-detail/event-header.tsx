import Image from "next/image"
import type { Event } from "@/lib/cms/types"

export default function EventHeader({ event, title, subtitle }: { event: Event; title?: string; subtitle?: string }) {
  return (
    <header className="relative flex min-h-[60svh] w-full items-end overflow-hidden rounded-b-2xl bg-neutral-900 md:min-h-0 md:aspect-[16/7]">
      <Image src={event.image} alt="" fill className="object-cover" priority sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/55" />
      {/* Keeps the logo and menu readable over bright photos. */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/50 to-transparent" />
      <div className="relative w-full text-white">
        <div className="mx-auto max-w-7xl px-6 pb-8 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-widest text-white/80">{event.type}</p>
          <h1 className="mt-3 max-w-5xl text-4xl font-bold md:text-6xl">{title ?? event.name}</h1>
          {subtitle && <p className="mt-3 max-w-2xl text-base text-white/85 md:text-xl">{subtitle}</p>}
        </div>
      </div>
    </header>
  )
}
