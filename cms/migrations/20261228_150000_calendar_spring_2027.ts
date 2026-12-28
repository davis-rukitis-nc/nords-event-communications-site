import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres"
import { calendarEvents, toCalendarDoc } from "../../lib/data/legacy/calendar"

const NEW_ENTRIES = [
  "unannounced-2027-03",
  "joshua-redman-2027",
  "rockstars-of-champagne-2027",
  "size-matters-2027",
  "chefs-champagne-gala-dinner-2027",
  "bubble-parade-morning-2027",
  "silver-jubilee-vintage-2002-2027",
  "riga-whisky-friends-2027",
]

const entryById = (id: string) => {
  const entry = calendarEvents.find((e) => e.id === id)
  if (!entry) throw new Error(`Calendar entry not found: ${id}`)
  return entry
}

/**
 * Data migration: adds the spring and autumn 2027 events on sale at Fienta to an existing calendar.
 * An entry of the same series with the same start time counts as the same event and is not added
 * again. The existing Bubble Parade entry becomes the evening session, next to the morning one.
 * On an empty database it does nothing: scripts/import-content.ts brings everything in.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const shared = { req, overrideAccess: true, context: { disableRevalidate: true } }
  if (!(await db.execute(sql`SELECT 1 FROM "calendar_events" LIMIT 1`)).rows.length) return

  let added = 0
  for (const id of NEW_ENTRIES) {
    const data = toCalendarDoc(entryById(id))
    const same = await payload.count({
      collection: "calendar-events",
      where: { and: [{ start: { equals: data.start } }, { series: { equals: data.series } }] },
      ...shared,
    })
    if (same.totalDocs > 0) continue
    await payload.create({ collection: "calendar-events", data, ...shared })
    added++
  }

  const { name, link, start } = toCalendarDoc(entryById("bubble-parade-2027"))
  await payload.update({
    collection: "calendar-events",
    where: { and: [{ name: { equals: "Burbuļu parāde (Bubble Parade)" } }, { start: { equals: start } }] },
    data: { name, link },
    ...shared,
  })
  payload.logger.info(`Calendar entries added: ${added}`)
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Content only; remove entries in the admin if needed.
}
