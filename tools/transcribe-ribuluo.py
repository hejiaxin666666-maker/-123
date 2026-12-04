"""Local draft word timestamps. These are machine estimates, not listening approval."""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.python-deps'))
os.environ['HTTPS_PROXY'] = 'http://127.0.0.1:7890'
os.environ['HTTP_PROXY'] = 'http://127.0.0.1:7890'
os.environ['HF_HUB_DISABLE_XET'] = '1'
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'
from faster_whisper import WhisperModel
import av
import numpy as np

container = av.open(str(ROOT / 'assets/audio/ribuluo-source.wav'))
resampler = av.AudioResampler(format='s16', layout='mono', rate=16000)
parts = []
for frame in container.decode(audio=0):
    for result in resampler.resample(frame):
        parts.append(result.to_ndarray().reshape(-1))
audio = np.concatenate(parts).astype(np.float32) / 32768
model = WhisperModel('base', device='cpu', compute_type='int8', cpu_threads=4,
                     download_root=str(ROOT / '.model-cache'))
data = []
for begin, end in [(53.5,59.1), (58.3,63), (62.1,66.7), (65.8,70.1),
                   (69.5,74.2), (73.3,77.9), (77.0,81.7), (81.2,84.4)]:
    segments, info = model.transcribe(audio[int(begin*16000):int(end*16000)],
        language='zh', beam_size=5, word_timestamps=True, vad_filter=False,
        condition_on_previous_text=False, no_speech_threshold=None)
    for seg in segments:
        row = {'start': round(seg.start+begin,3), 'end': round(seg.end+begin,3), 'text': seg.text,
               'words': [{'text': w.word, 'start': round(w.start+begin,3), 'end': round(w.end+begin,3),
                          'probability': w.probability} for w in (seg.words or [])]}
        data.append(row)
        print(json.dumps(row, ensure_ascii=False), flush=True)
(ROOT / 'analysis/ribuluo/asr-draft.json').write_text(json.dumps({
    'model': 'Systran/faster-whisper-base', 'method':'overlapping phrase windows; original source seconds',
    'status':'machine_estimate_not_listening_verified', 'segments':data},
    ensure_ascii=False, indent=2), encoding='utf-8')
