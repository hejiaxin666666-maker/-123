# Claude Code × 日不落

31.5 秒可编辑动效预览，1280×720、60fps、1890 帧。只制作短片。

2026-10-27 第二版按用户反馈重做。每句包含准备、操作、结果三个角色剧情状态，分镜以 `../docs/video-reference/storyboard-ribuluo-v2.md` 为准。旧版分镜及图集仅为历史基线。

审阅视频：`../previews/ribuluo-v2.webm`；独立播放页：`../previews/index.html`。这是 WebM 制作预览，未导出正式 MP4。运行 `node tools/render-preview.mjs` 可重新生成。

## 打开预览

在此目录运行 `npm run dev`，打开 http://localhost:3101/Ribuluo ，点击 Play。
Studio 的 `00:31.30` 表示 31 秒加 30 帧，即 31.5 秒。
音乐较轻，预览默认保留源音量。没有新增音效。

## 文件

- `src/Scenes.tsx`：9 镜头构图及语义动作。
- `src/Art.tsx`：可编辑 SVG 角色、太阳、信封、像素心和界面。
- `src/Motion.tsx`：逐字强调与帧驱动顿挫动画。
- `src/timeline.json`：源时间、视频帧、歌词和复核标记。
- `public/audio/ribuluo-chorus.wav`：用户 MP4 音轨的 53.250–84.750 秒，31.5 秒；PCM 样本与源对应范围完全相同，未变速或增益。
- `../docs/video-reference/storyboard-ribuluo.md`：选段说明与分镜表。
- `../analysis/ribuluo/characters.csv`：字级时间与置信度。
- `../analysis/ribuluo/static-contact.jpg`：静态构图总览。
- `../analysis/ribuluo/motion-contact.jpg`：动画中间帧总览。

`npm run typecheck` 检查类型；`npm run check` 检查时间连续性和歌词完整性。
`npm run stills` 渲染静态构图，增加 `-- --motion` 渲染动画中间帧，增加 `-- --motion --edges` 检查镜头边界。
`npm run stills -- --motion --story` 渲染第二版每镜前、中、后三个状态到 `../analysis/ribuluo/v2-story/`。

## 验收限制

这是可播放的制作预览，尚未完成音乐听审。源视频界面显示蔡依林《日不落》，具体发行／混音版本未经指纹确认。机器对齐共 73 字，其中 54 字有复核标记；起句、共享 token、回声、拖音与零时长标记均需校准。低置信度时间没有伪装成人工听审结果。

自然起止、字级演唱同步及完整音乐听感仍待人工听审。技术解码、样本一致、RMS 和页面播放检查不能代替听审。未输出正式 MP4。项目未上传、发布或提交。
