# Fitnesstracker

Persönliche iPhone-App zum Tracken des Krafttrainings: Vorlagen, Sätze mit Gewicht und
Wiederholungen, Kalender, Statistik sowie Gesamtzeit und Pausen-Countdown als
Live-Aktivität. Alle Daten bleiben offline auf dem Gerät.

Gebaut mit Expo (React Native) und TypeScript. Entwickelt wird unter Windows; die
iOS-App entsteht per GitHub Actions und kommt per Sideloading aufs iPhone.

- **Bauen und installieren:** [docs/INSTALL.md](docs/INSTALL.md)
- **Aktueller Stand:** Meilenstein 0 – Risiko-Test für Live-Aktivität und Vibration

## Entwicklung

```bash
npm install
npx tsc --noEmit    # Typprüfung
npx expo lint       # Linter
npx expo start      # Dev-Server für den Dev-Client auf dem iPhone
```

Die Ordner `ios/` und `android/` werden generiert und nicht eingecheckt. Natives
Verhalten wird ausschließlich über `app.json` und Config-Plugins gesteuert.
