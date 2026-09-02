# APK 分发目录

这里只放三样东西：`netlify.toml`、`update.json`、`got7-food-diary-<版本>.apk`

## 发版步骤

1. 打包（需 VPN）：
   ```
   npx eas build --platform android --profile preview
   ```
2. 下载 APK，重命名为 `got7-food-diary-<版本>.apk`，放进本目录
3. 修改 `update.json`：`version` / `versionCode` / `apkUrl` / `notes`
4. 发布（二选一）：
   - 命令行：在项目根目录执行 `npm run deploy:apk`（首次需 `npx netlify login` 登录一次）
   - 手动：把**本文件夹**拖到 Netlify 控制台对应站点的 Deploys 区域

## 注意事项

- **不要用 GitHub 自动部署**：APK 被 `.gitignore` 排除，仓库里没有 APK，自动部署上去会缺包，导致 `update.json` 指向 404。
- 每次发版 `versionCode` 必须比上一个大，App 才会弹更新提示。
- `apkUrl` 必须是完整 URL（`https://...`），不能写相对路径，否则 App 内无法下载。
