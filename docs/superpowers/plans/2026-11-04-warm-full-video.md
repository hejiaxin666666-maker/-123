# 温馨全片 Implementation Plan

执行方式：当前agent逐项直接执行，不创建子agent或新聊天，不自动提交。

**Goal:** 按用户已选择的v5温馨方向交付完整59秒可编辑动画和手机兼容MP4。

**Architecture:** 新建mv-2026-11-03/full-v6，复用v5角色绘制与纸质画面语言，保留其463–694帧连续动作；其余时间使用独立歌词场景与动作，不循环样片。Canvas分层确定性逐帧绘制，Remotion Chromium渲染，FFmpeg合成并直接复制完整AAC。

**Tech Stack:** Canvas、JavaScript、Remotion renderer、Python/Pillow、FFmpeg。

- [x] 保存完整需求，建立全59秒歌词分镜和角色/道具延续关系。
- [x] 实现新场景完整动作，抽查每段预备/接触/结果和段间交接，修正遮挡与位置。
- [x] 渲染1416帧，合成完整原音频，检查最终解码、音轨包哈希、时长、关键帧与全部切点。
- [x] 更新知识记录并交付。正常速度听审、逐字听审、手机实机测试无证据不标为通过。
