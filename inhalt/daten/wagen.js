'use strict';
const WTYP={
  kleinwagen:{name:'Kleinwagen',masse:400,vmax:118,kraft:1000,antrieb:[.5,0],lenk:.62,winkel:.15,grip:[1,1.03],roll:1,luft:.9,ton:1.5,kam:.78},
  kombi:{name:'Kombi',masse:520,vmax:126,kraft:1050,antrieb:[.5,0],lenk:.6,winkel:.15,grip:[1,1.04],roll:1,luft:.85,ton:1.3,kam:.82},
  limousine:{name:'Thorns Limousine',masse:760,vmax:150,kraft:1650,antrieb:[0,.5],lenk:.58,winkel:.14,grip:[1.06,1.05],roll:.9,luft:.6,ton:.92,kam:.86,panzer:1.8},
  einsatz:{name:'Einsatzwagen',masse:720,vmax:140,kraft:1500,antrieb:[.25,.25],lenk:.6,winkel:.15,grip:[1.08,1.1],roll:1.05,luft:.8,ton:1.02,kam:.92,panzer:1.35},
  lieferwagen:{name:'Lieferwagen',masse:700,vmax:102,kraft:880,antrieb:[0,.5],lenk:.6,winkel:.16,grip:[.97,1],roll:1.25,luft:1.5,ton:1.1,kam:.98}};
const PARK=[['kleinwagen',777,816,1.5708,3],['kombi',836,742,0,0],['lieferwagen',855,840,1.5708,4],['kleinwagen',815,825,0,1],['limousine',818,816,-1.5708,[.006,.006,.008]],['kombi',853,754,0,2]];
