# 人工复核记录

## 复核范围

审查工具扫描了 58 个 ETS/TS 源文件，原始结果为 1 个 ERROR、4 个 WARNING 和 412 个 INFO。结果是启发式候选项，不能直接等同于缺陷清单。

## 已确认的误报或解析局限

| 原始候选 | 人工结论 |
|---|---|
| `SettingsPage.ets` 使用 `@State` 但没有 `@Component` | 误报。状态装饰器位于独立的 `@CustomDialog QWeatherKeyDialog`，不能用文件级字符串判断组件范围。 |
| `module.json5` 未声明 LOCATION、APPROXIMATELY_LOCATION、INTERNET | 误报。entry 模块的嵌套产品配置已声明三项权限。仍需真机验证运行时授权和拒绝分支。 |
| `MaterialUtil.ets` 的 Tabs 缺少 TabContent | 误报。命中的是注释或字符串，实际 HdsTabs 子项在 `pages/Index.ets`。 |
| 大量 HDS API 无法判断调用上下文 | 扫描器未建立组件调用上下文。保留为人工检查项，已通过本机 SDK 声明和实际构建做了基础校验。 |
| SDK 版本显示 None | 解析器假设根配置结构，未识别多模块 `products`。以 `build-profile.json5` 和两个合并 profile 为准。 |

## 仍需保留的真实风险

- `SettingsPage.ets` 使用的全局 `promptAction.showToast` 有弃用记录，实施时改为合适的 UIContext 或 HDS 反馈组件，并保留错误处理。
- `Index.ets` 的 `matchMediaSync` 有弃用记录，实施时按当前 SDK 推荐 API 迁移并测试窗口变化。
- 位置能力、2in1 能力和 HDS 设备支持仍需真机矩阵验证。构建通过不代表运行时能力可用。
- 扫描结果没有覆盖请求竞态、时间窗口、缓存新鲜度、RDB 迁移、通知送达和跨设备冲突。这些问题来自人工源码审查，已写入第 16 号方案。

## 构建核对

- `entry` 和 `watch` Debug HAP 均成功生成。
- 合并 profile 的最低版本为 26.0.0，目标和编译版本为 26.0.1。
- 构建日志记录 35 条 ArkTS 警告。部分记录重复，不能写成“零警告”。

## 验证限制

本次未安装新 HAP，没有运行新包，也没有将已有设备上的安装信息作为产品验收证据。没有使用真实天气凭据、Push 服务或双设备同步链路。审查目录中的 `installed-app.txt` 已按隐私要求改为本地验证限制说明，不保存原始设备标识。
