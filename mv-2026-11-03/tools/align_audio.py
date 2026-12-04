"""Known-caption forced alignment; deliberately preserve uncertainty."""
import sys, json, csv, wave
from pathlib import Path
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'.python-deps'))
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer
with wave.open(str(R/'assets/analysis.wav')) as f:
    sr=f.getframerate(); audio=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(np.float32)/32768
model=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=4,download_root=str(R.parent/'.model-cache'),local_files_only=True)
tok=Tokenizer(model.hf_tokenizer,multilingual=True,task='transcribe',language='zh')
plan=json.loads((R/'src/timeline.json').read_text(encoding='utf-8'))
result=[]
for s in plan['scenes']:
    a=max(0,plan['sourceIn']+s['start']/24-.5); b=min(55.8,plan['sourceIn']+s['end']/24+.35)
    feature=model.feature_extractor(audio[int(a*sr):int(b*sr)]); n=feature.shape[-1]-1
    encoded=model.encode(pad_or_trim(feature)); tokens=model.hf_tokenizer.encode(s['lyric'],add_special_tokens=False)
    aligned=model.model.align(encoded,tok.sot_sequence,[tokens.ids],n,median_filter_width=7)[0]
    pairs=np.array(aligned.alignments); jumps=np.pad(np.diff(pairs[:,0]),(1,0),constant_values=1).astype(bool)
    times=pairs[jumps,1]/model.tokens_per_second
    for ci,ch in enumerate(s['lyric']):
        ids=[j for j,(x,y) in enumerate(tokens.offsets) if x<=ci<y]; x,y=min(ids),max(ids)+1
        begin,end=a+float(times[x]),a+float(times[y]); prob=float(np.mean(aligned.text_token_probs[x:y]))
        result.append(dict(scene=s['id'],char=ch,source_start=round(begin,3),source_end=round(end,3),video_start=round(begin-plan['sourceIn'],3),video_end=round(end-plan['sourceIn'],3),frame_start=round((begin-plan['sourceIn'])*24),frame_end=round((end-plan['sourceIn'])*24),probability=round(prob,4),status='machine_only_requires_listening',zero_or_shared_token=end<=begin or any(tokens.offsets[j][1]-tokens.offsets[j][0]>1 for j in ids)))
    print('Aligned scene',s['id'],flush=True)
with (R/'assets/characters.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(result[0])); w.writeheader(); w.writerows(result)
(R/'src/characters.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
# Spectral-flux peaks are candidate transient positions, not confirmed downbeats.
hop=256; size=1024
frames=np.lib.stride_tricks.sliding_window_view(audio,size)[::hop]
mag=np.abs(np.fft.rfft(frames*np.hanning(size),axis=1))
flux=np.maximum(0,np.diff(mag,axis=0)).mean(axis=1)
peaks=[i for i in range(2,len(flux)-2) if flux[i]>np.percentile(flux,80) and flux[i]==max(flux[i-2:i+3])]
kept=[]
for i in peaks:
    t=(i*hop+size/2)/sr
    if plan['sourceIn']<=t<plan['sourceOut'] and (not kept or t-kept[-1]['source']>.18): kept.append(dict(source=round(t,3),video=round(t-plan['sourceIn'],3),strength=round(float(flux[i]),5)))
(R/'assets/music-analysis.json').write_text(json.dumps(dict(method='1024-sample Hann spectral-flux / 256 hop; candidates only, not human-verified downbeats',bpm=None,reason='no unambiguous tempo claimed; phrase and transient timing prioritized',transients=kept),indent=2),encoding='utf-8')
print('Saved machine character alignment and transient candidates.')
