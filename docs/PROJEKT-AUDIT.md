# MEMENTO MORI · Projekt-Audit

Stand: 29.12.2026

## Gefundene Fehler

- Mehrere zustandsbasierte Hilfsfunktionen erzeugten bei fehlendem `HABE`-Objekt nur ein temporäres Objekt. Fortschritt wurde dadurch nicht zuverlässig gespeichert.
- Betroffen waren unter anderem Westflügel, Eden Valley, Vesper, Gebietsstände, Außenposten und Schichtspur.
- Das Missions-, Erkundungs- und Ereignissystem konnte neue Zustände anlegen, ohne sie zuverlässig an `HABE` zu binden.
- Die Missionsjournal-Taste `J` kollidierte mit der Reihenfolge-Steuerung für Haftladungen.
- Das neue Erkundungsrätsel verwendete die Anwesenheit von drei Hinweisen, nicht deren gespeicherte Ziffern.
- Die Missionskonsequenz- und Lösungserkennung musste gegen vorhandene Zustände nachladen können.
- Die Generatorstörung stellte Licht und Sicherheit pauschal wieder her, statt den Zustand vor der Störung wiederherzustellen.
- Die Kryo-/Sicherheitsbereiche enthielten noch wenige passende technische Kleinobjekte.

## Behoben

- Westflügel-, Eden-, Vesper-, Gebiets-, Außenposten- und Schichtspur-Zustände werden jetzt tatsächlich in `HABE` angelegt und erhalten.
- Missions-, Erkundungs- und Ereigniszustände werden jetzt persistent gespeichert.
- Missionsjournal `J` ist außerhalb der Haftladungsbedienung verfügbar; die Steuerung wurde im Menü angepasst.
- Das Erkundungsrätsel speichert und prüft den gelösten Code `741`.
- Missionslösungen werden beim Laden aus bestehenden Spielzuständen rekonstruiert.
- Generatorstörung stellt den vorherigen Sicherheits- und Lichtzustand wieder her.
- Kryoanlage: Wartungswagen, Werkzeugkiste, Kabelkanäle, Rohre, Teilewagen, Aktenstapel und Warnlampen wurden in passende Räume ergänzt.
- Keine Laufwege oder Missionsobjekte wurden durch Dekoration blockiert.

## Verbesserte Funktionen

- Intelligenterer Gegneralarm mit Normal-, Verdachts-, Such-, Alarm- und Kampfzustand.
- Geräusch-/Sichtreaktionen nutzen vorhandene Hindernisprüfungen.
- Bewegungsmelder und Kameras hängen an der Sicherheitsstromversorgung.
- Dynamische Ereignisse nutzen bestehende Strom-, Licht-, Alarm- und Speichermechaniken.
- Kartenfilter, Standortinformationen, Marker und Wegpunkte nutzen echte Spielkoordinaten.
- Missionsjournal zeigt aktive, abgeschlossene und fehlgeschlagene Missionen.
- Beispielmission „Das stille Forschungsgebiet“ unterstützt Karte, Strom/Wartung, Terminal-Hacken und Wartungsschacht.
- Optionales Erkundungsrätsel im Westflügel mit drei Dokumenthinweisen und Belohnung.

## Neue Funktionen

- [js/missionen.js](../js/missionen.js)
- [js/erkundung.js](../js/erkundung.js)
- [js/ereignisse.js](../js/ereignisse.js)
- [pruefung/missionen-neu.mjs](../pruefung/missionen-neu.mjs)
- [pruefung/erkundung-neu.mjs](../pruefung/erkundung-neu.mjs)
- [pruefung/ereignisse-neu.mjs](../pruefung/ereignisse-neu.mjs)
- [pruefung/gesamt-neu.mjs](../pruefung/gesamt-neu.mjs)

## Dekorierte Räume

- Silent Ward: Wartungswagen, Werkzeugkiste, Kabelkanäle und lose Teile.
- Vorraum: Sicherungskasten, Kabelkanäle und technische Beleuchtung.
- Generatorraum: Teilewagen, Rohre und Warnlampe.
- Sicherheitsraum: abgenutzte Sitzfläche, Aktenstapel und Lampen.

## Tests

- `node pruefung/check.mjs`: Syntax ok
- Isolierter Kryo-Prolog: erfolgreich
- Karten-Test: Karte, UI, Standortinfo und Wegpunkt erfolgreich
- Missions-Test: Karte, Strom, Hack und Wartungsschacht erfolgreich
- Erkundungs-Test: Hinweise, Code, Raumöffnung und Belohnung erfolgreich
- Ereignis-Test: Relaisausfall und Reparatur erfolgreich
- Revier-Test: erfolgreich
- Speichern/Laden: Missions-, Erkundungs- und Ereigniszustände erhalten
- GL-Fehler im Prolog-Test: 0

## Weiterhin offen

- Automatische Geschütztürme fehlen als eigenständiges Gameplay-System.
- Die bestehenden Raumdekorationen sind bewusst klein und nicht prozedural.
- Einige ältere Missionswege sind weiterhin als Kapitel-/Zielsystem aufgebaut und nicht vollständig an das neue Journal angebunden.
- Umfangreiche Kampagnen- und Langzeitläufe sind nicht vollständig automatisiert.
- Alte Browser-Speicherstände können neue Voxelgeometrie überlagern; ein automatischer Weltreset bleibt absichtlich ausgeschlossen.

## Empfohlene nächste Schritte

1. Weitere Missionen über `MISSIONS.defs` ergänzen und bestehende Kapitelziele schrittweise darauf abbilden.
2. Das Journal mit Missionsfilter und Standortverknüpfung erweitern.
3. Weitere Westflügelräume mit funktionsbezogener Dekoration versehen.
4. Spielbare Sicherheitskontrollen und Bewegungsmelder über weitere Gebiete übertragen.
5. Zusätzliche save/load-Regressionen für alte Spielstände und Kapitelwechsel ergänzen.
