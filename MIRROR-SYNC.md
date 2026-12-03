# 国内源码镜像维护说明

- 唯一代码主源：https://github.com/Suezalat/instant-film-studio
- 国内只读镜像：https://gitee.com/suezalat/instant-film-studio
- 同步方向：GitHub → Gitee（Pull）。不要启用反向同步或直接在 Gitee 修改代码。
- 验收：核对两端 main 分支的最新提交 SHA、release-sources.json、index.html 与 sw.js 版本；核对 GitHub Webhooks 最近的 Push 投递与 Gitee 镜像同步状态。Gitee 官方说明镜像触发最短间隔为 5 分钟。
- 本文件同时作为非功能性同步验收标记，不修改应用代码或版本。
- 令牌只能保存在服务方的受保护凭证设置中，不得提交至代码库。经典 GitHub PAT 的 repo 权限较广，设置有效期并及时轮换。
- 代码镜像不是应用托管站点；国内 HTTPS 应用入口须独立部署和验收。
- 官方说明：https://help.gitee.com/repository/settings/sync-between-gitee-github
