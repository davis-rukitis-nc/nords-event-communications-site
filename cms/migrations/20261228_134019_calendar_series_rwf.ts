import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_calendar_events_series" ADD VALUE 'rwf' BEFORE 'bwda';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "calendar_events" ALTER COLUMN "series" SET DATA TYPE text;
  ALTER TABLE "calendar_events" ALTER COLUMN "series" SET DEFAULT 'rwch'::text;
  DROP TYPE "public"."enum_calendar_events_series";
  CREATE TYPE "public"."enum_calendar_events_series" AS ENUM('rwch', 'pnr', 'bwda', 'csgp', 'rrm', 'tba');
  ALTER TABLE "calendar_events" ALTER COLUMN "series" SET DEFAULT 'rwch'::"public"."enum_calendar_events_series";
  ALTER TABLE "calendar_events" ALTER COLUMN "series" SET DATA TYPE "public"."enum_calendar_events_series" USING "series"::"public"."enum_calendar_events_series";`)
}
