**Windows-Hauptversion: Tauri** · [Start und Build](desktop/README.md) · [Leistungsvergleich](desktop/MESSUNG.md)

<p align="center"><img src="docs/bilder/banner.jpg" alt="Memento Mori: Der schwarze Obelisk über dem nächtlichen Tal" width="100%"></p>

<p align="center">
<img alt="WebGL2" src="https://img.shields.io/badge/Grafik-WebGL2-0a1518?style=flat-square&labelColor=ff6a4d">
<img alt="JavaScript" src="https://img.shields.io/badge/Code-JavaScript-0a1518?style=flat-square&labelColor=ff6a4d">
<img alt="Blender" src="https://img.shields.io/badge/Modelle-Blender-0a1518?style=flat-square&labelColor=ff6a4d">
<img alt="Status: in Entwicklung" src="https://img.shields.io/badge/Status-in%20Entwicklung-0a1518?style=flat-square&labelColor=ff6a4d">
</p>

<p align="center"><b>Ein Open-World-Actionspiel im Browser, in dem fast alles kaputtgehen kann.</b><br>
<a href="#spielen">Spielen</a> · <a href="#die-welt">Die Welt</a> · <a href="#steuerung">Steuerung</a> · <a href="#technik">Technik</a></p>

> 2194. Nach 115 Jahren im Eis wachst du in Kapsel 1 auf. Dein Codename ist WRAITH. Die Leute, denen du vertraut hast, regieren inzwischen die Welt da oben. Und der Bunker will dich nicht gehen lassen.

## Reiß es ein

Häuser, Mauern und Brücken bestehen aus Voxeln und stehen nur, solange sie etwas trägt. Nimm einem Turm die Stützen, und er knarrt, kippt und fällt.

| Der Knall | Dein neuer Eingang |
|:---:|:---:|
| ![Explosion an einer Betonwand](docs/bilder/knall.jpg) | ![Dieselbe Wand mit einem großen Loch](docs/bilder/durchbruch.jpg) |

- **Mit allem, was da ist:** Hammer, Gewehr, Granatwerfer, Haftladungen, Flammenwerfer oder dem Truck mit Seil.
- **Mit Folgen:** Fünf Gruppen merken sich, wem du hilfst. Zerstörte Brücken und Sender verändern Nachschub und Alarm.
- **Auf deinem Weg:** Außenposten stürmen oder mit der richtigen Losung übernehmen, Türcodes knacken, Uniform anziehen.
- **Zu Fuß, am Steuer, in der Luft:** Autos, Fallschirm und ein begehbares Passagierflugzeug.

## Die Welt

<table>
<tr>
<td width="50%"><img src="docs/bilder/kryo.jpg" alt="Halle der Kryoanlage"><br><b>Kryoanlage 07</b><br>Hier wachst du auf. ELIC, die Stimme des Bunkers, hört mit.</td>
<td width="50%"><img src="docs/bilder/neonhafen.jpg" alt="Nasse Gasse mit Lampions und Neonschildern"><br><b>Neonhafen</b><br>Eine Bar, eine Klinik, ein Pfandhaus. Und wer wohnt in 404?</td>
</tr>
<tr>
<td><img src="docs/bilder/glaeserne-wueste.jpg" alt="Flugzeugwrack zwischen Kristallen und toten Bäumen"><br><b>Gläserne Wüste</b><br>Ein Wrack mit sechs Sitzen. Zähl lieber nach.</td>
<td><img src="docs/bilder/helios.jpg" alt="Leuchtender Ring von Helios"><br><b>Helios</b><br>Nicht anfassen, wenn es summt.</td>
</tr>
<tr>
<td><img src="docs/bilder/costa-ferrum.jpg" alt="Hafen und Funkzentrale von Costa Ferrum"><br><b>Costa Ferrum</b><br>Wer Kai 9 hält, hat Radar, Geschütz und Fähre.</td>
<td><img src="docs/bilder/altgrund.jpg" alt="Überflutete Stadt mit Kirchturm"><br><b>Altgrund</b><br>Die Dächer einer versunkenen Stadt.</td>
</tr>
</table>

<details>
<summary><b>Mehr Bilder</b></summary>
<br>

![Der Obelisk bei Nacht](docs/bilder/obelisk.jpg)
![Das Tal im Abendlicht](docs/bilder/tal.jpg)
![Bergbahn und Grenzmauer](docs/bilder/bergbahn.jpg)
![Kernkraftwerk mit Kühltürmen](docs/bilder/kernkraftwerk.jpg)
![Neonhafen von der Straße](docs/bilder/gasse.jpg)

</details>

## Spielen

1. Oben auf **Code → Download ZIP** klicken und alles entpacken.
2. `memento-mori.html` doppelt anklicken.
3. Kurz warten und **Aufwachen** drücken.

Du brauchst keine Installation und beim Spielen kein Internet. Empfohlen sind Chrome oder Edge auf einem PC mit eigener Grafikkarte. Die ganze Welt liegt im Arbeitsspeicher, deshalb kann das Laden bis zu einer Minute dauern.

## Steuerung

| Taste | Aktion |
|---|---|
| `W` `A` `S` `D` | Laufen, mit `Umschalt` rennen |
| `Leertaste` / `C` | Springen / ausweichen |
| Maus links / rechts | Angreifen / greifen und ziehen |
| Mausrad oder `1` bis `0` | Waffe wechseln |
| `E` / `Q` | Benutzen, reden, einsteigen |
| `F` | Fokus: Die Zeit wird langsam |
| `V` | Tritt oder lautlos ausschalten |
| `M` | Karte, sobald du sie gefunden hast |
| `F6` | Fotomodus |

Die vollständige Liste steht im Spiel unter **Steuerung**.

## Technik

Das Spiel läuft ohne fertige Spiel-Engine und ohne Build-Schritt.

- **Welt:** 512 × 768 Meter und 40 Meter hoch, aufgebaut aus rund einer Milliarde Voxeln mit 25 cm Kantenlänge
- **Grafik:** eigener WebGL2-Renderer mit Tageszeiten, Wetter, Nebel und nassen Straßen
- **Physik und Wege:** Rapier für Trümmer und Fahrzeuge, Recast für die Wege der Figuren
- **Modelle:** Figuren, Waffen, Fahrzeuge und Einrichtung aus Blender, die Quelldateien liegen bei

| Ordner | Inhalt |
|---|---|
| `engine/` | Voxel, Physik, Navigation, Rendering, Audio und Speicherlogik |
| `spiel/` | Regeln, Szenen, Figuren, Missionen und Anbindung an die Engine |
| `inhalt/` | Kapitel, Dialogdaten, Weltmaße, Materialien, Shader, Modelle und Ton |
| `desktop/` | Windows-Anwendung und [Architekturprüfung](desktop/README.md) |
| `blender/` | Bearbeitbare Modelle und Exportskripte |
| `ton/` | Quellen der Sprachausgabe |
| `lib/` | Bibliotheken und ihre Lizenzen |
| `docs/` | Bilder, Quellen und Entwicklungsgeschichte |

## Stand

Memento Mori ist in Entwicklung. Der Prolog, sieben Kapitel und alle gezeigten Orte sind eingebaut. Rechne noch mit Fehlern und Umbauten, denn die Kampagne wurde noch nicht am Stück durchgespielt.

Wie alles angefangen hat, zeigt die [Entwicklungsgeschichte](docs/entwicklung/README.md).

## Quellen

Ein Spiel von **Finn Paulsen**. Bibliotheken, Klänge und Stimmmodelle stehen mit ihren Lizenzen in den [Quellen](docs/QUELLEN.md).
