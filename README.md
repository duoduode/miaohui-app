# 妙回 · AI 高情商回复助手

粘贴收到的消息，选对方身份和语气倾向，一键生成 4 种风格的回复方案。

## 项目结构

```
miaohui-web/
├── index.html          # 页面入口
├── src/
│   ├── main.jsx         # React 挂载
│   └── App.jsx           # 主界面（前端不含任何 API Key）
├── api/
│   └── generate.js       # 后端接口，服务端调用 Claude（Key 只存在这里）
├── package.json
├── vite.config.js
└── .env.example
```

前端只会请求自己的 `/api/generate` 接口，真正的 Anthropic API Key 只保存在服务端环境变量里，不会暴露给浏览器。

## 部署到 Vercel（最简单，约 5 分钟）

### 方式一：网页操作（推荐，不用装任何东西）

1. 把这个文件夹上传成一个 GitHub 仓库（可以直接在 GitHub 网页上新建仓库，把文件拖进去上传）。
2. 打开 https://vercel.com ，用 GitHub 账号登录。
3. 点击 "Add New" → "Project"，选择刚才那个仓库，点 Import。
4. Vercel 会自动识别这是一个 Vite 项目，构建配置不用改，直接点 Deploy。
5. **重要**：部署完成后，进入项目 → Settings → Environment Variables，新增一条：
   - Key: `ANTHROPIC_API_KEY`
   - Value: 你的 Anthropic API Key（sk-ant-开头）
   - 环境勾选 Production / Preview / Development 全部
6. 保存后，回到 Deployments 页面，点最新那次部署右边的 "..." → Redeploy（让环境变量生效）。
7. 部署完成后 Vercel 会给一个 `xxx.vercel.app` 的免费域名，打开就能用了。

### 方式二：命令行（如果你熟悉终端）

```bash
npm install -g vercel
cd miaohui-web
npm install
vercel                      # 按提示登录、创建项目，先部署一次
vercel env add ANTHROPIC_API_KEY   # 粘贴你的 key，三个环境都选
vercel --prod                # 正式部署
```

## 绑定自己的域名（可选）

1. 先买一个域名（阿里云、腾讯云、Namecheap、Cloudflare 等都可以，一年几十块）。
2. 在 Vercel 项目里进入 Settings → Domains，输入你的域名，添加。
3. Vercel 会给出几条 DNS 记录，去你买域名的平台后台把这些记录填进去（通常是加一条 CNAME 或 A 记录）。
4. 等待几分钟到几小时生效即可，Vercel 会自动配好 HTTPS。

## 本地开发（可选）

前端单独跑（看界面用，接口调不通，因为没有 serverless 环境）：

```bash
npm install
npm run dev
```

要连通接口本地测试，推荐用 Vercel CLI：

```bash
npm install -g vercel
vercel dev
```

会同时跑起前端和 `/api/generate` 接口，本地新建 `.env` 文件（参考 `.env.example`）填入你的 key 即可。

## 费用说明

- **Vercel**：免费额度对个人项目/早期产品完全够用。
- **Anthropic API**：按调用量计费，这个产品每次生成大约消耗 1000 tokens 左右的输出，具体价格以 console.anthropic.com 上的计费页面为准，建议先设置用量提醒/限额。

## 后续可以加的东西

- 用户登录 + 历史记录（需要接数据库，比如 Vercel Postgres 或 Supabase）
- 免费额度限制（比如每天 3 次，超过引导付费）
- 分享卡片（生成的回复方案做成图片方便分享）
