# 小红书 2 × 2 实验 · StackBlitz 版本

本轻量版将原来约 2.7 MB 的三张 PNG 素材换成共约 190 KB 的 WebP，项目源码和素材总量低于 1 MB。若你之前导入过旧版本，请先在旧项目中删除 `public/static/search.png`、`browse.png`、`basic.png`，再导入新版文件；直接覆盖不会自动删除旧图片。更简单的方法是新建一个 Node.js 项目，导入本 ZIP 解压后文件夹里面的内容。若编辑器仍提示保存失败，先导出备份并检查浏览器开发者工具中 Save 请求的错误状态。

**StackBlitz 分组直达修订**：StackBlitz 的 `initialpath` 会转发 `/e/search-reviewed` 一类路径；本版同时支持这种路径和原来的 `#/e/search-reviewed`。`src/config.js` 已写入当前项目的 StackBlitz 项目地址。把新版的 `src/main.js`、`src/app.js`、`src/admin.js`、`src/config.js` 导入当前项目并保存后，管理台列出的四个链接才会各自进入对应组。旧版代码遇到这些路径会显示管理台。StackBlitz 入口仍用于测试，正式数据收集需要稳定部署与 Supabase。

这个项目可以直接导入 StackBlitz 预览。流程为：欢迎页 → 两道仅记录、不筛除的题目 → 情境说明 → 搜索/发现列表 → 指定帖子 → 问卷 → 完成页。四组只有列表情境和尾标不同。管理页展示四个固定链接、完成数、逐题均值、复合指标、描述性差值和 CSV 导出。

**第三版交互**：搜索页、发现页、帖子详情、底部导航、图文内容和尾标都由真实 HTML/SVG 排版，不把整张截图贴到网页上。原文件的图片只用作照片素材。搜索情境先显示可输入的搜索框：可键入关键词、按回车、点击搜索按钮或联想词；搜索结果的“全部、用户、商品、图片、视频、问点点”分类可切换。发现页的顶部分类、地点入口和底部导航也可操作。列表的每张卡片可打开详情；只有指定的鼓浪屿攻略帖提供进入正式问卷的按钮。帖子可上下滚动，多图可滑动、点圆点或箭头切换，点击大图可全屏查看；关注、点赞、收藏、评论、分享均有界面反馈。返回按钮逐级返回，问卷第一页可返回目标帖子。

界面内的关注、点赞、评论、搜索词和草稿保存在当前页面会话中，**不自动写入研究答卷或导出数据**。四组被试始终分别由固定链接进入，审核披露文案仍只在对应组的目标攻略帖出现。因为受试者现在可以在浏览情境主动搜索，正式分析时建议结合情境操纵检验题判断他们实际采用的使用方式。

**有两种运行状态：**

| 状态 | 如何进入 | 答卷存放处 | 适合用途 |
| --- | --- | --- | --- |
| 演示 | 不填 Supabase 配置，直接运行 | 当前浏览器的 localStorage | 检查页面、题目、四种刺激图 |
| 正式收样 | 配置 Supabase URL 与 publishable key，执行 SQL | 同一个 Supabase 数据库 | 不同参与者的答卷汇总、管理员登录与 CSV 导出 |

**不要把演示模式当成正式收样。** StackBlitz 的 WebContainer 服务在访问者浏览器内运行，浏览器内的数据库或 localStorage 不会自动汇总其他人的答案。StackBlitz 的预览网址也可能随会话变化。正式发放四个可长期使用的链接时，请用 StackBlitz 编辑本项目，再将静态构建产物部署到稳定的网页托管服务（例如 Netlify 或 Vercel），数据继续存入 Supabase。

## 在 StackBlitz 打开演示

1. 解压本项目的 ZIP。打开 [StackBlitz](https://stackblitz.com/)，新建一个 **Node.js** 项目。
2. 把解压后 `xhs_stackblitz` 文件夹**里面的内容**拖到 StackBlitz 左侧文件树根目录。确保 `package.json` 与 `index.html` 位于项目根目录，不要多套一层文件夹。
3. StackBlitz 会运行 `npm run dev`；如果没有自动启动，在 Terminal 输入 `npm install`、`npm run dev`。
4. 预览中的管理页是 `/#/admin`；四组预览分别为：

   - `/#/e/search-basic`
   - `/#/e/search-reviewed`
   - `/#/e/browse-basic`
   - `/#/e/browse-reviewed`

5. 演示模式的管理台无需登录，可以在**同一浏览器、同一预览来源**查看自己测试提交的数据。刷新页面后数据仍在该浏览器；清理浏览器站点数据会删除演示记录。

## 配置正式收样和管理员

1. 在 [Supabase](https://supabase.com/) 新建项目，打开 SQL Editor，完整执行 [`supabase/setup.sql`](supabase/setup.sql)。
2. 在 Supabase → Authentication → Users 中创建或邀请一个管理员账号，复制该用户的 UUID。然后在 SQL Editor 执行：

   ```sql
   insert into public.experiment_admins(user_id) values ('此处填管理员用户 UUID');
   ```

3. 在 Supabase → Project Settings → API Keys 获取 **Project URL** 和 **publishable key**；填到 [`src/config.js`](src/config.js) 的 `SUPABASE_URL` 和 `SUPABASE_PUBLISHABLE_KEY`。若项目仍使用旧版 `anon` key，该公开密钥也可用于浏览器。**绝对不能填 secret/service_role key**。
4. 保存后重新加载预览。管理页改为邮箱和密码登录；四个链接的答案会写入同一个 Supabase 数据库。管理员能读取和导出答卷；普通参与者不能读取其他人的答卷。
5. 完成正式网页部署后，把公开网页地址填入 `PUBLIC_APP_URL`（例如 `https://example.netlify.app/`），重新构建部署。管理台将显示四个稳定的公开链接。不要直接把 StackBlitz 临时预览地址作为正式招募链接。

`supabase/setup.sql` 可重复运行建表与政策部分，但正式数据请始终备份。公开的问卷接口可被任何知道链接的人调用，正式大量招募应按实际流量配置 Supabase 防滥用措施和使用配额。出生年份等数据应按研究数据规范保管。

## 输出与核对

- 在管理台可按四组分别查看和导出，也可导出全部答卷。
- 两道筛选题回答“否”都继续实验，不自动剔除；注意力回忆题也仅标记对错，不自动排除。
- Q3–Q7 为互动意向，Q8–Q12 为创作投入感知，Q13–Q16 为真实性感知；每人先取题项均值，再得到组均值和样本标准差。组间差值仅供描述，不代表统计显著性。
- 频率选项沿用原始文档，其中“21天及以上”和“每天”有交叠，正式收样前可自行决定是否改写。
- 建议四组各测试一份完整问卷，再开始招募；演示数据不会进入 Supabase。
