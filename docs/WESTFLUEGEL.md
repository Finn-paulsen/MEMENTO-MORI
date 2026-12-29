# CRYO-07 · Westflügel

Hinter Kapsel 01 an der westlichen Stirnwand beginnt der Nebentrakt. Die breite Treppe führt nach Norden hinauf zur Verwaltung und nach Süden hinunter zur Versorgung und zum Kern. Außen liegen zwei schmale, kamera­freie Wartungswege. Die Ebenen sind im Hang versetzt. Der alte Weg über das Drucktor bleibt bestehen.

## Spielablauf

1. Im Altbau N-07 einschalten. In UG 1 den Ausweis aus der Kontrolle holen. Ein weiterer Druck öffnet die Kameras des Altbaus.
2. In UG 2 die Archivnummer im Kühlarchiv finden. Für die Rettung zuerst in UG 3 das Kühlbecken öffnen und danach in Kryo B die vier Kapseln stabilisieren.
3. Im Umspannwerk die Überwachung unterbrechen oder mit einem entfernten schweren Aufprall ablenken. Die Turbinen versorgen den Lastenaufzug nach UG 1.
4. In UG 4 Speicher 03 lesen. Für die Trennung im Drohnenlabor umschalten. Am Kern zweimal bestätigen. Der Fluchtstollen im Südosten führt direkt ins Freie. Der abgeschaltete Westkern lässt den ursprünglichen Sicherheitskreis des Altbaus intakt.

## Lokale Produktion

Die Ausgabe liegt im Spiel. Zum Spielen sind weder Python noch Internet nötig. ELIC verwendet [Piper Kerstin low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/low) mit 16 kHz. Die Modellkarte nennt CC0 für den Datensatz. Zum Neuerzeugen mit piper-tts 1.9.3 und FFmpeg die .onnx und .onnx.json nebeneinander ablegen und python ton/elic.py PFAD/kerstin.onnx starten. Falls ton/bunker.py neu ausgeführt wird, danach wieder ton/elic.py ausführen. Die übrigen Rollen bleiben erhalten.

Die für js/west-ton.js gekürzten, normalisierten und als Opus eingebetteten Aufnahmen stammen von Freesound, jeweils CC0 1.0.

- [Door Smash 3 · qubodup](https://freesound.org/people/qubodup/sounds/218888/)
- [Computer hum · dav0r](https://freesound.org/people/dav0r/sounds/381258/)
- [fan_garage · loganzsound](https://freesound.org/people/loganzsound/sounds/774235/)
- [Medium-light Dripping water · Sadiquecat](https://freesound.org/people/Sadiquecat/sounds/850743/)
- [footsteps boots metal 2 · alec_mackay](https://freesound.org/people/alec_mackay/sounds/463666/)

Die Musik entsteht in js/reststrom.js. Neun Szenen nutzen dieselben sechs synchronen Spuren mit wechselnden Motiven. Speicherstand unter HABE.tief. Kein automatischer Reset von Weltdaten.
## Neubesetzung

Alle 652 Einträge laufen aus lokalen Audiobanken. Die übrigen 597 Aufnahmen werden mit ton/neubesetzung.py aus den vorhandenen Schlüsseln und ton/besetzung.json erzeugt. Die älteren Windows-Generatoren sind für diesen Ablauf nicht erforderlich. Neue Rollen und abweichende Aussprache in besetzung.json pflegen. Die 55 ELIC-Zeilen bleiben separat in ton/elic.py.

In einen lokalen Modellordner jeweils das deutsche Modell und die zugehörige .onnx.json mit gleichem Stamm legen. Die ersten drei Modellkarten nennen CC0 für den jeweiligen Trainingsdatensatz. Die drei weiteren Modelle basieren auf M-AILABS.

- kerstin.onnx aus [Kerstin low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/low)
- thorsten.onnx aus [Thorsten medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium)
- emo.onnx aus [Thorsten Emotional medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten_emotional/medium)

Mit piper-tts 1.9.3 und FFmpeg im Suchpfad ausführen. python ton/neubesetzung.py MODELLORDNER speichert einen lokalen Clip-Cache im Modellordner. Die Modelle müssen nicht mit dem Spiel ausgeliefert werden.

Zusätzliche Besetzung, ebenfalls jeweils mit zugehöriger .onnx.json

- ramona.onnx aus [Ramona low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/ramona/low)
- karlsson.onnx aus [Karlsson low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/karlsson/low)
- eva_k.onnx aus [Eva K x_low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/eva_k/x_low)

[Datensatz und Lizenz von M-AILABS](https://github.com/i-celeste-aurora/m-ailabs-dataset#license). Das Spiel enthält nur die synthetisierten Spieltexte. Kein Trainingsmaterial liegt bei.

## Magazin 07 und ECHO

Am Nordende von UG 1 öffnet der Dienstausweis das Magazin. Alternativ den westlichen Wartungsgang nehmen oder die Überwachung in UG 3 abschalten und die Tür von Hand entriegeln. SABLEs Pistole erhält einmal 12 Reservepatronen.

Für die dritte Kernentscheidung die Übergabeliste im Magazin lesen. In Speicher 03 das Band und danach die zweite Spur abrufen. Den Hinweis in Kapsel 19 lesen, Kryo B stabilisieren und die Turbinenreserve aktivieren. Noch einmal Speicher 03 aufrufen und am Kern zweimal bestätigen. Das Drohnenlabor kann die Vorwahl vor der Bestätigung ändern. Im Inselbetrieb ist die Turbinenreserve dauerhaft für die Kapseln gesperrt.

Das Außenschott über dem Förderkorb hat einen Druckhebel. Nach zwei Verriegelungen startet die vorhandene Türfahrt. Die Außensteuerung bleibt unverändert.
