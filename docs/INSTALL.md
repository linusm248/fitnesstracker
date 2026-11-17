# App bauen und aufs iPhone bringen

Die App wird auf einem Mac-Rechner von GitHub gebaut und unter Windows mit deiner
Apple-ID signiert. Ein eigener Mac und ein bezahlter Developer-Account sind nicht nötig.
Dafür läuft die Signatur nach 7 Tagen ab und muss erneuert werden.

## Einmalige Vorbereitung

1. **Sideloadly installieren** – von der offiziellen Seite sideloadly.io. Die Seite
   nennt auch, welche iTunes- und iCloud-Version unter Windows vorausgesetzt wird
   (die Installer von Apple, nicht die aus dem Microsoft Store).
2. **iPhone per USB verbinden** und am iPhone „Diesem Computer vertrauen" bestätigen.
3. **Apple-ID bereithalten.** Sideloadly fragt nach Apple-ID und Passwort, um bei
   Apple ein kostenloses Entwicklerzertifikat anzufordern. Wer das nicht mit der
   Haupt-Apple-ID tun möchte, legt dafür eine zweite an.

## Build starten

1. Im GitHub-Repo auf **Actions → iOS-Build → Run workflow**.
2. `Release` wählen (läuft eigenständig, ohne PC). `Debug` ist nur für die
   Entwicklung mit Live-Aktualisierung vom PC.
3. Als Mac-Typ `macos-26` lassen. Steht der Lauf länger als etwa 10 Minuten auf
   „Queued", fehlt GitHub gerade ein freier Mac: Lauf abbrechen und mit
   `macos-26-intel` neu starten. Wartezeit kostet keine Build-Minuten.
4. Nach etwa 15–25 Minuten ist der Lauf grün. Unten auf der Seite des Laufs unter
   **Artifacts** die ZIP-Datei `Fitnesstracker-Release-ipa` herunterladen und entpacken.

Darin liegen zwei Dateien:

| Datei | Zweck |
|---|---|
| `Fitnesstracker-Release.ipa` | Standard. Enthält die Berechtigung für die Live-Aktivität. |
| `Fitnesstracker-Release-unsigniert.ipa` | Ausweichlösung, falls Sideloadly die erste ablehnt. |

Ein Build verbraucht im privaten Repo rund 150–250 der monatlich 2000
Gratis-Minuten (Mac-Runner zählen zehnfach). Deshalb nur bei Bedarf bauen.

## Installieren

1. Sideloadly öffnen, die IPA ins Fenster ziehen, iPhone auswählen, Apple-ID eintragen.
2. Unter **Advanced options** nichts entfernen – insbesondere *nicht* „Remove app
   extensions" anhaken, sonst fehlt die Live-Aktivität.
3. **Start** klicken und den Anweisungen folgen (ggf. Bestätigungscode von Apple).
4. Am iPhone, nur beim ersten Mal:
   - **Einstellungen → Allgemein → VPN & Geräteverwaltung** → dem Entwickler-Eintrag
     mit deiner Apple-ID vertrauen.
   - **Einstellungen → Datenschutz & Sicherheit → Entwicklermodus** einschalten und
     das iPhone neu starten. Der Eintrag erscheint erst nach dem ersten Installationsversuch.

## Alle 7 Tage erneuern

Dieselbe IPA erneut mit Sideloadly installieren (iPhone per USB) oder in Sideloadly
die automatische Erneuerung aktivieren. Die App **nicht vorher löschen** – beim
Überinstallieren bleiben alle Trainingsdaten erhalten, beim Löschen sind sie weg.
Vor jedem Erneuern lohnt sich ein Backup-Export aus der App (ab Meilenstein 6).

## Risiko-Test (Meilenstein 0)

Die erste Version ist nur eine Test-App mit einem Bildschirm. Bitte der Reihe nach:

1. „Benachrichtigungen erlauben" tippen und zustimmen.
2. „Test starten" tippen und das iPhone **sofort sperren**.
3. Auf dem Sperrbildschirm: Erscheint die Live-Aktivität? Läuft der 30-Sekunden-Countdown
   herunter und die Gesamtzeit hoch?
4. Nach 30 Sekunden: Vibriert das iPhone **ohne Ton**?
5. Entsperren und eine andere App öffnen: Zeigt die Dynamic Island links die
   Gesamtzeit und rechts die Pause? Lange drücken: erscheint die große Ansicht?
6. Fitnesstracker im App-Umschalter wegwischen: Laufen die Timer weiter?
7. App wieder öffnen → „Live-Aktivität beenden".

Bitte danach melden, welche Punkte geklappt haben, und einen Screenshot des
Abschnitts **Diagnose** schicken. Die Zeile „Version" zeigt, ob wirklich der neue
Build installiert ist; „Live-Aktivitäten erlaubt" muss auf „ja" stehen.

Hinweis: Die Live-Aktivität kommt bewusst ohne App Group aus. Mit kostenloser
Apple-ID hängt Sideloadly eine Kennung an die Bundle-ID an
(z. B. `app.fitnesstracker.privat.G64769PJUW`); eine App Group wäre danach
nicht mehr erreichbar.
