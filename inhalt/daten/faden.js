'use strict';
const FD_WARUM=['',
 'Er war dabei, als sie dich hingelegt haben. Er wohnt am nächsten.',
 'Flug 207 wurde über ein Konto in Neonhafen bezahlt. Zero kennt die Nummer.',
 'Die Fracht von Konto 714 ging zum Westkai. Voss hat sie angenommen.',
 'Flug 207 ist nie angekommen. Rane saß an Bord, und die Blackbox lief mit.',
 'Das Signal, das ihn vom Himmel geholt hat, kam aus Helios. Dort sitzt Ward.',
 'Der Kern aus Helios versorgt die Unterstadt. An ihr hängt das Tor zum Obelisken.',
 'Alle sechs zeigen auf denselben Stuhl. Der Obelisk ist offen.'];
const FD_GABE={
  mantel:['anzug',-1,'Nela gibt dir den gepanzerten Mantel ihres Bruders. Er fängt die Hälfte ab.'],
  konto:[null,-1,'Zero zahlt dir deinen Anteil von Konto 714 aus. 300 Mark.',300],
  schirm:['schirm',-1,'In der Frachtkiste liegt ein Fallschirm. Er öffnet sich, wenn du tief fällst.'],
  rucksack:['rucksack',-1,'Ranes Raketenrucksack funktioniert noch. Halt in der Luft die Leertaste.'],
  magazin:['magazin',-1,'Wards Werkbank steht noch. Deine Magazine fassen jetzt mehr.'],
  granat:[null,2,'Die Namenlosen geben dir ihren Granatwerfer. Sie brauchen ihn nicht mehr.']};
const FD_ENDE={
  namen:['REDEMPTION','Alle bekommen ihre Erinnerung zurück. Auch die Sieben. Auch du.'],
  verkauf:['ASCENSION','Die Erben haben jetzt alles. Sie wissen, wo du wohnst, und bald auch, wer du morgen bist.'],
  aus:['BLACK VEIL','Die Leitung ist tot. Niemand wird je erfahren, was du getan hast. Du auch nicht.'],
  stuhl:['VENGEANCE','Der Stuhl erinnert sich an dein Gewicht. Sechs Lichter werden rot. Diesmal gehorchen sie.']};
