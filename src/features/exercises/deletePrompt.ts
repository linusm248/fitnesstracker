import type { ExerciseUsage } from './repository';

export type DeletePrompt = {
  title: string;
  message: string;
  /** Ob Archivieren als schonende Alternative angeboten wird (nur bei vorhandenem Verlauf). */
  offerArchive: boolean;
  destructiveLabel: string;
};

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Text der Sicherheitsabfrage beim Löschen einer Übung, abhängig davon, wo sie vorkommt. */
export function buildDeletePrompt(name: string, usage: ExerciseUsage, archived: boolean): DeletePrompt {
  const templateNote =
    usage.templates > 0 ? ` Sie wird außerdem aus ${plural(usage.templates, 'Vorlage', 'Vorlagen')} entfernt.` : '';

  if (usage.workouts === 0) {
    return {
      title: `„${name}" löschen?`,
      message: `Die Übung wurde noch in keinem Training verwendet.${templateNote}`,
      offerArchive: false,
      destructiveLabel: 'Löschen',
    };
  }

  const history = `${plural(usage.workouts, 'Training', 'Trainings')} mit ${plural(usage.sets, 'Satz', 'Sätzen')}`;
  return {
    title: `„${name}" kommt in ${plural(usage.workouts, 'Training', 'Trainings')} vor`,
    message:
      `Beim Löschen verschwinden auch ${history} dieser Übung aus Verlauf und Statistik. Das lässt sich nicht rückgängig machen.${templateNote}` +
      (archived ? '' : '\n\nBeim Archivieren bleibt der Verlauf erhalten, die Übung verschwindet nur aus der Auswahl.'),
    offerArchive: !archived,
    destructiveLabel: 'Endgültig löschen',
  };
}
