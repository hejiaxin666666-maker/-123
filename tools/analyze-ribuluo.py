"""Measure the supplied WAV and sample video captions; never infer lyric accuracy."""
import json
import subprocess
import wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'analysis/ribuluo'
OUT.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SOURCE = 'D:/xwechat_files/wxid_gjhyyeb5ywtg12_273d/msg/video/2026-10/dc340756cfce20bbc7dab9ca918a1a3f.mp4'
with wave.open(str(ROOT / 'assets/audio/ribuluo-source.wav')) as wav:
    sr = wav.getframerate()
    raw = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').reshape(-1, 2)
x = raw.astype(np.float32).mean(axis=1) / 32768
hop, window = 441, 2048
starts = np.arange(0, len(x) - window, hop)
previous = None
flux, rms = [], []
for start in starts:
    part = x[start:start + window]
    spectrum = np.abs(np.fft.rfft(part * np.hanning(window)))
    flux.append(0 if previous is None else float(np.maximum(spectrum - previous, 0).sum()))
    rms.append(float(np.sqrt(np.mean(part ** 2))))
    previous = spectrum
times = starts / sr
flux = np.array(flux)
region = (times >= 45) & (times < 88)
onset = flux[region]
onset = np.maximum(onset - np.median(onset), 0)
acf = np.correlate(onset, onset, mode='full')[len(onset) - 1:]
lags = np.arange(30, 81)
rank = sorted(lags, key=lambda lag: acf[lag], reverse=True)[:8]
peaks = [i for i in range(2, len(flux) - 2) if flux[i] == max(flux[i-2:i+3]) and flux[i] > np.percentile(flux[region], 70) and 45 <= times[i] < 88]
measurements = {
    'method': 'spectral-flux autocorrelation; estimated periodicity, not confirmed downbeats',
    'analysis_source_range': [45, 88], 'hop_seconds': hop / sr,
    'tempo_candidates': [{'bpm': 60 / (lag * hop / sr), 'lag_frames': int(lag), 'score': float(acf[lag] / acf[rank[0]])} for lag in rank],
    'transient_candidates_source_seconds': [round(float(times[i]), 3) for i in peaks],
    'listening_review': 'not_performed',
}
(OUT / 'audio-measurements.json').write_text(json.dumps(measurements, indent=2), encoding='utf-8')
canvas = Image.new('RGB', (1500, 760), '#f4f0e8')
draw = ImageDraw.Draw(canvas)
for i, t in enumerate([20, 24.78, 38.92, 54.34, 58.66, 62.54, 66.16, 70.02, 73.64, 77.48, 81.32, 84.28]):
    path = OUT / f'source-{t:.2f}.jpg'
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', str(t), '-i', SOURCE, '-frames:v', '1', '-vf', 'scale=160:356', str(path)], check=True)
    frame = Image.open(path)
    left, top = (i % 6) * 250, (i // 6) * 380
    canvas.paste(frame, (left + 45, top + 20))
    draw.text((left + 45, top + 4), f'SOURCE {t:.3f}s', fill='#121212')
canvas.save(OUT / 'source-caption-contact.jpg')
plot = Image.new('RGB', (1500, 400), '#111111')
d = ImageDraw.Draw(plot)
for i in np.where(region)[0]:
    px = int((times[i] - 45) / 43 * 1499)
    height = min(180, int(flux[i] / np.percentile(flux[region], 98) * 180))
    d.line((px, 210, px, 210 - height), fill='#ed8e54')
    d.line((px, 380, px, 380 - int(rms[i] * 200)), fill='#f4d544')
for t in [54.34, 58.66, 62.54, 66.16, 70.02, 73.64, 77.48, 81.32, 83.5, 84.28]:
    px = int((t-45)/43*1499)
    d.line((px, 0, px, 400), fill='#315fff')
    d.text((px+3, 220), str(t), fill='white')
plot.save(OUT / 'onsets-and-lrc.png')
print(json.dumps(measurements, indent=2))
