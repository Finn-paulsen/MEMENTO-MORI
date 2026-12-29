'use strict';
const RATZIEL=['Kant · Lieferverträge und Kontrolle','Voss · sichere Arbeit und Lohn','Jule · unabhängige Versorgung','Torwache · Akten geheim halten','Ilse · Schutz und Aufklärung'];
const RATBONUS=['Kant · 60 Mark Lieferkredit','Jule · 45 Patronen für die Pistole','Jule · Verbandszeug heilt vollständig','Torwache · freier Zutritt ohne Verzerrer','Voss · 80 Mark aus der Hilfskasse'];
const RATBED=['Direktion ≥ 3','Bund ≥ 3, Freie ≥ 1, Bündnis','Freie ≥ 3, Aufgetaute ≥ 1, Bündnis','Nacht ≥ 3, Bündnis mit Direktion, vor Kap. 9','Aufgetaute ≥ 3, Bund ≥ 1, Bündnis'];
const RATSTIMME={
 strom20:['voss','Die Schicht hat die Wohnhäuser direkt angeschlossen. Für dich bleiben zwanzig Mark.'],
 strom40:['voss','Die Stromgelder sind da. Vierzig Mark.'],
 strom60:['voss','Kant hat die Lieferung für die Direktion bezahlt. Sechzig Mark, wie vereinbart.'],
 tarif:['voss','Der alte Vertrag läuft aus. Die Schicht braucht Geld für Kupfer. Kant zahlt, wenn er die Namen aus den Kapseln kriegt. Jule will lieber selber Leitungen ziehen.'],
 netz:['voss','Jule bringt die Leitungen. Meine Leute machen die Nachtschicht. Zum ersten Mal hängen Werk und Siedlung am selben Sicherungskasten.'],
 liste:['voss','Das Kupfer ist schon da. Und vor Ilses Wohnung steht seit heute früh ein grauer Wagen. Den Mann darin kenne ich von der Dienststelle.'],
 schutz:['voss','Die Namen sind weg. Die Leute im Werk werden mich fragen, wovon ich jetzt das Kupfer zahle. Ich sag ihnen, sie sollen dich fragen.'],
 lohn:['voss','Achtzig Mark. Dafür kriegen wir wenigstens die Leitung zur Küche hin. Jule sagt, sie schickt zwei Leute mit Werkzeug.'],
 kredit:['kant','Die Direktion hat dir ein Konto eröffnet. Sechzig Mark. Unterschreib mit dem Namen, der dir gerade passt.'],
 mun:['jule','Voss hat die Kiste durch die Kontrolle gebracht. Ich hab sie trocken gelagert. Fünfundvierzig Schuss. Zähl ruhig nach.'],
 heil:['jule','Ilse hat mir gezeigt, wie das geht. Halt still. Und wenn du sie siehst, sag ihr, wir brauchen wieder Mull.'],
 frei:['nachttor','Ihr Name steht auf der Lieferliste. Gehen Sie durch. Und lassen Sie die Hände da, wo ich sie sehen kann.'],
 kasse:['voss','Ilse hat die alten Beitragsbücher gefunden. Die Schicht hat für euch weiter eingezahlt. Achtzig Mark davon gehören dir.'],
 wut:['jule','Du hast ihnen die Namen gegeben. Wir bringen die Leute jetzt jede Nacht woanders unter. Gestern war mein Bett dran.'],
 dank:['jule','Ilse ist heute mit der Straßenbahn gefahren. Zum ersten Mal ohne vorher nachzusehen, wer an der Haltestelle steht.'],
 streit:['jule','Mit den Leuten vom Werk rede ich erst wieder, wenn sie den Strom auch bei denen anlassen, die nicht zahlen können.']
};
