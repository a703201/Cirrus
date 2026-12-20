# 鸿蒙应用规范审查报告

- 审查目标：`weather-app`
- 扫描文件数：58
- compileSdkVersion：None
- compatibleSdkVersion：None
- 声明权限数：0
- 目标设备：default
- 发现：🔴 ERROR 1 ｜ 🟡 WARNING 4 ｜ 🔵 INFO 412

> 说明：本报告基于内置 `api_matrix.json`（starter 知识库）静态分析生成；`confidence: medium` 的条目及未覆盖 API 建议以华为官方文档为准（见 references/doc_sources.md）。

## 问题清单

| 级别 | 文件:行 | 规则 | API/项 | 说明 | 建议 |
|---|---|---|---|---|---|
| ERROR | weather-app\entry\src\main\ets\features\settings\SettingsPage.ets | decorator-scope | 状态装饰器 | 使用了 @State/@Prop/@Link 等状态装饰器，但文件未声明 @Component | 状态装饰器只能用于 @Component（或 @Entry）结构体；请确认组件声明。 |
| WARNING | module.json5 | permission | geoLocationManager.getCurrentLocation | 使用了需要权限 ohos.permission.LOCATION 的 API，但 module.json5 的 requestPermissions 未声明 | 在 module.json5 的 module.requestPermissions 增加 {"name": "ohos.permission.LOCATION"}；敏感权限还需运行时申请。 |
| WARNING | module.json5 | permission | geoLocationManager.getCurrentLocation | 使用了需要权限 ohos.permission.APPROXIMATELY_LOCATION 的 API，但 module.json5 的 requestPermissions 未声明 | 在 module.json5 的 module.requestPermissions 增加 {"name": "ohos.permission.APPROXIMATELY_LOCATION"}；敏感权限还需运行时申请。 |
| WARNING | module.json5 | permission | http.createHttp | 使用了需要权限 ohos.permission.INTERNET 的 API，但 module.json5 的 requestPermissions 未声明 | 在 module.json5 的 module.requestPermissions 增加 {"name": "ohos.permission.INTERNET"}；敏感权限还需运行时申请。 |
| WARNING | weather-app\common\src\main\ets\ui\MaterialUtil.ets | containment | Tabs→TabContent | 检测到 Tabs 但未发现其必须的直接子组件 TabContent | Tabs 的直接子组件必须是 TabContent（ForEach/LazyForEach 应返回 TabContent）。 |
| INFO | weather-app\data\src\main\ets\local\RdbStore.ets:30 | api-context | relationalStore.getRdbStore | 无法静态确定调用上下文，请确认是否在允许范围 ['ability', 'ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:20 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:20 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:20 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:33 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:33 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:33 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:34 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:34 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:34 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:35 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:35 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:35 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:36 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:36 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:36 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:37 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:37 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:37 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:39 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:39 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:39 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:41 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:41 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:41 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:44 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:44 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:44 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:49 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:49 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:49 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:50 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:50 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:50 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:54 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:54 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:54 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:55 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:55 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:55 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:56 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:56 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:56 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:57 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:57 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:57 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:60 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:60 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:60 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:61 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:61 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:61 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:62 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:62 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:62 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:66 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:66 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:66 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:67 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:67 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:67 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:79 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:79 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:79 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:80 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:87 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:87 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:87 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:88 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:88 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:88 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:89 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:89 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:89 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:90 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:90 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:90 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:91 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:91 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:91 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:92 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:93 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:93 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:93 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:94 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:94 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:94 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:95 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:96 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:96 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:96 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:98 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:98 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:98 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:99 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:99 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:99 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:100 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:100 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:100 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:104 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:104 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:104 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:105 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:105 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:105 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:106 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:106 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:106 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:107 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:107 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:107 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:108 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:109 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:111 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:111 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:111 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:112 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:112 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:112 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:113 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:114 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:116 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:116 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:116 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:117 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:117 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:117 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:118 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:118 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:118 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:119 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:119 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:119 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:120 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:120 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:120 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:125 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:125 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:125 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:128 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:128 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:128 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:131 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:131 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:131 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:132 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:132 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:132 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:136 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:136 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:136 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:137 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:137 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:137 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:138 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:139 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:141 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:141 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:141 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:142 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:142 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:142 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:147 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:147 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:147 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:152 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:152 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:152 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:153 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:153 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:153 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:154 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:154 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:154 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:155 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:155 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:155 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:157 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:157 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:157 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:160 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:162 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:163 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:167 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:167 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:167 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:169 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:170 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:170 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:170 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:171 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:171 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:171 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:172 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:174 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:174 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:174 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:175 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:177 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:177 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:177 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:178 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:178 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:178 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:179 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:179 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:179 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:181 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:181 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:181 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:184 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:186 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:187 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:191 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:191 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:191 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:193 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:194 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:194 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:194 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:195 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:195 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:195 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:196 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:198 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:198 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:198 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:199 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:201 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:201 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:201 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:202 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:202 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:202 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:203 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:203 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:203 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:205 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:205 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:205 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:208 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:210 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:211 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:215 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:215 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:215 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:217 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:218 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:218 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:218 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:219 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:219 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:219 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:220 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:222 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:222 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:222 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | HdsNavigation | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | HdsTabs | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |
| INFO | weather-app\entry\src\main\ets\pages\Index.ets:223 | api-context | hdsMaterial.MaterialType / hdsMaterial.MaterialLevel | 无法静态确定调用上下文，请确认是否在允许范围 ['ui-component'] | 可结合源码人工确认，或补充 api_matrix.json 的上下文约束。 |

## 下一步

1. 优先修复所有 ERROR（build 副作用、上下文违规、版本不足、权限缺失、Worker 误用 UI）。
2. 处理 WARNING：核对官方文档、补充权限、迁移废弃 API、修正组件嵌套。
3. INFO 项多为静态无法判定，需结合源码人工确认。
4. 将核实后的新规则回填 `references/api_matrix.json`，扩充覆盖率。