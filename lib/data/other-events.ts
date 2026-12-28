import type { Event } from "@/lib/cms/types"

/**
 * Events for "Explore Other Events": the ones that follow the current event in the CMS order,
 * wrapping around, so every event gets linked and not only the first four.
 * Events hidden from the home page are left out here too.
 */
export function pickOtherEvents(events: Event[], currentId: string, count = 4): Event[] {
  const index = events.findIndex((e) => e.id === currentId)
  return [...events.slice(index + 1), ...events.slice(0, Math.max(index, 0))]
    .filter((e) => e.showOnHomepage !== false)
    .slice(0, count)
}
