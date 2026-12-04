# 散场以后 · 可编辑图片工程

当前只交付图片，不含新视频。用户确认画面后，才允许合成。

- 实际源视频：`D:/xwechat_files/wxid_gjhyyeb5ywtg12_273d/msg/video/2026-11/067149a8759362bba92200a04beed31a.mp4`。
- 完整参考分析：`reference/analysis.md`、`frame-analysis.csv`及30页全帧图集。
- 新片暂按源21.750–55.750秒，34.000秒、24fps、816张1280×720 PNG。源入点多留0.5秒，仅为降低截首字风险，尚未真实听审。
- 歌名线索《把回忆拼好给你》：[歌词检索线索](https://www.ganjingworld.com/video/1gir5c1smau2fDBiMCrO1iKzK1111c)。视频字幕匹配，不能据此确认原轨演唱/混音版本。歌词按用户视频转录，不以网络页面代替源字幕。
- `assets/source-audio.m4a`为整轨AAC复制；`selected-workprint.wav`为未变速、未加音效的34秒工作选段。未通过听审，不声称原轨无其他效果或已取得干净母带。
- `storyboard.md`、`src/timeline.json`为镜头语义、动作和源/视频时间权威入口；`assets/characters.csv`为机器字级估计，低置信度/同token/零时长均保留标记。
- `src/art.js`可编辑全部角色、手臂、表情、道具、环境和分层纸纹；`src/render.html`为纯时间Canvas绘制入口。没有调用生成式视频模型，没有图片拼视频，不使用外部仓库人物代码。
- `frames/`全部实际PNG；`manifest.csv`逐帧时间、路径、SHA256；`review/`图片审阅、分镜总览、动作三阶段、每个切点前后连续6帧、面部与短腿局部及验证记录。

也可直接用浏览器打开 `review/index.html` 离线逐帧看图。应用内自动打开目前报错，按钮交互尚未经浏览器实测；图片文件与脚本语法已核验。最终图片复核记录见 `review/visual-review.md`。

本地图片审阅：<http://127.0.0.1:3113/review/>。需服务常驻；如电脑重启，在项目根目录运行：

```powershell
D:/PYTHON/python.exe -m http.server 3113 --bind 127.0.0.1 --directory 'C:/Users/19413/Documents/ChatGPT/一屋饭香/mv-2026-11-03'
```

重渲染PNG（使用已存在video/node_modules的Remotion浏览器渲染依赖和本机Chrome；不安装新包）：

```powershell
D:/PYTHON/node.exe mv-2026-11-03/tools/render.mjs
D:/PYTHON/python.exe mv-2026-11-03/tools/review_images.py
```

参考帧观察按动作区间复用注释，每一帧都有索引，不冒充每帧单独原尺寸手写记录。新图像的技术完整性不等于创意通过、歌词演唱同步或听审通过。图片审阅后仍须听审确认入出点、歌词、拖音和逐字时间，再做手机兼容MP4导出；本轮没有任何新视频编码命令。


图片修订v2：用户反馈白块、背景少、效果与卡点弱。移除角色fade绘制；增加工作墙/放映厅/走廊三类环境、顶梁吊灯/胶片架/书架/前景座椅、接触放射线/花朵光圈/胶片片头转场/轻推。新效果目前跟随动作阶段，音乐重拍卡点仍未听审，不作为通过。旧源代码与总览保留src/art-v1.js、review/overview-v1.jpg；当前frames由完整修订序列替换，不混用两版。
