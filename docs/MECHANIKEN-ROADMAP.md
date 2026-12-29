# MEMENTO MORI · Bestandsaufnahme und Umsetzungsroadmap

Stand: 29.12.2026

Diese Liste trennt vorhandene, nur teilweise vorhandene und noch fehlende Systeme. Sie ist als Reihenfolge für die nächste Umsetzung gedacht, nicht als Behauptung, dass alle Punkte bereits spielbar oder kampagnentauglich sind.

## Aktuelle Einordnung

### Bereits vorhanden oder klar angelegt

- **Dynamische Rückeroberung:** [js/revier.js](../js/revier.js) verwaltet Gebiete, Streifen, Angriffe, Versorgung und die Rückgabe eines Außenpostens. Die Mechanik ist regional begrenzt und arbeitet mit drei Gebieten. Sie ist noch keine vollständige Kampagnen- oder Provinzsimulation.
- **Versorgung und Brücken:** [js/revier.js](../js/revier.js) prüft Brückenschäden, plant Umwege und steuert Boten/Lieferungen. Die Energieabhängigkeit ist in der Kryoanlage und in mehreren Talanlagen vorhanden, aber noch nicht als einheitliche Versorgungskette für alle Militäranlagen modelliert.
- **Verkleidung:** [js/extra.js](../js/extra.js) enthält zwei Uniformarten und eine einfache Tarnlogik. Ausweise und mehrere Sicherheitsstufen sind an einzelnen Orten vorhanden, aber noch kein durchgängiges Identitäts-/Zugangssystem.
- **Verkleidung/Sicherheitsstufen:** [js/extra.js](../js/extra.js) unterscheidet jetzt Küstenwache (Stufe 1) und Thorns Uniform (Stufe 2). Die Tarnwirkung prüft Gegnergruppe und Alarmstatus; eine zentrale Ausweis-/Kontrollsystematik fehlt weiterhin.
- **Gefangennehme/Austausch:** Ergebenen Gegnern kann mit E in [js/leute.js](../js/leute.js) Gefangenschaft zugeordnet werden. E entlässt sie, Umschalt + E tauscht sie gegen 25 Mark und einen Ehrenpunkt. Das ist als vertikaler Prototyp, nicht als vollständiges Geiselsystem, umgesetzt.
- **Klettern:** [js/griff.js](../js/griff.js) enthält Leiterbenutzung, Kanten greifen und Hochschwingen. Greifhaken und Seilrutschen sind nicht vorhanden.
- **Begleiter:** [js/extra.js](../js/extra.js) enthält einen Hund und einen Bruder mit Kampfbeteiligung, Verwundung und Rückkehr an den Spieler. Eine allgemeine Begleiter-KI mit Fahren, Deckung und Gruppenbefehlen fehlt.
- **Dynamische Zerstörung:** Die Welt verwendet echte Voxelzerstörung, Einsturzaufträge, Abrisskamera und zerstörbare Gebäude. Verkehrswege und Missionen werden dadurch teilweise verändert, aber nicht systematisch als globale Missionssimulation.
- **Gegnerrollen:** Das Spiel enthält Werkschutz, Nachtschicht, Drohnen, Schild-/Rammspezialisten, Jagdmaschinen und weitere Rollen in klassischen Gegnerdaten und KI-Spezialfällen. Ein einheitliches Rollenmodell mit Ingenieur, Sanitäter, Jäger und Kapitulationsverhalten fehlt.
- **Charakterbasis:** [js/figur.js](../js/figur.js) enthält Größen-, Breiten-, Kleidungs-, Haar- und Ausrüstungsvariation; mehrere wichtige Figuren besitzen eigene Meshes. Individuelle Gesichter, vollständige Gesichtsmimik und durchgängige Lippenbewegungen sind nicht vorhanden.
- **Story-/Erinnerungsbasis:** Kryokapseln, WRAITH, ECHO, Gedächtnisarchive, Aufzeichnungen und mehrere mögliche Enden sind vorhanden. Das zweite große Twist-Motiv (Spieler als ehemaliger Blackveil-Entwickler) ist nicht als zusammenhängende, bestätigte Kampagnenaufklärung umgesetzt.

### Teilweise vorhanden

| Wunschpunkt | Aktueller Stand | Hauptlücke |
|---|---|---|
| Dynamische Eroberung | Gebietswechsel und Rückeroberung in drei Gebieten | Mehr Regionen, dauerhafte Frontlinien, strategische Nachschubentscheidung |
| Versorgungsketten | Brückenprüfung, Boten, Stromkreise, Relais | Gemeinsame, speicherbare Ketten zwischen Kraftwerk, Militäranlagen und Nachschub |
| Verkleidung | Uniformen, einzelne Ausweise, Ortstarnung | Ausweisfälschung, Sicherheitsstufen, Erkennung bei Nähe/Verhalten |
| Geiselnahme | Gefangene/Verhöre in Dialogen und Missionen vorhanden | Allgemeines Gefangennehmen, Bewachen, Austauschen, Befreien |
| Sabotage | Stromabschalten, Relais trennen, Maschinen und Anlagen manipulieren | Zeitversetzte Auslösung, Unfalltäuschung, allgemeines Sabotageziel |
| Körperliche Verletzungen | Treffer, Taumeln, Hinken/Fallverhalten | Dauerhafte Folgen, Waffenverlust, Einschränkungen über Heilung hinaus |
| Gegnerverhalten | Alarm, Deckung, Flucht, Angsttexte, einzelne Kapitulation | Regelmäßiges Sprechen, koordinierte Rollen, belastbare Kapitulation |
| Bosse | Figuren wie der Hirte, Thorn, der Erste und der Archivar sind angelegt | Eigene Bossphasen, mehrere verbindliche Ausgänge, keine künstlichen Lebensbalken |
| Unterwasserwelt | Wasserflächen und Unterwasserbereiche existieren | Tauchen, Sauerstoff, Unterwasserbewegung, versunkene Räume |
| Erinnerungsmechanik | Archive, Aufnahmen, Grabtexte, Gedächnisräume | Erlebbare Szenen der Vergangenheit mit nutzbaren Geheimnissen und Entscheidungen |

### Noch nicht vorhanden

- Greifhaken
- Seilrutschen
- Allgemeines Gefangennehmen/Verhören/Austauschen
- Gefälschte Ausweise und mehrstufige Identitätsprüfung
- Einheitliche Versorgungskette für Kraftwerke und Militäranlagen
- Ingenieur-, Sanitäter-, Jäger-, Kampftaucher- und Überläuferrollen als vollständige KI-Sets
- Mehrere Ausgänge für jeden menschlichen Boss
- Sauerstoffsystem und Unterwasserbewegung
- Vollständige Erinnerungsreisen in eine frühere Stadtversion
- Vollständige Gesichtsmimik, Augenbewegungen und Lippenbewegungen
- Durchgängiges Magazin-/Holster-, Tür-/Schalter- und Trage-/Einsteigen-Animationssystem

## Empfohlene Umsetzung in Stufen

### Phase 1 · Stabiler vertikaler Prototyp

Ziel: ein zusammenhängendes Szenario statt zehn isolierter Systeme.

1. **Versorgungskette** mit einem Kraftwerk, einem Relais und einer Militäranlage.
2. **Brücken-/Nachschubbruch** über den vorhandenen Brückenmechanismus.
3. **Verkleidung und Sicherheitsstufe** mit Uniform, echtem Ausweis und einem Zugangskontrollpunkt.
4. **Eine Gefangennehmung** mit Befreien, Wachen und Austauschen.
5. **Eine Rolle** als Ingenieur oder Sanitäter mit sichtbarer Aufgabe.

Akzeptanzkriterien:

- Die Kette ist über Speicherstände reproduzierbar.
- Abschalten/Umleiten hat sichtbare Folgen für Versorgung und Gegnerverhalten.
- Eine falsche Identität kann auffallen und Alarm auslösen.
- Ein Gefangener hat mindestens Befreien, Austauschen und Bewachen als echte Entscheidungen.
- Die neue Rolle verhält sich nicht nur dekorativ.

### Phase 2 · Bewegung und Weltwirkung

1. Kletterlogik auf vorhandener [js/griff.js](../js/griff.js)-Basis erweitern.
2. Greifhaken als eigenständiges Werkzeug mit Ankerpunkt und Seilverbindung.
3. Seilrutschen als spezielle Bewegung zwischen markierten Ankern.
4. Unterwasserbewegung und Sauerstoff für eine kleine versunkene Mission.
5. Gebäude-/Brückenschäden als Missionszustand speichern.

### Phase 3 · Gegneridentität

Eine Rolle nach der anderen als echtes KI-Modul:

1. Werkschutz
2. Sturmtruppe
3. Ingenieur
4. Sanitäter
5. Scharfschütze
6. Jäger
7. Schwer gepanzerter Soldat
8. Überläufer
9. Kampftaucher
10. Blackveil-Einheit

Jede Rolle bekommt: Zielpriorität, Geräusch-/Sichtreaktion, Kommunikation, Heilung/Reparatur, Rückzug und Kapitulationsbedingungen.

### Phase 4 · Erinnerungen und große Story

1. Die Kryo-/WRAITH-Hinweise zu einer zusammenhängenden Aktenkette verbinden.
2. Die Aufnahme des wiederholten Todes als bestätigtes Storyelement einbauen.
3. Die Rolle des Spielers als ehemaliger Blackveil-Entwickler beweisbar machen.
4. Eine erinnerbare Vergangenheit der Hohlstadt als begrenzte, spielbare Szene bauen.
5. Die Erinnerung muss aktuelle Geheimnisse oder Entscheidungen verändern.

### Phase 5 · Bosse

Jeder menschliche Boss erhält erst eine kleine, eindeutige Kampagne:

- Standort und Geschichte
- eine erkennbare persönliche Motivation
- mindestens: töten, gefangen nehmen, überzeugen, verschonen
- keine künstlich großen Lebensbalken
- sichtbare Folgen der Entscheidung in Dialog, Gebiet und Speicherstand

Empfohlene Reihenfolge:

1. Der Hirte
2. Thorn
3. Der Archivar
4. Dr. Helena Weiss
5. Der Wärter
6. Generalin Falk
7. Kapitän Voss
8. Der Erste
9. KASTOR

### Phase 6 · Modelle und Animationen

Nicht als ein einzelnes großes Assetprojekt, sondern als nachgelagerte Integration:

1. Prototyp für einen wichtigen Charakter mit Gesicht, Frisur und Bewegungsprofil.
2. Holster und Magazinwechsel als wiederverwendbare Spieleranimation.
3. Handbedienung von Türen und Schaltern.
4. Klettern und Verletzten tragen.
5. Fahrzeugtüren und Einsteigen.
6. Gegner: Deckung, Verwundete ziehen, ergeben, Stolpern, Flucht.

## Empfohlene nächste Entscheidung

Als nächstes sollte **Phase 1 als vertikaler Prototyp** umgesetzt werden. Die vorhandene Rückeroberungs-, Brücken-, Uniform- und Begleiterbasis erlaubt einen kleinen Test ohne neuen globalen Weltsystem-Stack. Erst danach sollten Greifhaken, Unterwasserwelt und vollständige Boss-/Animationssysteme angegangen werden.
