import ActivityKit
import ExpoModulesCore

/// Inhalt der Live-Aktivität, wie er aus JavaScript kommt. Zeiten in
/// Millisekunden seit 1970.
struct WorkoutActivityPayload: Record {
  @Field var title: String = ""
  @Field var subtitle: String = ""
  @Field var startedAt: Double = 0
  @Field var restStartedAt: Double? = nil
  @Field var restEndsAt: Double? = nil

  init() {}

  var state: WorkoutActivityAttributes.ContentState {
    WorkoutActivityAttributes.ContentState(
      title: title,
      subtitle: subtitle,
      startedAt: Self.date(startedAt),
      restStartedAt: restStartedAt.map(Self.date),
      restEndsAt: restEndsAt.map(Self.date)
    )
  }

  private static func date(_ milliseconds: Double) -> Date {
    Date(timeIntervalSince1970: milliseconds / 1000)
  }
}

final class ActivitiesDisabledException: Exception {
  override var reason: String {
    "Live-Aktivitäten sind für diese App in den iOS-Einstellungen ausgeschaltet."
  }
}

final class StartActivityException: GenericException<String> {
  override var reason: String {
    "Live-Aktivität konnte nicht gestartet werden: \(param)"
  }
}

public class WorkoutActivityModule: Module {
  private var running: [Activity<WorkoutActivityAttributes>] {
    Activity<WorkoutActivityAttributes>.activities.filter {
      $0.activityState == .active || $0.activityState == .stale
    }
  }

  public func definition() -> ModuleDefinition {
    Name("WorkoutActivity")

    Function("areActivitiesEnabled") { () -> Bool in
      ActivityAuthorizationInfo().areActivitiesEnabled
    }

    Function("runningCount") { () -> Int in
      self.running.count
    }

    /// Startet die Live-Aktivität oder aktualisiert die laufende.
    AsyncFunction("show") { (payload: WorkoutActivityPayload) async throws in
      let content = ActivityContent(state: payload.state, staleDate: nil)
      if let activity = self.running.first {
        await activity.update(content)
        return
      }
      guard ActivityAuthorizationInfo().areActivitiesEnabled else {
        throw ActivitiesDisabledException()
      }
      do {
        _ = try Activity.request(attributes: WorkoutActivityAttributes(), content: content, pushType: nil)
      } catch {
        throw StartActivityException(error.localizedDescription)
      }
    }

    /// Beendet alle Live-Aktivitäten dieser App sofort.
    AsyncFunction("end") { () async in
      for activity in Activity<WorkoutActivityAttributes>.activities {
        await activity.end(nil, dismissalPolicy: .immediate)
      }
    }
  }
}
