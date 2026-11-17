/**
 * Widget-Erweiterung mit der Live-Aktivität für das laufende Training.
 * Bewusst ohne App Group: Alle Daten kommen über den ActivityKit-Zustand,
 * damit das Signieren mit kostenloser Apple-ID nichts kaputt machen kann.
 *
 * @type {import('@bacons/apple-targets/app.plugin').Config}
 */
module.exports = {
  type: 'widget',
  name: 'WorkoutWidget',
  displayName: 'Training',
  bundleIdentifier: '.widget',
  deploymentTarget: '16.4',
  frameworks: ['SwiftUI', 'WidgetKit', 'ActivityKit'],
};
