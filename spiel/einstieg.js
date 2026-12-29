'use strict';
riInit();autoInit();hautShader();waffenInit();requestAnimationFrame(frame);boot().catch(e=>{$('#story').textContent='Fehler: '+e.message;console.error(e)});
