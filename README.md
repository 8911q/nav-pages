
详细部署步骤


第一步：上传代码到 GitHub 仓库

1. 登录你的 GitHub，点击右上角 + -> New repository 创建一个新仓库（例如命名为 nav-pages，公开或私有均可）。
2. 在仓库页面点击 Add file -> Create new file。
3. 在文件名输入框中直接输入 functions/[[path]].js（输入 / 后 GitHub 会自动帮你创建 functions 文件夹）。
4. 将下载的 [[path]].js 文件内容完整复制粘贴进去，点击右上角的 Commit changes... 保存。

第二步：在 Cloudflare 创建 Pages 项目

1. 登录 Cloudflare 控制台，左侧菜单进入 计算（Workers 和 Pages）。
2. 点击 创建（Create），注意顶部标签页必须切换到 Pages（不要选 Workers）。
3. 点击 连接到 Git（Connect to Git），授权并选择你刚才创建的 nav-pages 仓库，点击 开始设置。
4. 构建设置：保持全部默认留空（框架预设选 None，构建命令和输出目录均留空）。
5. 点击 保存并部署（Save and Deploy），等待约 30 秒完成首次部署。

第三步：绑定 KV 命名空间与后台密码（关键）

1. 部署完成后，点击 继续处理项目（Continue to project） 进入该 Pages 项目的管理面板。
2. 绑定 KV 数据库：
	• 进入顶部的 设置（Settings） -> 左侧选择 函数（Functions）。
	• 向下滚动找到 KV 命名空间绑定（KV namespace bindings），点击 添加绑定。
	• 变量名称 必须严格填写为 NAV_DATA（与代码中的 env.NAV_DATA 对应）。
	• KV 命名空间 选择你之前在 Worker 中存储导航数据的那个 KV 空间，点击 保存。
3. 设置后台账号密码：
	• 在 设置（Settings） 左侧选择 环境变量（Environment variables）。
	• 在“生产（Production）”环境下点击 添加变量：
		• 变量名填 ADMIN_USERNAME，值填你的后台登录用户名。
		• 再添加一个变量，变量名填 ADMIN_PASSWORD，值填你的后台登录密码。
	• 点击 保存。

第四步：重新部署使配置生效

1. 切换到顶部的 部署（Deployments） 标签页。
2. 找到最上方最新的那条部署记录，点击最右侧的 ... 图标 -> 重试部署（Retry deployment）。
3. 等待重新部署完成，此时访问分配的 xxx.pages.dev 域名以及 /admin 后台应该已经可以正常加载原有数据了。

第五步：绑定自定义域名（无需托管 NS，直接 CNAME）

1. 进入该 Pages 项目的 自定义域（Custom domains） 标签页，点击 设置自定义域。
2. 输入你想要绑定的外部域名（例如 https://yourdomain.com），点击 继续。
3. 页面会提示你前往外部 DNS 服务商添加解析记录，记下它给出的目标地址（通常是 你的项目名.pages.dev）。
4. 前往你域名所在的 DNS 解析后台（如阿里云、腾讯云、DNSPod 等），添加一条 CNAME 记录：
	• 主机记录：nav（根据你的子域名前缀填写）
	• 记录值：你的项目名.pages.dev
5. 回到 Cloudflare 页面点击 检查 DNS 记录，等待几分钟 SSL 证书状态变为 有效（Active），即可直接通过你的自定义域名访问导航站。


注意：

确认你创建的是真正的 Pages 项目（而非 Worker）

Cloudflare 控制台近期把创建入口合并了，如果不注意看，默认点“创建应用程序”会直接建立 Worker（从而自动执行 npx wrangler deploy 并报错）。请按以下路径检查：
1. 回到 Cloudflare 控制台的 计算（Workers 和 Pages） 总览页，点击右上角的 创建（Create）。
2. 关键点：不要直接点“创建应用程序”或导入仓库！请把页面滚动到最下方，找到一行较小的文字链接：“寻找 Pages？立即开始使用（Looking for Pages? Get started）”，点击它进入真正的 Pages 创建流程。
3. 选择 连接到 Git -> 选中你的仓库。
4. 在设置构建和部署页面：
	• 框架预设：无（None）
	• 构建命令：保持完全空白（千万不要填 npx wrangler deploy）
	• 构建输出目录：保持完全空白（或填 /）
5. 点击 保存并部署。
