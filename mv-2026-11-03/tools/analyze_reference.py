from pathlib import Path
import re, csv, json, hashlib, math
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[1]
ref = ROOT / 'reference'
files = sorted((ref / 'frames').glob('frame_*.jpg'))
raw_log = (ref / 'decode.log').read_bytes()
log = raw_log.decode('utf-16' if raw_log.startswith(b'\xff\xfe') else 'utf-8', errors='replace')
pts = dict((int(n), float(t)) for n,t in re.findall(r'n:\s*(\d+)\s+pts:.*?pts_time:([\d.]+)', log))
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 16)
rows, prev = [], None
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB')
    tiny = im.resize((160,90))
    delta = sum(ImageStat.Stat(ImageChops.difference(prev,tiny)).mean)/3 if prev else 0
    rows.append({'frame':i,'pts':pts.get(i),'file':str(f.relative_to(ROOT)).replace('\\','/'),
                 'width':im.width,'height':im.height,'mean_abs_change':round(delta,4),
                 'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
    prev = tiny
with (ref/'frame-index.csv').open('w', newline='', encoding='utf-8-sig') as out:
    w=csv.DictWriter(out,fieldnames=rows[0].keys()); w.writeheader();w.writerows(rows)
for first in range(0,len(files),48):
    sheet=Image.new('RGB',(1920,6*159),(242,236,224));d=ImageDraw.Draw(sheet)
    for j,f in enumerate(files[first:first+48]):
        x=(j%8)*240;y=(j//8)*159
        im=Image.open(f);im.thumbnail((240,135));sheet.paste(im,(x,y))
        d.text((x+4,y+137),f'{first+j:04d}  {pts.get(first+j,0):06.3f}s',font=font,fill=(28,32,41))
    sheet.save(ref/'sheets'/f'page_{first//48+1:02d}.jpg', quality=91)
cap=Image.new('RGB',(1280,36*61),(239,234,224));d=ImageDraw.Draw(cap)
for i in range(36):
    f=files[i*24]
    im=Image.open(f); crop=im.crop((0,615,1280,676))
    cap.paste(crop,(0,i*61));d.text((8,i*61+8),str(i)+'s',font=font,fill='yellow')
cap.save(ref/'captions-00-35.jpg', quality=96)
report={'actual_frames':len(files),'pts_count':len(pts),'first_pts':rows[0]['pts'],'last_pts':rows[-1]['pts'],
        'numbering_contiguous':all(f.stem==f'frame_{i:06d}' for i,f in enumerate(files)),
        'dimensions':sorted(set((r['width'],r['height']) for r in rows)),
        'pts_gaps':[[i,rows[i]['pts']-rows[i-1]['pts']] for i in range(1,len(rows)) if rows[i]['pts'] is None or rows[i-1]['pts'] is None or abs(rows[i]['pts']-rows[i-1]['pts']-1/24)>.00001],
        'semantic_review':'pending: full contact pages not yet inspected'}
(ref/'decode-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
