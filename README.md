# 下一场 · 30 天导演集训

[打开在线课堂](https://xuliang2024.github.io/director-30-days/) · [第一天](https://xuliang2024.github.io/director-30-days/#d1-1) · [学习进度](https://xuliang2024.github.io/director-30-days/#progress)

从日常小事开始，用不同拍法观察观众的第一反应。每天 8 节，可选择 6、7 或 8 小时，包含排练、拍摄和复剪。点封面可查看当日任务和过关观察。

- 第 1–9 天练习景别、视线、空间和动作衔接。
- 第 10–15 天用小场景排练人物行动和情绪。
- 第 16–23 天练习叙事、调度、用光和声音。
- 第 24–30 天制作自己的短片，并通过试映修改。

在看片练习中，先读任务卡，再点播放。观看时画面上方会保留问题。第一天想叫住她时点「想提醒她了」，也可以等到片尾再选。后续看片选择题会在片尾停回题目帧，便于确认判断。

## 进度与隐私

进度、手记、分镜和收藏均保存在当前浏览器，沿用原版存档。换设备前用「备份与恢复」导出 JSON，再到新设备导入。收藏和自拍原视频需自行保留。请勿将作业、备份、个人素材提交到仓库。

## 开发和发布

使用 Node.js 22 或更高版本及 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

打开 [开发预览](http://127.0.0.1:4173/dev.html)。修改页面模板或构建脚本后需要重启预览。

- `src/main.jsx` 管理 React 页面、导航和学习状态订阅。大纲、课堂、进度、手记和弹窗组件位于 `src/ui/`。
- `src/training/` 保存课程数据、场景绘制、动作音效和练习逻辑。React 通过独立的容器挂载 Canvas，防止计时或保存操作打断练习。第 1 天用 `day1.html` 加载独立游戏，开场两遍看片在 `opening.html`，共用的任务卡在 `watch-card.js` 和 `watch-card.css`。
- `src/studio.css` 和 `src/training/exercises.css` 分别定义界面和练习样式。封面仅作课程插画。视频按需加载。建议在支持本地存储和视频编码的现代浏览器上使用。

运行 `npm run build` 生成根目录的 `index.html`、带内容指纹的 `assets/` 文件及第三方声明。可用 `python3 -m http.server 8080` 预览构建结果。GitHub Pages 从 `main` 分支根目录发布，请将构建产物与源文件一起提交，保留 `.nojekyll` 和媒体目录结构。

## 第三方组件

React、React DOM、Scheduler 和 Lucide 的许可见 [第三方声明](THIRD_PARTY_NOTICES.txt)。网页导出使用 [Mediabunny](https://github.com/Vanilagy/mediabunny) 的打包代码，版权声明保留在 encoder.js 中。可查阅[上游源代码](https://github.com/Vanilagy/mediabunny/tree/main/src)及 [Mozilla Public License 2.0](LICENSE.mediabunny)。
