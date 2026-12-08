# Academic Studio 独立前置核对（2026-12-08）

当前阶段仅为架构师已派发的前置准备，正式总工单未到齐；不落实重构源码、不提交推送、不部署、不启动模型或全套测试。新分支 `codex/academic-studio-20261208`，源 `280a5834ba9f15327d3f5388cfb2120f90c332bd`。旧修复树和其11份未提交文件不动，正式网站保持该源。

已全文读方案附件 `0b0b01b2-b127-4655-81c3-f32ab7b99d01`、当前项目规则、PRODUCT/DESIGN现役事实、项目记忆索引及相关放行/推送纪律；已核上一批最终交接与收工回执。53份现役组件TSX已逐份全文读完，并读相关CSS、7份页面/根布局、boards/insert及Next当前安装版本的导航与字体说明。以下是实际接线核对，不是界面施工或实测通过声明。

## 准备状态

- 新树初始干净，已关联执行者聊天。
- `npm ci --no-audit --no-fund`退出0，420包、25秒；package.json及package-lock.json的SHA均未改变。依赖位于新树自身node_modules，不借旧树junction，不读或复制.env。
- npm仅提示现有unrs-resolver安装脚本尚未在allowScripts覆盖；未另行批准脚本、改依赖或改配置。不把安装成功称为构建/验收已过。
- 安装原日志：`.next/preflight/npm-ci.log`。前置源码/冻结路径blob表：`docs/academic_studio_preflight_2026-12-08.json`。
- 没有启动开发服务、跑模型、跑整仓或旧战役。

## 必须保住的真实接线

| 风险 | 当前真实入口与边界 | 后续重构的要求 |
| --- | --- | --- |
| 唯一草稿与光标插入 | QuickCheckScreen:642的onDraftChange发SET_DRAFT，:653的onInserted发MARK_INSERTED；SubmitReadiness:124/145/146保存draftRef、pendingSelection和渲染后选区，:183使用planInsert，:310把同一ref交ExpressionPanel | 左常驻编辑区须把唯一实际textarea、用户主动放光标标记、插入后选区和scanRowRef一起接过去。不能再画一个框而让插入/表达定位仍操作旧框。planInsert只能机械插入原字及换行，已存在的回答不再重复插入。 |
| 扫描与总结重扫 | QuickCheckScreen:224/225的canScan/scanWithImages同时处理文字和勾选图片；:373的inSummary包括scanOrigin=summary；:380恢复前panel为placeholder | 保留图片空文字可扫描、答题在途禁用和summary重扫不中断编辑面。不能用“文字非空”替代canScan；不能在恢复前画空稿覆盖旧会话。 |
| 低信息答题分支 | QuickCheckScreen:782的低信息问题提交走sendStarterAnswer；正式问题走submitWithImages→submitAnswer，老师问题另走submitTeacherAnswer | 三条回调不能因统一按钮样式被合成一条。保留真正的失败原因、当前问题要求、单次请求及旧回包保护。 |
| 语言路径与私有hash | lib/boards.ts:46的languageHref返回完整根路径，:52明确为`/?...`或`/`；LanguageLink读浏览器hash；PeerScreen:26只在浏览器解码私有fragment | 原方案`${pathname}${languageHref(...)}`不能照抄，子页会多出`/`或走错地址。全局语言按页面正确路由生成，保留board和所需fragment；互评hash不丢、不送服务端、不写日志。解释页用服务端语言数据，普通检查/首页/作品集分别更新其真实客户端语言状态。 |
| 全局语言与状态所有者 | HomeScreen用setLang；QuickCheckScreen用SET_LANG；PortfolioScreen用p.setLang；MetadataSync更新标题/文档语言；Explain/Misconceptions为服务端视图，PeerChrome按语言构建 | 全局控件须与这些所有者建立单一、可清理的接线，不能只改URL/导航文字而正文仍是旧语言；换语言不得重新判断或清稿。 |
| 手机真标签与存活状态 | DraftInput/PptxPicker含ref、内存文件和取消控制；SubmitReadiness持有选区；TeacherQuestionCard持有未提交文字 | 切标签保住现有组件/输入的状态与选区，不能简单条件卸载。导览下一目标在非当前pane时，要先显示对应真实pane再定位，不以永久等待兜底；不自动点击业务。 |
| 首页矩阵与主动导览 | 当前首页首目标为button[data-node]；另有home-portfolio、practice-entry、全局home和当前页tour-entry | 矩阵按钮/链接替换后同步指向真正可见目标，不能留下只匹配旧button的selector。三层观看记录及实践成功事件推进保持；最后两次可见确认/活宿主修复不能撤回。 |
| 老师与诚信 | 顶部TeacherSelector唯一实例，回调仍为choose/onNotListed；教程不挂老师、不启动老师/统计；IntegrityNotice的positioning直接可见且全文可展开 | 顶部浮层只重排，不改变老师含义/官方独立计数/实际no_pack原字；不能把诚信承诺藏成只有图标。 |
| 上传与作品集接线 | Portfolio用p.chooseFile/p.sortPaste/p.run/p.retry；单板PptxPicker有AbortController、同文件输入重置及纯图保稿；PortfolioImageHandoff只生成目的板导航 | 新拖放入口复用实际选择/解析回调，保留取消、重选、纯图及补图未查提示。不得把导航目的板当作分板模型或声称作品集图片已整体检查。 |

## 对方案原文的必要补正

1. 最新指令已撤销首页路线保留，改为矩阵；PRODUCT/DESIGN里旧路线约束是历史基线，后续以正式总令更新。
2. 原文Phase5删除首次自动导览与最新“保留主动引导”冲突；保持主动层，并修目标、布局和技术风险。
3. C2/C3/C5仍只有讲解，不能按原文把C3写成读图能力；正式扫描图只B2/B4/D1，正式答题仍不接图片。
4. 原文15.5px正文、38px按钮、34px标签和更小语言胶囊不能直接替代当前可读/触控底线；原句、按钮标签、选择器和ARIA新词均不能硬编码。
5. 原文声称对比度已测/全部测试必绿只是方案陈述。本阶段未运行任何验收，后续按正式总令和实际结果报告；不得放宽判断、红线或状态守卫求绿。

下一步：架构师交齐正式总令及补正后，执行者按实际版本施工；在此之前只完成本前置记录和依赖准备。最终候选供用户先看，当前没有正式main发布动作。
