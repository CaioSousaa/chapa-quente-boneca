import sys,os
sys.path.insert(0,os.path.expanduser("~/Library/Application Support/noir2d/whisper"))
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
import subprocess,numpy as np
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"]),np.float32)
    s,_=m.transcribe(a,language="pt",beam_size=2); print(f,'\n',' '.join(x.text.strip() for x in s),'\n')
