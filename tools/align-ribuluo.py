"""Align supplied lyric text to real audio; retain machine confidence and provenance."""
import json
import os
import sys
import wave
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.python-deps'))
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer
import numpy as np

model = WhisperModel('base', device='cpu', compute_type='int8', cpu_threads=4,
    download_root=str(ROOT / '.model-cache'), local_files_only=True)
with wave.open(str(ROOT / 'assets/audio/ribuluo-source.wav')) as wav:
    sr = wav.getframerate()
    raw = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').reshape(-1, 2)
mono = raw.astype(np.float32).mean(axis=1) / 32768
audio = np.interp(np.arange(int(len(mono)*16000/sr))*sr/16000,
                  np.arange(len(mono)), mono).astype(np.float32)
tokenizer = Tokenizer(model.hf_tokenizer, multilingual=True, task='transcribe', language='zh')
phrases = [
    (53.8, 59.15, '我要送你日不落的想念'),
    (58.5, 63.05, '寄出代表爱的明信片'),
    (62.3, 66.8, '我要送你日不落的爱恋'),
    (66.0, 70.1, '心牵着心把世界走遍'),
    (69.8, 74.25, '你就是庆典你就是晴天'),
    (73.5, 77.8, '我的爱未眠我的爱未眠'),
    (77.2, 81.7, '不落的想念飞在你身边'),
    (81.3, 84.7, '我的爱未眠'),
]
rows = []
for i, (begin, end, text) in enumerate(phrases):
    features = model.feature_extractor(audio[int(begin*16000):int(end*16000)])
    frames = features.shape[-1] - 1
    encoder = model.encode(pad_or_trim(features))
    aligned = model.find_alignment(tokenizer, [tokenizer.encode(text)], encoder, frames)[0]
    encoded = model.hf_tokenizer.encode(text, add_special_tokens=False)
    raw_alignment = model.model.align(encoder, tokenizer.sot_sequence, [encoded.ids], frames,
                                     median_filter_width=7)[0]
    pairs = np.array(raw_alignment.alignments)
    jumps = np.pad(np.diff(pairs[:, 0]), (1, 0), constant_values=1).astype(bool)
    jump_times = pairs[jumps, 1] / model.tokens_per_second
    glyphs = []
    for ci, char in enumerate(text):
        indices = [j for j, (a, b) in enumerate(encoded.offsets) if a <= ci < b]
        if not indices:
            raise ValueError(f'No token mapping for character {ci}: {char}')
        a, b = min(indices), max(indices)+1
        start, stop = begin+float(jump_times[a]), begin+float(jump_times[b])
        confidence = float(np.mean(raw_alignment.text_token_probs[a:b]))
        shared = any(encoded.offsets[j][1]-encoded.offsets[j][0] > 1 for j in indices)
        glyphs.append({'text':char, 'sourceStart':round(start,3), 'sourceEnd':round(stop,3),
                       'probability':round(confidence,4), 'sharedToken':shared,
                       'reviewRequired':confidence < 0.5 or shared or stop <= start or ci == 0})
    row = {'scene':i+1, 'text':text, 'window':[begin,end], 'words':[
        {'text':w['word'], 'sourceStart':round(begin+float(w['start']),3),
         'sourceEnd':round(begin+float(w['end']),3), 'probability':round(float(w['probability']),4)} for w in aligned],
           'glyphs':glyphs}
    rows.append(row)
    print(f'Scene {i+1}: {len(glyphs)} characters; {sum(g["reviewRequired"] for g in glyphs)} require review',flush=True)
(ROOT / 'analysis/ribuluo/forced-alignment.json').write_text(json.dumps({
    'method':'Whisper base cross-attention alignment of user-provided LRC text in phrase windows',
    'status':'machine_estimate_not_listening_verified', 'phrases':rows},ensure_ascii=False,indent=2),encoding='utf-8')
