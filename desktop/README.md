# Memento Mori für Windows x64 · 0.1.0

Beide Varianten verwenden dieselbe lokale WebGL2-Spielwelt. Tauri nutzt das installierte WebView2, Electron enthält Chromium. Das Spiel bleibt über die HTML-Datei startbar.

## Start

* Electron über `out/Memento Mori-win32-x64/Memento Mori.exe` starten. Den Ordner zusammen lassen.
* Tauri über `target/release/memento-mori.exe` starten. Kopien für den direkten Start und die Installation liegen in `out/Tauri`. Der Installer in `target/release/bundle/nsis` ist optional. Er kann WebView2 nachladen, wenn es fehlt.
* F11 schaltet den Fenstermodus um. Esc führt aus dem Spiel ins Menü. Zum Schließen „Spiel beenden“ auswählen.
* Lokale Testbuilds ohne Codesignatur. Vor einer Verteilung die Musikrechte der beiden bereitgestellten MP3s klären.

## Phase 2 · Lokale Speicherplätze in Tauri

Im Pausenmenü „Spielstände auf diesem PC“ öffnen. Plätze 1 bis 3 speichern den aktuellen Kontrollpunkt und Weltänderungen. Ein belegter Platz erfordert eine zweite Bestätigung. Beim Laden wird der aktive Fortschritt unter „Vor dem letzten Laden“ gesichert und das Spiel neu gestartet. Wer einen früheren Stand behalten möchte, speichert ihn auf einem nummerierten Platz.

Rust schreibt die Dateien 1.json bis 3.json sowie die Sicherung 0.json nach `%LOCALAPPDATA%\games.mementomori.desktop\Saves`. F5 schreibt den aktuellen Kontrollpunkt nach 4.json. F9 lädt ihn direkt und sichert den bisherigen Stand in 0.json. 5.json wird beim Pausieren und nach je 120 aktiven Spielsekunden erneuert. Die automatische Sicherung lässt sich im Menü laden. Weiterspielen nutzt weiterhin das bisherige Profil. Die Spielwiese und gesperrte Flugphasen sind ausgenommen.

Die Speicherlogik in `engine/speicher.js` arbeitet über Funktionen für Datenaufnahme, Prüfung, Dateizugriff und Wiederherstellung. `spiel/standtransfer.js` kennt die Spielwelt, `desktop/src/stand.rs` die Windows-Dateien. Die sieben Kapitelkontakte und Lichtvorgaben stehen in `inhalt/kapitel.js`. Tests im desktop-Ordner mit `node slots-test.mjs` und `cargo test --release --locked`.
 Der Browsertransfer bleibt für den Wechsel aus Edge verfügbar.

## Spielstand mitnehmen

Im bisherigen Browser mit dem bisherigen Profil die ursprüngliche memento-mori.html öffnen und im Menü „Spielstand übertragen“ auf „Sicherung speichern“ klicken. Im neuen Programm vor dem ersten Spielstart die eigene JSON-Datei unter „Spielstand übertragen“ auswählen. Nach dem Neuladen „Weiterspielen“ wählen. Einstellungen und Spielwiese werden nicht übertragen. Der Import ersetzt keinen bestehenden Fortschritt.

Die Datei enthält die vorhandenen Kapitel-, Inventar-, Ruf-, Handlungs- und Notizdaten sowie die gespeicherten Weltänderungen. Die Weltblöcke sind als Base64-kodierte RLE-Paare aus Material und Anzahl gespeichert, 32³ Voxel je Block. Weltversionen müssen übereinstimmen. Das ist der bestehende Checkpoint-Stand, kein Abbild aller laufenden Simulationen. Die JSON-Datei ist als Transportformat auch außerhalb des Browsers lesbar. Die laufende Speicherung nutzt weiterhin localStorage und IndexedDB im jeweiligen Profil. Bei Electron kann sich der Profilzugriff beim Verschieben des Spielordners ändern. Vor einem Umzug exportieren.

## Engine und Inhalte

Die HTML-Datei lädt die klassischen Skripte in fester Reihenfolge, auch offline. Die Laufzeitmodule in `engine/` verwenden für Zugriffe auf die Anwendung ausschließlich `MMHost` aus `spiel/schnittstelle.js`. Häufig benötigte Weltmaße und Materialtabellen sind direkt gebunden. Getter lesen erst später initialisierte Werte. `spiel/anschluss.js` verbindet Bildtakt und Physik mit den Spielregeln. Der Speicherdienst erhält seine Funktionen separat beim Erzeugen.

Neue Kapitel, Dialogtabellen und Materialwerte gehören nach `inhalt/`, generierte Modelle und Tonbanken nach `inhalt/js/`. Interaktive Dialoge, prozedurale Baupläne und Entscheidungen bleiben Spielcode in `spiel/`. Der Einstieg ist `spiel/einstieg.js`. Alle Skripte teilen weiterhin den klassischen JavaScript-Kontext. Eine Portierung in eine andere Engine erfordert eigene Adapter und eine Übersetzung der ausführbaren Spielregeln.

`node boundary.mjs` läuft bei jedem Windows-Build. Die Prüfung kontrolliert die Skriptpfade, freie Bezeichner der Laufzeit und Abhängigkeiten der Datentabellen. `node slots-test.mjs` prüft den separaten Speicherdienst.

## Reproduzieren

Windows x64 mit Node.js 24, Rust MSVC, Visual Studio C++ Build Tools, Windows SDK und WebView2. PowerShell im Ordner desktop.

```powershell
npm.cmd ci
npm.cmd run build:tauri
npm.cmd run build:electron
.\node_modules\.bin\tauri.cmd bundle -b nsis -c installer.json
node release.mjs
node installer.mjs
```

Der optionale Electron-Installer benötigt makensis.exe aus dem Tauri-Bundle oder den Pfad in MAKENSIS. Er installiert für den aktuellen Benutzer und lässt Spielstände bei Deinstallation bestehen.

Der Paketbau verwendet nur die Spieldaten aus dem übergeordneten Projekt. Er erzeugt keine Musik neu. Nach Änderungen beide Builds erneuern. Ausgabeverzeichnisse und isolierte Testprofile werden nicht eingecheckt.

## Vergleich

```powershell
node bench.mjs electron edge tauri
node bench.mjs tauri edge electron
$env:MM_SYNC='1'
node bench.mjs electron tauri edge
Remove-Item Env:MM_SYNC
```

Die Messung verwendet den Edge-Installationspfad aus den vorhandenen Prüfern, separate Profile sowie lokale Debug-Ports. Alle Fenster im Vordergrund lassen. NVIDIA-SMI liefert GPU-Messwerte. Die numerischen Reihen in profiles/results.jsonl enthalten Durchschnitts-FPS, FPS aus der mittleren Dauer des langsamsten Prozents, p99 in ms, mittlere GPU-Zeit in ms, Breite, Höhe und WebGL-Fehlercode. Das erste Messpaar lief ohne VSync-Limit. MM_SYNC entfernt die zusätzlichen Schalter für Bildrate, VSync und Autoplay. Die interne Auflösung ist in beiden Fällen fest. Die Messung erzwingt identische Kamera und Tageszeit, aber keine identischen Zufallswerte der Simulation.

```powershell
Set-Location ../pruefung
node t.mjs "kryo&welt" ../desktop/export-test.mjs export 960 540
Set-Location ../desktop
$env:MM_IMPORT='1'
node bench.mjs tauri
Remove-Item Env:MM_IMPORT
```

Der Transfertest benötigt das vom Vergleich angelegte Verzeichnis profiles. Er verwendet ausschließlich künstliche Testdaten.
