import type { MuscleGroup } from './muscleGroups';

export type SeedExercise = {
  name: string;
  muscleGroup: MuscleGroup;
  /** Standardpause in Sekunden: schwere Grundübungen länger, Isolation kürzer. */
  restSec: number;
};

const HEAVY = 180;
const COMPOUND = 120;
const ISOLATION = 90;
const SHORT = 60;

/** Startliste, die beim ersten Start angelegt wird. Danach frei änderbar. */
export const SEED_EXERCISES: readonly SeedExercise[] = [
  // Brust
  { name: 'Bankdrücken (Langhantel)', muscleGroup: 'chest', restSec: HEAVY },
  { name: 'Bankdrücken (Kurzhantel)', muscleGroup: 'chest', restSec: COMPOUND },
  { name: 'Schrägbankdrücken (Langhantel)', muscleGroup: 'chest', restSec: COMPOUND },
  { name: 'Schrägbankdrücken (Kurzhantel)', muscleGroup: 'chest', restSec: COMPOUND },
  { name: 'Brustpresse (Maschine)', muscleGroup: 'chest', restSec: COMPOUND },
  { name: 'Butterfly (Maschine)', muscleGroup: 'chest', restSec: ISOLATION },
  { name: 'Kabelzug-Crossover', muscleGroup: 'chest', restSec: ISOLATION },
  { name: 'Fliegende (Kurzhantel)', muscleGroup: 'chest', restSec: ISOLATION },
  { name: 'Dips', muscleGroup: 'chest', restSec: COMPOUND },
  { name: 'Liegestütze', muscleGroup: 'chest', restSec: SHORT },

  // Rücken
  { name: 'Kreuzheben', muscleGroup: 'back', restSec: HEAVY },
  { name: 'Klimmzüge', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Latzug (breit)', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Latzug (eng)', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Langhantelrudern', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Kurzhantelrudern (einarmig)', muscleGroup: 'back', restSec: ISOLATION },
  { name: 'Rudern am Kabel (sitzend)', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Rudermaschine', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'T-Bar-Rudern', muscleGroup: 'back', restSec: COMPOUND },
  { name: 'Überzüge am Kabel', muscleGroup: 'back', restSec: ISOLATION },
  { name: 'Hyperextensions', muscleGroup: 'back', restSec: ISOLATION },

  // Schultern
  { name: 'Schulterdrücken (Langhantel)', muscleGroup: 'shoulders', restSec: HEAVY },
  { name: 'Schulterdrücken (Kurzhantel)', muscleGroup: 'shoulders', restSec: COMPOUND },
  { name: 'Schulterpresse (Maschine)', muscleGroup: 'shoulders', restSec: COMPOUND },
  { name: 'Seitheben (Kurzhantel)', muscleGroup: 'shoulders', restSec: SHORT },
  { name: 'Seitheben am Kabel', muscleGroup: 'shoulders', restSec: SHORT },
  { name: 'Frontheben', muscleGroup: 'shoulders', restSec: SHORT },
  { name: 'Reverse Butterfly', muscleGroup: 'shoulders', restSec: SHORT },
  { name: 'Face Pulls', muscleGroup: 'shoulders', restSec: SHORT },
  { name: 'Aufrechtes Rudern', muscleGroup: 'shoulders', restSec: ISOLATION },

  // Bizeps
  { name: 'Langhantel-Curls', muscleGroup: 'biceps', restSec: ISOLATION },
  { name: 'SZ-Curls', muscleGroup: 'biceps', restSec: ISOLATION },
  { name: 'Kurzhantel-Curls', muscleGroup: 'biceps', restSec: ISOLATION },
  { name: 'Hammer-Curls', muscleGroup: 'biceps', restSec: ISOLATION },
  { name: 'Konzentrationscurls', muscleGroup: 'biceps', restSec: SHORT },
  { name: 'Scott-Curls (Maschine)', muscleGroup: 'biceps', restSec: ISOLATION },
  { name: 'Curls am Kabel', muscleGroup: 'biceps', restSec: SHORT },

  // Trizeps
  { name: 'Trizepsdrücken am Kabel', muscleGroup: 'triceps', restSec: ISOLATION },
  { name: 'Trizepsdrücken am Seil', muscleGroup: 'triceps', restSec: ISOLATION },
  { name: 'French Press (SZ-Stange)', muscleGroup: 'triceps', restSec: ISOLATION },
  { name: 'Überkopf-Trizepsdrücken (Kurzhantel)', muscleGroup: 'triceps', restSec: ISOLATION },
  { name: 'Enges Bankdrücken', muscleGroup: 'triceps', restSec: COMPOUND },
  { name: 'Dips (Maschine)', muscleGroup: 'triceps', restSec: ISOLATION },
  { name: 'Trizeps-Kickbacks', muscleGroup: 'triceps', restSec: SHORT },

  // Unterarme
  { name: 'Handgelenk-Curls', muscleGroup: 'forearms', restSec: SHORT },
  { name: 'Reverse Curls', muscleGroup: 'forearms', restSec: SHORT },
  { name: "Farmer's Walk", muscleGroup: 'forearms', restSec: ISOLATION },

  // Beinstrecker / Oberschenkel vorne
  { name: 'Kniebeugen (Langhantel)', muscleGroup: 'quads', restSec: HEAVY },
  { name: 'Frontkniebeugen', muscleGroup: 'quads', restSec: HEAVY },
  { name: 'Beinpresse', muscleGroup: 'quads', restSec: COMPOUND },
  { name: 'Hackenschmidt-Kniebeugen', muscleGroup: 'quads', restSec: COMPOUND },
  { name: 'Beinstrecker (Maschine)', muscleGroup: 'quads', restSec: ISOLATION },
  { name: 'Ausfallschritte (Kurzhantel)', muscleGroup: 'quads', restSec: ISOLATION },
  { name: 'Bulgarian Split Squats', muscleGroup: 'quads', restSec: ISOLATION },
  { name: 'Goblet Squats', muscleGroup: 'quads', restSec: ISOLATION },

  // Beinbeuger
  { name: 'Rumänisches Kreuzheben', muscleGroup: 'hamstrings', restSec: COMPOUND },
  { name: 'Beinbeuger liegend', muscleGroup: 'hamstrings', restSec: ISOLATION },
  { name: 'Beinbeuger sitzend', muscleGroup: 'hamstrings', restSec: ISOLATION },

  // Gesäß
  { name: 'Hip Thrusts (Langhantel)', muscleGroup: 'glutes', restSec: COMPOUND },
  { name: 'Abduktoren (Maschine)', muscleGroup: 'glutes', restSec: SHORT },
  { name: 'Adduktoren (Maschine)', muscleGroup: 'glutes', restSec: SHORT },
  { name: 'Kickbacks am Kabel', muscleGroup: 'glutes', restSec: SHORT },

  // Waden
  { name: 'Wadenheben stehend', muscleGroup: 'calves', restSec: SHORT },
  { name: 'Wadenheben sitzend', muscleGroup: 'calves', restSec: SHORT },
  { name: 'Wadenheben an der Beinpresse', muscleGroup: 'calves', restSec: SHORT },

  // Bauch
  { name: 'Crunches', muscleGroup: 'abs', restSec: SHORT },
  { name: 'Crunches am Kabel', muscleGroup: 'abs', restSec: SHORT },
  { name: 'Beinheben hängend', muscleGroup: 'abs', restSec: SHORT },
  { name: 'Bauchmaschine', muscleGroup: 'abs', restSec: SHORT },
  { name: 'Russian Twists', muscleGroup: 'abs', restSec: SHORT },
];
