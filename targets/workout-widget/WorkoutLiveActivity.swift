import ActivityKit
import SwiftUI
import WidgetKit

private let accent = Color(red: 46 / 255, green: 211 / 255, blue: 245 / 255)  // #2ED3F5, wie src/theme
private let muted = Color(red: 154 / 255, green: 161 / 255, blue: 173 / 255)  // #9AA1AD
private let appURL = URL(string: "fitnesstracker://")

private extension WorkoutActivityAttributes.ContentState {
  /// Pausenintervall, falls gerade eine Pause läuft. iOS zählt die Timer selbst
  /// herunter – die App muss dafür nicht laufen.
  var rest: ClosedRange<Date>? {
    guard let start = restStartedAt, let end = restEndsAt, start <= end else { return nil }
    return start...end
  }
}

struct WorkoutLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: WorkoutActivityAttributes.self) { context in
      LockScreenView(state: context.state)
        .activityBackgroundTint(Color.black.opacity(0.8))
        .activitySystemActionForegroundColor(accent)
        .widgetURL(appURL)
    } dynamicIsland: { context in
      let state = context.state
      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          VStack(alignment: .leading, spacing: 2) {
            Text("Training").font(.caption).foregroundStyle(muted)
            ElapsedText(start: state.startedAt)
              .font(.system(size: 22, weight: .semibold, design: .rounded))
          }
          .padding(.leading, 4)
        }
        DynamicIslandExpandedRegion(.trailing) {
          if let rest = state.rest {
            VStack(alignment: .trailing, spacing: 2) {
              Text("Pause").font(.caption).foregroundStyle(muted)
              RestText(interval: rest)
                .font(.system(size: 22, weight: .bold, design: .rounded))
            }
            .padding(.trailing, 4)
          }
        }
        DynamicIslandExpandedRegion(.bottom) {
          VStack(alignment: .leading, spacing: 6) {
            Text(state.title).font(.subheadline.weight(.medium)).lineLimit(1)
            Text(state.subtitle).font(.caption).foregroundStyle(muted).lineLimit(1)
            if let rest = state.rest {
              ProgressView(timerInterval: rest, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                .tint(accent)
            }
          }
          .padding(.horizontal, 4)
        }
      } compactLeading: {
        ElapsedText(start: state.startedAt)
          .font(.system(size: 14, weight: .medium))
          .frame(maxWidth: 52, alignment: .leading)
      } compactTrailing: {
        if let rest = state.rest {
          RestText(interval: rest)
            .font(.system(size: 14, weight: .bold))
            .frame(maxWidth: 44, alignment: .trailing)
        } else {
          Image(systemName: "dumbbell.fill").foregroundStyle(accent)
        }
      } minimal: {
        if let rest = state.rest {
          RestText(interval: rest)
            .font(.system(size: 12, weight: .bold))
            .frame(maxWidth: 36)
        } else {
          Image(systemName: "dumbbell.fill").foregroundStyle(accent)
        }
      }
      .widgetURL(appURL)
    }
  }
}

/// Gesamtdauer, zählt ab `start` hoch.
private struct ElapsedText: View {
  let start: Date
  var body: some View {
    Text(start, style: .timer)
      .monospacedDigit()
      .multilineTextAlignment(.leading)
  }
}

/// Restliche Pausenzeit, zählt bis zum Ende des Intervalls herunter.
private struct RestText: View {
  let interval: ClosedRange<Date>
  var body: some View {
    Text(timerInterval: interval, countsDown: true)
      .monospacedDigit()
      .multilineTextAlignment(.trailing)
      .foregroundStyle(accent)
  }
}

private struct LockScreenView: View {
  let state: WorkoutActivityAttributes.ContentState

  var body: some View {
    VStack(alignment: .leading, spacing: 8) {
      HStack(spacing: 8) {
        Image(systemName: "dumbbell.fill").foregroundStyle(accent)
        Text(state.title).font(.headline).foregroundStyle(.white).lineLimit(1)
        Spacer(minLength: 8)
        ElapsedText(start: state.startedAt)
          .font(.system(size: 16, weight: .medium))
          .foregroundStyle(muted)
          .frame(maxWidth: 80, alignment: .trailing)
          .multilineTextAlignment(.trailing)
      }
      Text(state.subtitle).font(.subheadline).foregroundStyle(muted).lineLimit(1)
      if let rest = state.rest {
        HStack(spacing: 12) {
          Text("Pause").font(.subheadline).foregroundStyle(muted)
          ProgressView(timerInterval: rest, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
            .tint(accent)
          RestText(interval: rest)
            .font(.system(size: 28, weight: .bold, design: .rounded))
            .frame(maxWidth: 90, alignment: .trailing)
        }
      }
    }
    .padding(16)
  }
}
