'use strict';
const FD_LEUTE=[
 {name:'Father Malach',ort:'Eden',titel:'Der Hirte',bild:[.66,.53,.27]},
 {name:'Evelyn Cross',ort:'Neonhafen',titel:'Konto 714',bild:[.62,.08,.32]},
 {name:'Marcus Voss',ort:'Costa Ferrum',titel:'Die stumme Fähre',bild:[.16,.26,.36]},
 {name:'Viktor Rane',ort:'Gläserne Wüste',titel:'Flug 207',bild:[.45,.33,.16]},
 {name:'Helena Ward',ort:'Helios',titel:'Eine von uns bleibt am Netz',bild:[.74,.76,.72]},
 {name:'Elias Kane',ort:'Unterstadt',titel:'Der Mann ohne Namen',bild:[.11,.45,.35]},
 {name:'Director Hollow',ort:'Obelisk',titel:'Der siebte Stuhl',bild:[.08,.08,.1]}];
const KAP=['Der Bunker',...FD_LEUTE.map(p=>p.ort+' · '+p.name),'Freies Tal'];
const FD_LICHT=['morgen','morgen','tag','gold','tag','gold','abend','nacht','gold'];
