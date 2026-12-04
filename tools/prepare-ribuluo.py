"""Build the editable draft timeline and storyboard from measured alignment."""
import csv
import json
import shutil
import subprocess
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
alignment = json.loads((ROOT/'analysis/ribuluo/forced-alignment.json').read_text(encoding='utf-8'))
start, end, fps = 53.25, 84.75, 60
boundaries = [0,90,344,574,804,1023,1245,1465,1689,1890]
designs = [
    ('boot','准备启动','角色从终端探头，拍下开关','右侧小太阳待机，左侧终端留白','SUN_SERVICE / READY','黑场硬入，终端两次跳字'),
    ('sun','期待与明亮','角色仰头启动像素太阳，向上挥手','日不落占主要画面，想念置于蓝色短条','send() / QUEUED','金黄色方块从太阳展开，顿挫放大'),
    ('post','认真与羞涩','角色托起明信片，盖心形邮戳','明信片巨字与卡片错位叠放，寄出代表爱的保留在上行','POSTCARD / SENT','米白硬切，邮戳冲击，卡片侧向飞出'),
    ('love','收到回应','角色轻轻缩腿，收到一颗像素心','日不落的爱恋分两行，爱恋用粉色与黑色挤出','CONNECTED / 1 NEW MESSAGE','蓝白斜分屏推出，回应窗连续弹出'),
    ('travel','一起出发','同一角色带小行李沿节点奔跑，终点挥手','心牵着心与世界走遍上下呼应，地图只用简化节点','ROUTE / TOGETHER','路径逐格点亮，跟随镜头小幅平移'),
    ('party','开心与庆祝','角色双脚跳起，金黄太阳随晴天亮起','庆典与晴天按短句替换，巨型伪立体字','CELEBRATE / SUNNY','蓝黄硬切，分句顿挫缩放，像素彩纸'),
    ('awake','温柔与持续陪伴','角色靠近镜头睁眼守候，轻微粉色腮红','我的爱未眠黑底白字，爱为粉色；回声用独立小窗','STILL_HERE / ONLINE','忽然近景，叠加回应弹窗，不使用报错文案'),
    ('fly','轻快的想念','角色抛出有像素翅膀的信封，沿弧线接回','不落的想念在左上，飞在你身边逐词接入下行','MESSAGE / DELIVERED','米白硬切，蓝色色块扫过，信封转向'),
    ('end','安心收束','角色落地挥手，太阳保持点亮','我的爱未眠居中，尾音后只保留角色与太阳','SUN_SERVICE / ALWAYS_ON','大字弹入后稳定，收束不添无关歌词'),
]
scenes = []
for i, (kind, mood, action, layout, ui, transition) in enumerate(designs):
    phrase = alignment['phrases'][i-1] if i else {'text':'','glyphs':[]}
    glyphs = []
    for g in phrase['glyphs']:
        glyphs.append({**g, 'from':round((g['sourceStart']-start)*fps),
            'to':round((g['sourceEnd']-start)*fps),
            'status':'needs_review' if g['reviewRequired'] else 'machine_estimate'})
    scenes.append({'id':i,'kind':kind,'from':boundaries[i],
        'duration':boundaries[i+1]-boundaries[i], 'sourceFrom':start+boundaries[i]/fps,
        'sourceTo':start+boundaries[i+1]/fps, 'text':phrase['text'],'glyphs':glyphs,
        'emotion':mood, 'action':action, 'layout':layout, 'ui':ui, 'transition':transition,
        'timingStatus':'draft_audio_and_lrc_not_listening_verified'})
measurements = json.loads((ROOT/'analysis/ribuluo/audio-measurements.json').read_text())
data = {'sourceStart':start,'sourceEnd':end,'fps':fps,'durationFrames':1890,
    'tempoEstimateBpm':measurements['tempo_candidates'][0]['bpm'],
    'listeningReview':'not_performed',
    'transients':[round((t-start)*fps) for t in measurements['transient_candidates_source_seconds'] if start <= t < end],
    'scenes':scenes}
(ROOT/'video/src/timeline.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
public = ROOT/'video/public/audio'
public.mkdir(parents=True, exist_ok=True)
clip = public/'ribuluo-chorus.wav'
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-ss',str(start),'-i',
    str(ROOT/'assets/audio/ribuluo-source.wav'),'-t',str(end-start),'-c:a','pcm_s16le',str(clip)],check=True)
shutil.copyfile('D:/CloudMusic/VipSongsDownload/蔡依林 - 日不落.lrc',ROOT/'assets/audio/ribuluo-provided.lrc')
fields=['id','text','sourceFrom','sourceTo','from','duration','emotion','action','layout','ui','transition','timingStatus']
with (ROOT/'analysis/ribuluo/storyboard.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');writer.writeheader();writer.writerows(scenes)
with (ROOT/'analysis/ribuluo/characters.csv').open('w',encoding='utf-8-sig',newline='') as f:
    fields=['scene','text','sourceStart','sourceEnd','videoStart','videoEnd','from','to','probability','sharedToken','status']
    writer=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');writer.writeheader()
    for scene in scenes:
        for g in scene['glyphs']:
            writer.writerow({**g,'scene':scene['id'],'videoStart':round(g['sourceStart']-start,3),'videoEnd':round(g['sourceEnd']-start,3)})
doc = ['# 《日不落》选段与分镜（制作预览草案）','',
    '2026-10-26。只制作短片，不制作全曲。以下时间已连接实际音轨；镜头切点与字级对齐为机器辅助草案，未经完整听审，不能作为最终同步验收结果。','',
    '## 选段','',
    '- 实际音源：用户指定 MP4 提取的 WAV，44.1kHz、双声道；源视频界面显示蔡依林《日不落》。具体唱片／混音版本未做音频指纹确认。',
    '- 预览范围：源 00:53.250–01:24.750，视频 00:00.000–00:31.500，1890 帧、60fps、1280×720。包含一遍副歌，开头留启动、尾部留余量。速度与音调不变，无附加音效。',
    '- 新 WAV 谱通量周期主候选 127.66 BPM（10ms 分辨率），约为 128 BPM；不是人工确认的 BPM 或重拍表。小幅节奏动作参考实测瞬态，主转场依据乐句。',
    '- LRC 原候选 00:54.340–01:24.280 为 29.94 秒，短于 33 秒 3.06 秒；不能直接套用新文件。当前 31.50 秒比 33 秒短 1.50 秒，符合用户后续“三十多秒”要求。',
    '- 若从 00:53.250 强行截满 33 秒，将延伸至 01:26.250，可能进入下一句；不采用此方案。实际尾音和自然收尾仍需听审确认。','',
    '## 时间证据与限制','',
    'LRC 是用户提供的歌词文本；新视频字幕抽帧可佐证歌名、歌手、部分句序，但不是逐字演唱证据。Whisper base 自由识别出现误字及漏字，已保留原始失败草稿 `asr-draft.json`，不据此改写歌词。当前使用已知歌词对真实音频做 cross-attention 强制对齐，详见 `forced-alignment.json`。',
    '逐字表 `characters.csv` 保留源秒、视频秒、帧、模型置信度与 sharedToken 标记。共享 token 的多字可能同时出现，低置信度、窗口首字和零时长字均标为 needs_review；没有平均分配时长冒充测量。括号内回声暂作为独立窗口，不声称已准确对齐。','',
    '## 分镜表','',
    '| 镜头 | 歌词范围 | 源时间（秒） | 视频时间／帧（半开区间） | 情绪与动作 | 排版 | 界面 | 转场 |',
    '|---|---|---|---|---|---|---|---|']
for s in scenes:
    doc.append(f"| {s['id']:02d} | {s['text'] or '无歌词，辅助界面开场'} | {s['sourceFrom']:.3f}–{s['sourceTo']:.3f} | {s['from']/60:.3f}–{(s['from']+s['duration'])/60:.3f} / {s['from']}–{s['from']+s['duration']} | {s['emotion']}；{s['action']} | {s['layout']} | {s['ui']} | {s['transition']} |")
doc += ['', '每句歌词均来自用户 LRC。界面英文为创作文案，使用等宽小字，与巨型中文歌词区分。主角统一橙色方块、黑眼睛、四条短腿；参考抽帧原型见 `analysis/reference-00-33/hero-02.jpg`，不复刻原作者水印。','',
    '## 验收状态','',
    '已完成：新音源技术解码、瞬态／节奏候选测量、逐句文字整理、机器逐字对齐与来源标记、此分镜草案。',
    '待制作／验证：关键静态构图、角色及文字动效、场景转场、实际预览播放、全文字安全边距、低置信度字级校准与完整听审。未经听审不标为音频通过。']
(ROOT/'docs/video-reference/storyboard-ribuluo.md').write_text('\n'.join(doc)+'\n',encoding='utf-8')
print(f'Prepared {len(scenes)} scenes, {sum(len(s["glyphs"]) for s in scenes)} lyric characters, 31.5s clip and storyboard.')
