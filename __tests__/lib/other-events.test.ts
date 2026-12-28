import { describe, expect, it } from "vitest"
import { displayEvents } from "@/lib/data/legacy/events-data"
import { pickOtherEvents } from "@/lib/data/other-events"

const slugs = (current: string) => {
  const event = displayEvents.find((e) => e.slug === current)
  return pickOtherEvents(displayEvents, event?.id ?? current).map((e) => e.slug)
}

describe("other events", () => {
  it("starts with the event after the current one", () => {
    expect(slugs("baltic-wine-drinks-awards")[0]).toBe("champagne-sommelier-grand-prix")
  })

  it("wraps around, without the current event or duplicates", () => {
    const list = slugs("champagne-sommelier-grand-prix")
    expect(list).toHaveLength(4)
    expect(new Set(list).size).toBe(4)
    expect(list).not.toContain("champagne-sommelier-grand-prix")
    expect(list).toContain("rimi-riga-marathon")
  })

  it("leaves out events hidden from the home page", () => {
    for (const e of displayEvents) expect(slugs(e.slug)).not.toContain("baltic-brand-forum")
  })
})
