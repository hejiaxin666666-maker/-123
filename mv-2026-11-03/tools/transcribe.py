from pathlib import Path
import sys, json, wave
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT.parent/'.python-deps'))
from faster_whisper import WhisperModel
with wave.open(str(ROOT/'assets/analysis.wav')) as f:
    audio=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(np.float32)/32768
model=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=4,
    download_root=str(ROOT.parent/'.model-cache'),local_files_only=True)
result=[]
for start,end in [(0,14),(13,28),(27,43),(42,55.8)]:
    segments,info=model.transcribe(audio[int(start*16000):int(end*16000)],language='zh',beam_size=5,
        word_timestamps=True,vad_filter=False,condition_on_previous_text=False,no_speech_threshold=None)
    for s in segments:
        row={'start':start+s.start,'end':start+s.end,'text':s.text,'words':[
            {'text':w.word,'start':start+w.start,'end':start+w.end,'p':w.probability} for w in s.words or []]}
        result.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
(ROOT/'reference/asr-draft.json').write_text(json.dumps({'status':'machine_not_listening_verified','segments':result},ensure_ascii=False,indent=2),encoding='utf-8')
