import * as migration_20261112_144935_initial from './20261112_144935_initial';
import * as migration_20261112_150320_blob_object_key from './20261112_150320_blob_object_key';
import * as migration_20261112_161210_pages from './20261112_161210_pages';
import * as migration_20261112_170000_crop_partner_logos from './20261112_170000_crop_partner_logos';
import * as migration_20261228_131937_calendar_series_csgp from './20261228_131937_calendar_series_csgp';
import * as migration_20261228_134019_calendar_series_rwf from './20261228_134019_calendar_series_rwf';
import * as migration_20261228_140000_add_champagne_sommelier_grand_prix from './20261228_140000_add_champagne_sommelier_grand_prix';
import * as migration_20261228_150000_calendar_spring_2027 from './20261228_150000_calendar_spring_2027';

export const migrations = [
  {
    up: migration_20261112_144935_initial.up,
    down: migration_20261112_144935_initial.down,
    name: '20261112_144935_initial',
  },
  {
    up: migration_20261112_150320_blob_object_key.up,
    down: migration_20261112_150320_blob_object_key.down,
    name: '20261112_150320_blob_object_key',
  },
  {
    up: migration_20261112_161210_pages.up,
    down: migration_20261112_161210_pages.down,
    name: '20261112_161210_pages',
  },
  {
    up: migration_20261112_170000_crop_partner_logos.up,
    down: migration_20261112_170000_crop_partner_logos.down,
    name: '20261112_170000_crop_partner_logos',
  },
  {
    up: migration_20261228_131937_calendar_series_csgp.up,
    down: migration_20261228_131937_calendar_series_csgp.down,
    name: '20261228_131937_calendar_series_csgp',
  },
  {
    up: migration_20261228_134019_calendar_series_rwf.up,
    down: migration_20261228_134019_calendar_series_rwf.down,
    name: '20261228_134019_calendar_series_rwf',
  },
  {
    up: migration_20261228_140000_add_champagne_sommelier_grand_prix.up,
    down: migration_20261228_140000_add_champagne_sommelier_grand_prix.down,
    name: '20261228_140000_add_champagne_sommelier_grand_prix',
  },
  {
    up: migration_20261228_150000_calendar_spring_2027.up,
    down: migration_20261228_150000_calendar_spring_2027.down,
    name: '20261228_150000_calendar_spring_2027'
  },
];
