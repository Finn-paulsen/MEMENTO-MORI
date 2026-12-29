from pathlib import Path
import base64, json, subprocess
downloads=Path.home()/'Downloads'
a,=downloads.glob('*MECHANIZED TRINITY by Nick Tzios.mp3')
b,=downloads.glob('You Shall Never Have To Forgive Me Again*.mp3')
clips={}
for name,src,start,length,fade in [('halle',b,0,74,5),('korb',b,74,24,4),('kampf',a,60,55,1),('sturm',a,154,26,1),('sieg',a,180,22,4)]:
    data=subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(start),'-i',str(src),'-t',str(length),'-map','0:a:0','-af',f'afade=t=in:d=0.08,afade=t=out:st={length-fade}:d={fade}', '-ar','44100','-b:a','192k','-f','mp3','-'])
    clips[name]=base64.b64encode(data).decode()
Path('inhalt/js/partitur.js').write_text('window.PARTITUR='+json.dumps(clips)+';')
