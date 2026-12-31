/**
 * `ACCESS_ADMIN_I18N` is only useful if it is COMPLETE and TIGHT.
 *
 * A host binds its missing-key guard to this map, so a key the package resolves but the
 * map omits is invisible to every portal and reaches users as a raw dotted name. A key
 * the map declares but nothing resolves is the opposite failure: every adopting portal
 * writes a translation for a string that will never render.
 *
 * This test reads the package's own source and fails if either drifts. Modelled on
 * `ui-layout`'s `layoutI18n.test.ts`, which is what makes the same guarantee there.
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

import { ACCESS_ADMIN_I18N } from './constants';

const SRC = __dirname;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    const isSource = /\.tsx?$/.test(entry) && !entry.includes('.test.');
    return isSource ? [full] : [];
  });
}

describe('ACCESS_ADMIN_I18N manifest', () => {
  const files = sourceFiles(SRC).filter((f) => !f.endsWith('constants.ts'));
  const sources = files.map((file) => readFileSync(file, 'utf8')).join('\n');

  it('finds source files to check (guards against a silently empty sweep)', () => {
    // Without this, a broken glob would make every assertion below pass vacuously.
    expect(files.length).toBeGreaterThan(0);
  });

  it('has no component resolving a RAW key literal — every call site goes through the map', () => {
    // A raw `t('some.key')` bypasses the manifest, so a host binding its guard to
    // ACCESS_ADMIN_I18N never learns the key exists and ships the raw name to users.
    const offenders = files.filter((file) => /\bt\(\s*['"`]/.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('has no UNUSED entries — a stale key makes hosts translate something never rendered', () => {
    const unused = Object.keys(ACCESS_ADMIN_I18N).filter(
      (name) => !sources.includes(`ACCESS_ADMIN_I18N.${name}`),
    );
    expect(unused).toEqual([]);
  });

  it('maps every entry to a non-empty, unique key string', () => {
    const values: string[] = Object.values(ACCESS_ADMIN_I18N);
    values.forEach((value) => expect(value.length).toBeGreaterThan(0));
    expect(new Set(values).size).toBe(values.length);
  });

  it('namespaces every key under accessAdmin.* so a host can slot them in as one block', () => {
    Object.values(ACCESS_ADMIN_I18N).forEach((value) => {
      expect(value.startsWith('accessAdmin.')).toBe(true);
    });
  });
});
