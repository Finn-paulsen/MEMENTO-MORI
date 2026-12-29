import {packager} from '@electron/packager';
await packager({dir:'.',name:'Memento Mori',out:'out',icon:'icon.ico',overwrite:true,ignore:/^\/(?!game(?:\/|$)|main\.cjs$|package\.json$|icon\.ico$).+/,prune:false});
