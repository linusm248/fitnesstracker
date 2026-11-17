import { buildDeletePrompt } from '../deletePrompt';

describe('buildDeletePrompt', () => {
  it('fragt bei unbenutzten Übungen nur kurz nach', () => {
    const prompt = buildDeletePrompt('Butterfly', { workouts: 0, sets: 0, templates: 0 }, false);
    expect(prompt.offerArchive).toBe(false);
    expect(prompt.destructiveLabel).toBe('Löschen');
    expect(prompt.message).not.toMatch(/Vorlage/);
  });

  it('erwähnt betroffene Vorlagen', () => {
    const prompt = buildDeletePrompt('Butterfly', { workouts: 0, sets: 0, templates: 2 }, false);
    expect(prompt.message).toMatch(/2 Vorlagen/);
  });

  it('warnt bei vorhandenem Verlauf und bietet Archivieren an', () => {
    const prompt = buildDeletePrompt('Kreuzheben', { workouts: 1, sets: 4, templates: 1 }, false);
    expect(prompt.title).toMatch(/1 Training vor/);
    expect(prompt.message).toMatch(/1 Training mit 4 Sätzen/);
    expect(prompt.message).toMatch(/1 Vorlage entfernt/);
    expect(prompt.offerArchive).toBe(true);
    expect(prompt.destructiveLabel).toBe('Endgültig löschen');
  });

  it('bietet kein Archivieren an, wenn die Übung schon archiviert ist', () => {
    const prompt = buildDeletePrompt('Kreuzheben', { workouts: 3, sets: 12, templates: 0 }, true);
    expect(prompt.offerArchive).toBe(false);
    expect(prompt.message).not.toMatch(/Beim Archivieren/);
  });
});
