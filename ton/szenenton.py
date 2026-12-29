"""CC0 1.0 laut https://nullrights.com/track/ plus jeweiliger Katalognummer."""
import subprocess,base64,json,tempfile
from pathlib import Path
clips={}
with tempfile.TemporaryDirectory() as tmp:
 for name,key,start,length in [
    ('grab','a982hsal4v',8,32), # Ruskerdax - Soul Release
    ('vesper','85tm9hbcd9',32,50), # Ruskerdax - Ghosts in the Machine
    ('kreise','kacajs81qa',42,46), # nene - Fall of Nightmares
    ('preis','a982hsal4v',121,26)]:
    src=Path(tempfile.gettempdir())/(key+'.mp3')
    if not src.exists():
        src=Path(tmp)/key
        subprocess.run(['curl.exe','-fsSL','https://nullrights.com/download/'+key,'-o',str(src)],check=True)
    data=subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(start),'-t',str(length),'-i',str(src),'-af',f'loudnorm=I=-17:TP=-2:LRA=10,afade=t=in:d=1.5,afade=t=out:st={length-4}:d=4','-ar','44100','-b:a','160k','-f','mp3','-'])
    clips[name]=base64.b64encode(data).decode()
Path('inhalt/js/szenenton.js').write_text('Object.assign(window.PARTITUR,'+json.dumps(clips)+');')
