# GOT7食记 🐤

一款以 **GOT7** 韩团草绿主题打造的个人美食吃喝记录工具（React Native + Expo）。
记录吃过的每一份食物，标记「好吃 / 还可以吧 / 一般般 / 难吃」，留存你的味觉记忆。
纯个人工具，**无广告、无支付、离线可用**。

> 视觉主题使用 GOT7 代表色「草绿色 + 白/浅灰」，并融入原创简约鸟宝宝（아기새）线条符号。
> 应用内所有图形均为原创线条插画，未使用任何官方受版权保护的素材。

---

## ✨ 功能一览

- **首页**：卡片式历史记录列表，支持按评分筛选、关键词搜索（食物名/店铺名/产品）、按最新或星级排序。
- **新增记录**：拍照 / 多选相册、食物名称、分类多选（可自定义）、1-5 星打分自动生成标签、店铺信息、产品详情、详细评价、备注、食用日期。
- **记录详情**：查看全部图片/打分/分类/店铺/评价，支持编辑与删除（带确认弹窗）。
- **云端同步**：本地数据自动上传；登录账号可跨设备拉回；自动同步开关 + 手动同步按钮 + 同步状态提示（成功/失败）。默认本地备份开箱即用，可一键切换 Supabase 云端。
- **数据统计**：数据概览（总数 + 各评分占比 + 分类饼图）、总排行榜（好评榜/踩雷榜）、类别排行榜。
- **我的**：账号登录、云端同步设置、导出 CSV、清除本地缓存、关于。
- **体验优化**：全面屏安全区适配、系统侧滑返回手势、键盘抬升、图片预览双指缩放 + 左右滑动、加载占位、Toast 提示、删除确认、空状态引导、图片自动压缩、长列表性能优化。

---

## 🚀 本地运行（开发预览）

### 前置条件
- Node.js 18+ （项目已用 Expo SDK 51 / RN 0.74）
- 安装 [Expo CLI](https://docs.expo.dev/get-started/installation/)：`npm install -g expo-cli`
- 手机安装 **Expo Go**（iOS / Android）用于扫码预览，或用模拟器

### 步骤
```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm start
# 或 npx expo start
```
然后用 Expo Go 扫码，或在终端按 `a`（Android）/ `i`（iOS 模拟器）打开。
图片、相册、相机权限首次使用时会向系统申请。

> ⚠️ 注意：部分原生能力（相机、SQLite 持久化）在 Expo Go 中可用；若遇到限制，建议用下面「生产构建」方式打正式包。

---

## 📦 打包发布（安卓 / iOS）

使用 [EAS Build](https://docs.expo.dev/build/introduction/) 一键出包：

```bash
# 安装 EAS CLI
npm install -g eas-cli

# 登录 Expo 账号
eas login

# 安卓 APK（可直接安装测试）
eas build --platform android --profile preview

# iOS（需 Apple 开发者账号）
eas build --platform ios --profile preview

# 上架生产包
eas build --platform android --profile production
eas build --platform ios    --profile production
```

`eas.json` 已包含 `preview` / `production` 配置。首次构建 Expo 会引导你创建项目并写入 `app.json` 的 `extra.eas.projectId`。

---

## ☁️ 云端同步（跨设备）配置 Supabase

应用**默认使用本地备份**（数据存于本机私有目录），开箱即用、单机可跑。
要实现「换手机登录拉回全部记录」，接一个免费的 [Supabase](https://supabase.com) 项目即可：

1. 在 Supabase 新建项目，打开 **SQL Editor** 执行 [`supabase/schema.sql`](./supabase/schema.sql) 建表。
2. 打开 Supabase 项目 **Settings → API**，复制 `Project URL` 与 `anon public key`。
3. 填入 `app.json` 的 `extra`：
   ```json
   "extra": {
     "supabaseUrl": "https://xxxx.supabase.co",
     "supabaseAnonKey": "eyJxxx..."
   }
   ```
4. 重新 `npm install` 并构建/运行。在 App「我的 → 账号登录」使用邮箱+密码登录（首次自动注册）。
5. 登录后开启自动同步，新增/修改/删除会实时上传；换手机登录同一账号即可拉回全部记录。

> 不想接后端？保持默认的本地备份模式也能正常记录、查看、导出，只是同步仅在本机内有效。

---

## 🗂️ 项目结构

```
got7-food-diary/
├── app.json / babel.config.js / tsconfig.json / eas.json   # 工程配置
├── assets/icon.png                                         # 占位图标（建议替换为正式素材）
├── supabase/schema.sql                                     # 云端表结构
├── scripts/make-icons.js                                   # 生成占位图标
└── src/
    ├── App.tsx                    # 根组件 + Provider 装配
    ├── theme/                     # GOT7 配色、字体、鸟宝宝 logo / 文字徽标
    ├── types.ts                   # 数据模型
    ├── navigation/                # 底部 Tab + 各页面栈导航
    ├── context/                   # Toast、全局数据 + 同步状态
    ├── database/                  # SQLite 初始化 + 增删改查 + 同步合并
    ├── services/                  # 评分映射 / 图片压缩 / CSV / 设置 / 账号
    │   └── sync/                  # 同步引擎（local + supabase 适配器）
    ├── components/                # 卡片 / 星标 / 分类 / 弹窗 / 图标 等
    └── screens/                   # 首页 / 新增 / 详情 / 图片预览 / 统计 / 我的 / 登录 / 同步设置
```

---

## 📝 说明与合规

- 主题配色取自 GOT7 代表色「草绿色」，界面符号为原创简约线条插画（鸟宝宝），未使用官方 logo 或艺人肖像。
- 本应用为个人非商用工具，不含任何广告与内购。
- 导出 CSV 自动加 BOM，Excel 打开中文不乱码。
- 图片上传自动压缩至最大边 1080px、质量 0.72，节省存储与流量。
