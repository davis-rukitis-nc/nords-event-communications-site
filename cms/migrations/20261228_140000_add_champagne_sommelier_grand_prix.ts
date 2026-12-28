import fs from "node:fs"
import path from "node:path"
import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres"
import { generateKeyBetween } from "payload/shared"
import { calendarEvents } from "../../lib/data/legacy/calendar"
import { displayEvents } from "../../lib/data/legacy/events-data"

const SLUG = "champagne-sommelier-grand-prix"
const AFTER = "baltic-wine-drinks-awards"
const SITE = "%bestchampagnesommelier.com%"

/**
 * Data migration: adds the Champagne Sommelier Grand Prix to an existing CMS, as an event series
 * right after the Baltic Wine & Drinks Awards and as a calendar entry (1–3 April 2027).
 * On an empty database it does nothing: scripts/import-content.ts brings both in. Anything already
 * added by hand in the admin is left alone.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const exists = async (query: ReturnType<typeof sql>) => (await db.execute(query)).rows.length > 0
  const shared = { req, overrideAccess: true, context: { disableRevalidate: true } }

  if (!(await exists(sql`SELECT 1 FROM "events" LIMIT 1`))) return

  const event = displayEvents.find((e) => e.slug === SLUG)
  if (event && !(await exists(sql`SELECT 1 FROM "events" WHERE "slug" = ${SLUG} OR "official_site_url" ILIKE ${SITE} LIMIT 1`))) {
    // Uses the file already in Media if there is one with this name, otherwise uploads it from public/.
    const media = async (publicPath: string, alt: string) => {
      const filename = path.basename(publicPath)
      const found = await payload.find({ collection: "media", where: { filename: { equals: filename } }, limit: 1, ...shared })
      if (found.docs[0]) return found.docs[0].id
      // Runs during `payload migrate` in the build; keep the bundler from tracing public/ into functions.
      const filePath = path.join(/* turbopackIgnore: true */ process.cwd(), "public", publicPath)
      if (!fs.existsSync(filePath)) throw new Error(`Image not found: ${filePath}`)
      return (await payload.create({ collection: "media", data: { alt }, filePath, ...shared })).id
    }

    // Order key between the Awards and whatever follows them (end of the list if they are gone).
    const { docs } = await payload.find({ collection: "events", sort: "_order", depth: 0, limit: 0, ...shared })
    const index = docs.findIndex((d) => d.slug === AFTER)
    const previous = index >= 0 ? docs[index] : docs.at(-1)
    const next = index >= 0 ? docs[index + 1] : undefined

    await payload.create({
      collection: "events",
      data: {
        _order: generateKeyBetween(previous?._order ?? null, next?._order ?? null),
        name: event.name,
        slug: event.slug,
        type: event.type as "Food & Drinks",
        description: event.description,
        longDescription: event.longDescription,
        image: await media(event.image, ""),
        logo: event.logo ? await media(event.logo, `${event.name} logo`) : undefined,
        yearStarted: event.yearStarted,
        officialSiteUrl: event.officialSiteUrl,
        brandColors: event.brandColors,
        startDate: event.startDate ? new Date(event.startDate).toISOString() : undefined,
        showInNavigation: event.showInNavigation !== false,
        showOnHomepage: event.showOnHomepage !== false,
        isOneTimeEvent: Boolean(event.isOneTimeEvent),
      },
      ...shared,
    })
    payload.logger.info(`Event series added: ${event.name}`)
  }

  const entry = calendarEvents.find((e) => e.series === "csgp")
  if (entry && !(await exists(sql`SELECT 1 FROM "calendar_events" WHERE "link" ILIKE ${SITE} LIMIT 1`))) {
    await payload.create({
      collection: "calendar-events",
      data: {
        name: entry.name,
        start: new Date(entry.start).toISOString(),
        start_tz: "Europe/Riga",
        end: entry.end ? new Date(entry.end).toISOString() : undefined,
        end_tz: entry.end ? "Europe/Riga" : undefined,
        allDay: Boolean(entry.allDay),
        soldOut: Boolean(entry.soldOut),
        isToBeAnnounced: Boolean(entry.isToBeAnnounced),
        venue: entry.venue,
        description: entry.description,
        series: entry.series,
        link: entry.link,
      },
      ...shared,
    })
    payload.logger.info(`Calendar entry added: ${entry.name}`)
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const shared = { req, overrideAccess: true, context: { disableRevalidate: true } }
  await payload.delete({ collection: "events", where: { slug: { equals: SLUG } }, ...shared })
  await payload.delete({ collection: "calendar-events", where: { series: { equals: "csgp" } }, ...shared })
}
