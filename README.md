# 拾光印社 · Instant Film Studio

### 临时切换公开入口
将 `production-channel.json` 的 `mode` 改为 `beta`，并运行 `node scripts/build-release.cjs` 后提交。现有 GitHub Pages 正式首页和 `index.html` 会打开同站的 `/beta/`；Beta 和意见反馈原链接不变。正式版源码、项目文件、本机草稿与旧缓存均保留。已离线打开的旧页面不强制关闭，恢复联网后重新进入才会切换。恢复正式入口时将模式切回 `formal`，重新构建并发布；无需改数据或重新安装任何东西。
