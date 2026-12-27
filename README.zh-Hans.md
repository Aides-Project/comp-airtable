# Airtable

[English](README.md)

## 概述 {#overview}

浏览选定的 Airtable 网格，将库存与补货下限对比，逐项核对并确认更改。

在线连接需公开 OAuth 客户端注册、Aides 签名配置及组织许可。独立 MCP 还需完成动态注册元数据与工具描述审核。未获准时连接保持关闭。

## 功能 {#features}

- 查看所选字段的类型与选项，排序、筛选、翻页并查看单元格详情。只解析同一网格内可见的关联记录。
- 用一个初始字段新建记录，逐个修改或清空支持的字段。回读结果时检查记录是否仍在当前视图中。
- 通过中英文技能核对库存。只读小组件显示最多四条记录与查询时间，可返回网格。
- 在「编辑小组件」中预览「视图概览」的小号（1×1）、中号（2×1，默认）和大号（2×2）布局。预览用虚构库存与补货下限作对比，不读取 Airtable。添加后，实时记录来自目标领域已授权的网格。

## 开始使用 {#getting-started}

1. 安装并在领域中启用。服务开放后在「账户」选择「Airtable 记录」，用 OAuth 登录。只选择所需的库，先授权读取。组织限制第三方集成时请联系管理员。
2. 打开 Airtable 网格，从网址复制库、表和视图 ID，再从各列菜单复制字段 ID。详见[官方说明](https://support.airtable.com/articles/4688931572-finding-airtable-ids)。
3. 按 `app…/tbl…/viw…/fld…/fld…` 绑定一个网格和一至八个不同的可见字段。填写完整 ID，保留大小写，名称列排在最前。切换账户或网格时选择对应绑定。
4. 打开「网格记录」检查字段说明。选择排序与筛选条件后刷新。「小于另一字段」要求数值字段与下限字段类型相同。partial 表示还有更多，保持条件不变，把下一页游标粘贴进输入框并刷新。改变条件或回到第一页时清空游标。
5. 选中记录，先读取当前单元格。选择字段，填写新值或留空并勾选清空，再审批。新建时选一个字段并填写初始值。核对回执后刷新。
6. 如需只读节选，单独连接「Airtable MCP 节选」并绑定网格。授权被拒时不切换通道。

## 示例 {#examples}

- 「列出库存低于下限的物品，将我选中的五项标为待采购。」确认数量与下限字段，选定记录，逐行核对原值及现有采购选项。
- 「新建一条名为标签纸的记录。」先设置名称，核实新记录后再补其他字段。
- “List items below their reorder point and mark the five I select for purchase.”

## 使用条件 {#requirements}

需要 Aides 0.8.6 或更高版本、宿主服务 v1、生态服务 v2、临时对话摘要及可访问所选库的在线账户。仅有界面权限无法使用网格。组件不另收费。Web API 与 MCP 均受 [Airtable 套餐与限额](https://support.airtable.com/articles/6292134965-getting-started-with-airtables-web-api)约束。限流后稍候，配额耗尽时可能需等下一账期。不保留离线副本。

每页最多十二行。预览末尾的 … 表示已截短，请查看详情。未返回可能表示空白或未勾选，与明确为空及不可见不同。隐藏、公式和不支持的列不可编辑。条件筛选需要简单列名。数值使用十进制，日期使用 YYYY-MM-DD，时间使用 UTC YYYY-MM-DDThh:mm:ssZ，勾选框填写 true 或 false，已有选项或关联 ID 每行一个。禁止修改跨表或视图外关联。行内容过大时请减少字段。

## 权限 {#permissions}

[Builder Hub](https://support.airtable.com/articles/9362950318-using-builder-hub-in-airtable) 的 OAuth 与 PKCE 授权使用 `schema.bases:read` 读取元数据、`data.records:read` 读取记录，修改时另需 `data.records:write`。不提供删除操作。仍受库、表和字段权限限制。[MCP](https://support.airtable.com/articles/9897799762-using-the-airtable-mcp-server) 使用独立只读授权。仅支持展示和明确批准的本地模型处理，不用于云模型、持久存储、索引、向量化或 Aides 自动化。

更改可能触发 Airtable 自动化。核对后仍可能发生并发修改，冲突时请刷新。verified 表示已回读，acknowledgedOutsideView 表示服务已确认但当前视图不再显示，不能据此判断记录已删除。结果不明时先查原文与活动，勿重复提交已成功或未核实的更改。

升级时保留绑定和关闭项，单独核对新增权限。在账户中断开后，前往 Airtable → Integrations → Third-party integrations 逐项[撤销授权](https://support.airtable.com/articles/6811769763-third-party-integrations-via-oauth-overview)。卸载不会删除 Airtable 数据。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。将 AIDES_COMPONENT_CLI 设为[固定版本工具](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)中 cli/index.mts 的绝对路径，该发布工具早于本次未发布的改动。检查当前开发源码时，请使用同时支持 `connectors/` 和 `widgetPresentation` v1 的同一版 CLI 和 SDK。按[英文开发步骤](README.md#development)检查契约、语言、版本、打包与摘要。用合成夹具预览两种语言的正常、空白、失败和拒绝状态。分发前在授权沙箱验证撤权、隐藏、权限变动及回执丢失。

## 贡献 {#contributing}

遵循[贡献指南](CONTRIBUTING.md)并维护[变更记录](CHANGELOG.md)。测试数据留在包外。

## 许可 {#license}

[MIT](LICENSE)
