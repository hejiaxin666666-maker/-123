"""Validate actual final PNGs and produce review-only still-image artifacts."""
from pathlib import Path
import csv, json, hashlib, wave
from PIL import Image, ImageDraw, ImageFont, ImageStat
import numpy as np
R=Path(__file__).resolve().parents[1]
p=json.loads((R/'src/timeline.json').read_text(encoding='utf-8'))
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16)
big=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',25)
files=sorted((R/'frames').glob('frame_*.png'))
assert [f.name for f in files]==[f'frame_{i:06}.png' for i in range(p['frames'])]
with (R/'manifest.csv').open(encoding='utf-8-sig') as f: manifest=list(csv.DictReader(f))
assert len(manifest)==p['frames']
small=[];errors=[];sha=[]
for i,f in enumerate(files):
    raw=f.read_bytes();digest=hashlib.sha256(raw).hexdigest();sha.append(digest)
    if digest!=manifest[i]['sha256']:errors.append(f'hash:{i}')
    with Image.open(f) as im:
        im.load()
        if im.size!=(1280,720):errors.append(f'size:{i}')
        thumb=im.convert('RGB');thumb.thumbnail((240,135));small.append(thumb.copy())
        if ImageStat.Stat(thumb).stddev[0]<2:errors.append(f'blank:{i}')
    if i%200==0:print('Verified',i,flush=True)
assert not errors,errors

# Every output frame is present on these pages, not just selected keyframes.
(R/'review/all-frames').mkdir(exist_ok=True)
for a in range(0,len(small),48):
    out=Image.new('RGB',(1920,954),'#eee5d0');d=ImageDraw.Draw(out)
    for j,im in enumerate(small[a:a+48]):
        x,y=(j%8)*240,(j//8)*159;out.paste(im,(x,y));d.text((x+4,y+136),f'f{a+j:04}  {(a+j)/24:.3f}s',font=font,fill='#302f39')
    out.save(R/f'review/all-frames/page_{a//48+1:02}.jpg',quality=94)

# Contact sheet: 3 narrative poses per scene, 2 readable pages.
for page in range(2):
    out=Image.new('RGB',(1280,1330),'#eee5d0');d=ImageDraw.Draw(out)
    for row,s in enumerate(p['scenes'][page*5:page*5+5]):
        for col,u in enumerate([.18,.52,.88]):
            n=min(s['end']-1,round(s['start']+(s['end']-s['start'])*u));im=Image.open(files[n]).convert('RGB');im.thumbnail((426,240));out.paste(im,(col*426,row*266));d.text((col*426+8,row*266+240),f"{s['id']} {s['name']} · f{n} · {n/24:.2f}s",font=font,fill='#302f39')
    out.save(R/f'review/storyboard-{page+1}.jpg',quality=95)

# Hero overview of all ten story beats, not a substitute for the full sequence.
out=Image.new('RGB',(1600,1370),'#eee5d0');d=ImageDraw.Draw(out)
d.text((24,17),'散场以后  /  十个镜头的图片工作版',font=big,fill='#302f39')
for j,s in enumerate(p['scenes']):
    n=round(s['start']+(s['end']-s['start'])*.6)
    im=Image.open(files[n]).convert('RGB').resize((512,288))
    x=(j%3)*530+12;y=(j//3)*326+62
    out.paste(im,(x,y));d.text((x,y+290),f"{s['id']:02} {s['name']}  ·  {s['lyric']}",font=font,fill='#302f39')
out.save(R/'review/overview.jpg',quality=95)

# Continuous frames at EVERY cut, six on either side, no time subsampling.
(R/'review/cuts').mkdir(exist_ok=True)
for s in p['scenes'][1:]:
    cut=s['start'];numbers=range(cut-6,cut+6);out=Image.new('RGB',(1440,318),'#eee5d0');d=ImageDraw.Draw(out)
    for j,n in enumerate(numbers):
        x,y=j%6*240,j//6*159;out.paste(small[n],(x,y));d.text((x+4,y+136),f'f{n} · {(n/24):.3f}s',font=font,fill='#302f39')
    out.save(R/f"review/cuts/cut_{s['id']:02}.jpg",quality=95)

# Face and short-leg inspection from actual output, no resynthesised mascot.
out=Image.new('RGB',(1500,540),'#eee5d0');d=ImageDraw.Draw(out)
for j,n in enumerate([55,110,200,470,620,765]):
    s=next(s for s in p['scenes'] if s['start']<=n<s['end'])
    center={1:(450,455),2:(492,390),4:(470,410),7:(640,470),9:(460,410),10:(619,460)}[s['id']]
    x,y=center;im=Image.open(files[n]).crop((x-150,y-150,x+150,y+150)).resize((240,240));out.paste(im,(j*250,30));d.text((j*250+7,6),f'f{n} · {s["name"]}',font=font,fill='#302f39')
    im2=Image.open(files[n]).crop((x-150,y-20,x+150,y+250)).resize((240,216));out.paste(im2,(j*250,295))
out.save(R/'review/face-and-legs.jpg',quality=96)

with wave.open(str(R/'assets/selected-workprint.wav')) as f:
    audio=dict(channels=f.getnchannels(),sample_rate=f.getframerate(),samples=f.getnframes(),duration=f.getnframes()/f.getframerate())
audio.update(listening_passed=False,source='user supplied MP4 AAC',speed_changed=False,effects_added=False,cut_naturalness='unverified')
report=dict(frames=len(files),dimensions=[1280,720],numbering_contiguous=True,hashes_match=True,all_png_decode=True,blank_frames=errors,unique_hashes=len(set(sha)),bytes=sum(f.stat().st_size for f in files),fps=p['fps'],duration=p['duration'],source=[p['sourceIn'],p['sourceOut']],all_frame_contact_pages=(len(files)+47)//48,contact_pages_visual_review='pending',audio=audio,encoded_video_files=[str(f.relative_to(R)) for ext in ['*.mp4','*.webm','*.mov'] for f in R.rglob(ext)],user_image_approval=False)
(R/'review/validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=True),flush=True)
