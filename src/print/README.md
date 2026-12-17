# 拾光印社 · Instant Film Studio 实体打印版

`offline-test/index.html` 与根目录的正式版 `index.html` 由同一套打印源码构建。两个版本保留各自的服务工作线程、缓存和本机存储范围。

## 修改与构建

编辑 `shell.html`、`desk.css` 和同目录的 JavaScript 源码，在仓库根目录执行以下命令。

```sh
node scripts/build-print.cjs
node scripts/build-print.cjs --check
```

构建脚本内嵌打印面板样式，按显式顺序把 29 份脚本插入同一个闭包，检查语法并生成可直接打开的 HTML。运行时无需联网加载脚本。各文件仍共享状态和部分事件处理函数，调整加载顺序时要检查初始化及回调依赖。增加脚本时同步更新构建列表。源码和生成文件一起提交。

- 照片、选择和批量操作集中在 `import.js`、`photo-slots.js`、`selection.js`、`history-batch.js`。
- 毫米排版、成品渲染、预览和导出分别在 `layout.js` 与 `packing.js`、`renderer.js`、`preview.js`、`export.js`。预览缩放不能改变成品尺寸或构图。
- 手机界面主要在 `mobile.js`、`editor.js`、`frames.js`。框内文字和印戳使用 `appearance.js` 和 `stamps.js`。
- 完整项目和本机草稿由 `projects.js` 和 `offline.js` 管理。保留 `legacy-project.js` 和 `presets.js` 中的旧字段校验，避免旧项目再次保存时丢失内容。
- 更新离线修订号时同步修改 `shell.html` 的发行标记、`navigation.js` 的显示文字和 `offline-test/sw.js` 的缓存版本，再重新构建。

## 正式版发布

GitHub Pages 从 main 根目录发布，原有正式版的本机设置、草稿和 LUT 收藏仍使用原存储位置。测试入口继续使用独立存储，跨入口请用完整项目文件。实体打印版保留旧项目中的数字编辑字段，现阶段不开放独立数字编辑器。混合尺寸项目需要支持 V55 的版本。

正式发布前更新 `scripts/build-release.cjs` 中的版本号，确保与上一个正式版本不同。先按上文构建测试入口，再执行以下步骤。将生成的根目录文件与源码一起提交，在发布分支验证差异及测试，合并后核对 main、Pages 部署和正式入口版本。回退时从上次正常提交恢复应用及构建文件，保留本机数据。

```sh
node scripts/build-release.cjs
node scripts/build-release.cjs --check
node scripts/build-edgeone.cjs
node --test --test-reporter=spec tests/*regression.cjs
IFS_TEST_PRODUCTION=1 node --test --test-reporter=spec tests/mixed-regression.cjs tests/workspace-regression.cjs tests/finish-regression.cjs
IFS_TEST_PRODUCTION=1 node tests/proof-mixed.cjs dist/qa/production
```

## RC10-L 修订 8

- 统一正式版和测试版的中英文品牌名称。正式版更新至 100.0.8，刷新离线应用外壳缓存，保留原有本机数据范围及入口。

## RC10-L 修订 7

- 首页“默认相框”用于新导入的照片。编辑时在“相框”上方选择单张成品尺寸。用“批量套用尺寸”选择目标或全部其他照片。普通的复制外观操作会保留目标尺寸。切换相框比例后请复核构图。
- “排版打印”中的打印纸决定整页宽高。“比较纸型”按所需总纸面面积排序，利用率为全部成品面积除以已用纸张总面积，包含边框。只有明确选择才换纸。若更小间距能减少页数，可选择建议的间距，建议最低为 2 mm。打印面板仍会提示进纸风险。
- 尺寸跟随照片记录 `printSize`。采用混合尺寸的项目和草稿使用 V55，避免旧版误读成单一规格。单一规格仍可保存为 V54。读入旧版时，没有单张尺寸字段的照片继承项目原有规格。撤销、替换、移除恢复和重新排序保留尺寸。
- 混印按毫米计算，保留 3.2 mm 最小排版边距、设定的最小间距、明确指定的方向与每页张数限制。保留原有的期望安全边距机制与打印机校准。对两种纸张朝向、不同照片顺序和空位选择策略比较页数和余量。使用启发式搜索，不能保证全局最少页数。不会缩放成品去塞进空位，也不会跳过放不下的照片。所有页共用一种纸型及方向。
- 通过 `pageRecords`、`cardsForPage` 和 `locationOf` 在纸面定位。允许后面的照片补齐前页，缩略图仍按原顺序显示。整页删除、试印、输出清晰度和小字提醒均按照片身份处理。同规格智能排版保留原逐行算法，另尝试利用剩余空位。例如 152.4 mm 见方的纸张在 4 mm 间距下可交错放置 4 张 Mini。
- 示例为 4 张 Mini、2 张 Wide、1 张 Square、1 张 Go。用默认 4 mm 间距、300 PPI、未校准时，A4 为 1 页，5R 为 4 页，4R 为 5 页。A4 和 5R 的试印文件由程序保存完整项目后重新读入生成。

```sh
node --test --test-reporter=spec tests/mixed-regression.cjs
node tests/proof-mixed.cjs dist/qa/mixed
```

## RC10-L 修订 6

- 相框选项和文字、印戳放大预览共用成品底栏排版。更改字体、文字、边框或印戳后可直接检查自己的内容。没有底栏的 ZINK 相纸会隐藏无效的选项，保留切换规格的入口。
- 长标题按字素换行，给印戳留出独立空间。底栏或印戳排版后的字号小于 1.25 mm 时，打印面板提供定位到对应照片和工具的入口。这是按字号估算的试印提醒，实际字形高度因字体而异，仍可直接导出。
- 新增晨雾负片、暮色电影、银影黑白。滤镜缩略图和推荐使用当前构图，缩略图反映调色、强度和 LUT。移除最后一张后重新导入也会重建滤镜列表。颗粒按成品坐标绘制，旋转排版后仍覆盖整幅照片。保留原有纸张尺寸与四角裁切线设置。

## RC10-L 修订 5

- 首页在导入前提供 4R、5R、A4 三种常用纸型。示意图与张数使用 `chooseLayout()` 的实际计算结果，按当前成品规格、间距和方向更新。导入后仍可选择其他纸型，包括自定义尺寸。
- `print-desk.js` 将纸型、精度、裁切线、检查结果和导出操作放到同一面板。点击页码可跳页，点击预览中的照片再选“编辑第几张”可回到构图。隐藏辅助线只影响屏幕上的选中框和安全范围，裁切线由独立开关控制。
- 多页项目可单独生成当前页的试印 PDF。单页和整批共用排版、导出编码及打印校验。试印按实际页码生成文件名和打印记录，不更改照片顺序。存在阻止导出的错误时需先解决。遇到画布限制或浏览器缺少无损压缩支持时，只有用户点选建议才会更改精度或编码。
- 移除单张、清空一页和移除重复照片均支持撤销上一次操作。`recovery.js` 在本次会话内保留原文件和编辑参数，恢复时重新解码。关闭提示、再次移除、变更照片列表或顺序、切换项目、新建批次或刷新页面都会使旧的恢复记录失效。需要长期保留请保存项目。
- 照片管理中的“编辑”按照片定位。取消文件选择会保留当前工具。大尺寸纸张自动降低预览渲染分辨率，导出精度仍按面板设置执行。

## 自动验证

本轮使用 Node.js 24、LinkeDOM worker 和 CPU Canvas。以下 npm 包只供测试使用。Python 栅格对照使用 PyMuPDF 1.26.6、Pillow 13.0.0 和 NumPy 2.3.5。

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100 linkedom@0.18.15
node --test --test-reporter=spec tests/*regression.cjs

python -m pip install PyMuPDF==1.26.6 Pillow==13.0.0 numpy==2.3.5
node tests/export-a4.cjs dist/qa/print
python tests/verify-a4.py dist/qa/print
```

以下命令用一张合成海景制作四种效果的 300 PPI 导出对照图，另存含原图的可编辑项目，重新打开后生成含裁切线的 4R 两页和 A4 一页无损 PDF。对照图使用 Noto Sans CJK SC，复核中文请安装含中文字形的字体。

```sh
node tests/proof-finish.cjs offline-test/index.html dist/qa/finish.jpg dist/qa/samples
```

如需复核本轮与原主线的差异，在包含该版本历史的仓库执行以下命令。比较双方须使用相同系统字体和渲染环境。

```sh
git show c870cae3bf0633113e27ba3b1c0a41cdec347110:offline-test/index.html > dist/qa/main.html
node tests/export-a4.cjs dist/qa/main dist/qa/main.html
python tests/verify-a4.py dist/qa/print dist/qa/main
```

测试用四张合成照片生成 300 PPI 横向 A4，逐一开关裁切线并导出 PNG 和无损 PDF。校验 PNG 分辨率、非透明和非空白内容、PDF 物理页面、嵌入图像、独立栅格化结果及裁切线位置。四张成品均为 54 × 86 mm。检测区域取完全落入成品内的像素。

修订 4 至修订 7 的密排测试均使用 1 mm 间距和 1 mm 裁切预留。在 x 为 203.25 至 203.75 mm、y 为 62 和 148 mm 的两段空白内，PNG 分别增加 21 和 28 个着色像素，栅格化 PDF 分别增加 28 和 35 个。两段以外未发现像素差异。默认 4 mm 间距、6 mm 裁切预留参数下未发现差异。两组选项的成品内部新增裁切线像素均为零。

工作区测试通过完整 HTML 入口验证纸型切换、页码与选中照片、旋转后点击定位、方向冲突定位、移动端精度限制及编码回退。单页试印与整批 PDF 对应页按嵌入图像流逐字节比较。移除测试涵盖取消、跨页恢复、部分解码失败后重试、保留其余照片的新修改和恢复记录失效。

## 验收边界

自动测试模拟文档、视口、文件、临时草稿存储和下载，未模拟浏览器的 CSS 布局引擎、系统相册、实际 IndexedDB 持久化或打印机。实机验收应覆盖 iPhone Safari 和主屏幕模式、键盘升降、横竖屏切换、大图返回、真实照片批量导入、项目重开及系统下载。纸样验收应使用实际大小或 100% 打印，关闭适合纸张和无边距自动放大，量取成品尺寸并检查进纸偏斜、内侧短线与四角留白。
