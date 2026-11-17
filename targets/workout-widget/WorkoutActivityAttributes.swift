import ActivityKit
import Foundation

// ACHTUNG: Muss Feld für Feld identisch sein mit
// modules/workout-activity/ios/WorkoutActivityAttributes.swift.
// ActivityKit ordnet App und Erweiterung über den Typnamen und die
// Codable-Struktur einander zu.
struct WorkoutActivityAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var title: String
    var subtitle: String
    var startedAt: Date
    var restStartedAt: Date?
    var restEndsAt: Date?
  }
}
