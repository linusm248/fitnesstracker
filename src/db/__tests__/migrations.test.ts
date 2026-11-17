import { SEED_EXERCISES } from '@/features/exercises/seedExercises';

import { migrate, MIGRATIONS, type MigrationDb } from '../migrations';

/** Nachgebaute Datenbank, die nur mitschreibt, was die Migrationen tun. */
function fakeDb(startVersion: number) {
  let version = startVersion;
  const executed: string[] = [];
  let inserts = 0;
  let openTransactions = 0;
  const db: MigrationDb = {
    execSync(source) {
      executed.push(source);
      const match = /PRAGMA user_version = (\d+)/.exec(source);
      if (match) {
        expect(openTransactions).toBe(1);
        version = Number(match[1]);
      }
    },
    runSync(source) {
      expect(source).toMatch(/^INSERT INTO exercises/);
      inserts += 1;
    },
    getFirstSync<T>() {
      return { user_version: version } as T;
    },
    withTransactionSync(task) {
      openTransactions += 1;
      task();
      openTransactions -= 1;
    },
  };
  return { db, executed, getVersion: () => version, getInserts: () => inserts };
}

describe('migrate', () => {
  const latest = MIGRATIONS[MIGRATIONS.length - 1].version;

  it('hat lückenlos aufsteigende Versionsnummern ab 1', () => {
    expect(MIGRATIONS.map((m) => m.version)).toEqual(MIGRATIONS.map((_, i) => i + 1));
  });

  it('legt auf einer leeren Datenbank alles an und füllt die Startliste', () => {
    const fake = fakeDb(0);
    expect(migrate(fake.db)).toBe(latest);
    expect(fake.getVersion()).toBe(latest);
    expect(fake.getInserts()).toBe(SEED_EXERCISES.length);
    expect(fake.executed.join('\n')).toMatch(/CREATE TABLE sets/);
  });

  it('schaltet Fremdschlüssel ein', () => {
    const fake = fakeDb(0);
    migrate(fake.db);
    expect(fake.executed[0]).toMatch(/foreign_keys = ON/);
  });

  it('tut auf dem neuesten Stand nichts mehr', () => {
    const fake = fakeDb(latest);
    migrate(fake.db);
    expect(fake.getInserts()).toBe(0);
    expect(fake.executed.some((s) => /CREATE TABLE/.test(s))).toBe(false);
  });
});
