# Instant Film Studio 实体打印版

这里是 `offline-test/index.html` 的维护入口。根目录的正式版由原来的发布流程维护。两个版本保留各自的服务工作线程、缓存和本机存储范围。

## 修改与构建

编辑 `shell.html` 和同目录的 JavaScript 源码，在仓库根目录执行以下命令。

```sh
node scripts/build-print.cjs
node scripts/build-print.cjs --check
```

构建脚本按显式顺序把 26 份脚本插入同一个闭包，检查语法并生成可直接打开的 HTML。运行时无需联网加载脚本。各文件仍共享状态和部分事件处理函数，调整加载顺序时要检查初始化及回调依赖。增加脚本时同步更新构建列表。源码和生成文件一起提交。

- 照片、选择和批量操作集中在 `import.js`、`photo-slots.js`、`selection.js`、`history-batch.js`。
- 毫米排版、成品渲染、预览和导出分别在 `layout.js`、`renderer.js`、`preview.js`、`export.js`。预览缩放不能改变成品尺寸或构图。
- 手机界面主要在 `mobile.js`、`editor.js`、`frames.js`。框内文字和印戳使用 `appearance.js` 和 `stamps.js`。
- 完整项目和本机草稿由 `projects.js` 和 `offline.js` 管理。保留 `legacy-project.js` 和 `presets.js` 中的旧字段校验，避免旧项目再次保存时丢失内容。
- 更新离线修订号时同步修改 `shell.html` 的发行标记、`navigation.js` 的显示文字和 `offline-test/sw.js` 的缓存版本，再重新构建。

## 自动验证

本轮使用 Node.js 24、LinkeDOM worker 和 CPU Canvas。以下 npm 包只供测试使用。Python 栅格对照使用 PyMuPDF 1.26.6、Pillow 13.0.0 和 NumPy 2.3.5。

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100 linkedom@0.18.15
node --test --test-reporter=spec tests/*regression.cjs

python -m pip install PyMuPDF==1.26.6 Pillow==13.0.0 numpy==2.3.5
node tests/export-a4.cjs dist/qa/print
python tests/verify-a4.py dist/qa/print
```

如需复核本轮与原主线的差异，在包含该版本历史的仓库执行以下命令。比较双方须使用相同系统字体和渲染环境。

```sh
git show c870cae3bf0633113e27ba3b1c0a41cdec347110:offline-test/index.html > dist/qa/main.html
node tests/export-a4.cjs dist/qa/main dist/qa/main.html
python tests/verify-a4.py dist/qa/print dist/qa/main
```

测试用四张合成照片生成 300 PPI 横向 A4，逐一开关裁切线并导出 PNG 和无损 PDF。校验 PNG 分辨率、非透明和非空白内容、PDF 物理页面、嵌入图像、独立栅格化结果及裁切线位置。四张成品均为 54 × 86 mm。检测区域取完全落入成品内的像素。

本次修订 4 的密排测试参数均为 1 mm。在 x 为 203.25 至 203.75 mm、y 为 62 和 148 mm 的两段空白内，PNG 分别增加 21 和 28 个着色像素，栅格化 PDF 分别增加 28 和 35 个。两段以外未发现像素差异。默认 4 mm 间距、6 mm 裁切预留参数下未发现差异。两组选项的成品内部新增裁切线像素均为零。

## 验收边界

自动测试模拟文档、视口、文件、临时草稿存储和下载，未模拟浏览器的 CSS 布局引擎、系统相册、实际 IndexedDB 持久化或打印机。实机验收应覆盖 iPhone Safari 和主屏幕模式、键盘升降、横竖屏切换、大图返回、真实照片批量导入、项目重开及系统下载。纸样验收应使用实际大小或 100% 打印，关闭适合纸张和无边距自动放大，量取成品尺寸并检查进纸偏斜、内侧短线与四角留白。
