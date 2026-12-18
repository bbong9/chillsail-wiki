window.CHILLSAIL_SEARCH_INDEX = [
  {
    "page": "首页总览",
    "title": "把所有订阅，交给一面帆 · 闲帆 ChillSail 0.4.72",
    "url": "index.html",
    "text": "把闲帆部署在 NAS 或服务器上，整理节点、测速分流，为 Surge、Stash、Loon、Quantumult X、Shadowrocket、Mihomo 六款客户端生成原生配置，并兼容 sing-box。"
  },
  {
    "page": "首页宣传片",
    "title": "40 秒看懂闲帆 · 产品宣传片",
    "url": "index.html#promo",
    "text": "1080p 60fps 40 秒产品宣传片，直观演示多源订阅汇聚、健康测速、规则分流、重写脚本与六大客户端原生分发。"
  },
  {
    "page": "首页工作台",
    "title": "从订阅源到可用配置 · 工作台实景与 Compose 操作台",
    "url": "index.html#product-workbench",
    "text": "多源汇聚与六端航图、广告剔除与固定指纹测速、Smart 分流与行式规则/重写编辑器、小火箭原生订阅增强与版本回看，以及 compose.dockerhub.yaml（CHILLSAIL_URL、ADMIN_PASSWORD、4388、./data）。"
  },
  {
    "page": "快速上手与 Docker Compose 部署",
    "title": "新安装与目录权限",
    "url": "quickstart.html#install-steps",
    "text": "在飞牛、群晖、威联通 NAS 或 Linux 主机全新部署闲帆时，按三步创建 UID 1000 可写 ./data 目录并拉起容器，单端口 4388 共用管理后台与内网订阅。"
  },
  {
    "page": "快速上手与 Docker Compose 部署",
    "title": "Compose 与环境变量",
    "url": "quickstart.html#compose-file",
    "text": "精简模板不会自动读取同目录 .env 文件。如需增加可选环境变量，直接对齐写入 environment: 下方并重新创建容器即可。compose.dockerhub.yaml 下载 YAML 复制配置，Fake-IP 兼容与 CHILLSAIL_FAKE_IP。"
  },
  {
    "page": "快速上手与 Docker Compose 部署",
    "title": "./data 与旧命名卷",
    "url": "quickstart.html#data-vs-legacy-volumes",
    "text": "新版精简模板把同级目录 ./data 挂到 /data，不会自动迁移之前部署在 Docker 命名卷（如 chillsail-data 或早期 substory-data）中的数据。"
  },
  {
    "page": "快速上手与 Docker Compose 部署",
    "title": "首次登录与手机访问",
    "url": "quickstart.html#first-login",
    "text": "首次登录、修改登录密码、服务设置合并网络开关区 Fake-IP 兼容（默认关闭，支持开启并重试）、全局更新周期，以及手机局域网访问与 CHILLSAIL_URL 说明。"
  },
  {
    "page": "导入与整理节点来源",
    "title": "添加订阅源与顺序",
    "url": "nodes.html#import-sources",
    "text": "在订阅源填入 HTTPS 订阅链接或节点文本（Base64、URI、Clash YAML、Surge），支持具体下载错误提示、Hysteria 2（含整数 Mbps 带宽）与 VLESS ECH（含 Surge DNS dig 查询）兼容、全局更新周期（节点默认每周更新，支持跟随全局与单条覆盖）。"
  },
  {
    "page": "导入与整理节点来源",
    "title": "筛选去重与改名",
    "url": "nodes.html#filter-rename",
    "text": "自动去重与清理包含剩余、到期、官网、流量等广告伪节点，支持地区多选、包含/排除关键词、剥离后缀 strip、统一命名模板与家宽标记。"
  },
  {
    "page": "导入与整理节点来源",
    "title": "节点浏览与链式代理",
    "url": "nodes.html#browser-and-chains",
    "text": "支持按名称、原始名称、地区、来源、协议与延迟排序筛选，并在链式代理中设定前置入口与海外落地出口。"
  },
  {
    "page": "排查节点可用性与健康测速",
    "title": "四种测速方式对比",
    "url": "health.html#probe-methods",
    "text": "选择真连接延迟（urltest）、HTTPS 延迟、TCPing 或 ICMP Ping；支持固定 SHA-256 证书指纹（certificate_sha256）测速，容器内置独立 sing-box-pin 校验服务器叶证书，校验失败不退回跳过验证，本机可通过 SING_BOX_PIN_BIN 指定路径。"
  },
  {
    "page": "排查节点可用性与健康测速",
    "title": "定时测速与排除",
    "url": "health.html#scheduled-and-exclusions",
    "text": "定时测速周期更新延迟但绝不擅自删节点；支持一键按状态或延迟阈值批量排除慢节点与失效节点并随时恢复。"
  },
  {
    "page": "制定分流策略、大陆直连与策略组顺序",
    "title": "策略组与导出顺序",
    "url": "rules.html#groups-and-order",
    "text": "配置 select、url-test、fallback、smart 智能优选、subnet 五类策略组并拖拽排序，卡片聚合最优延迟与规则引用数。"
  },
  {
    "page": "制定分流策略、大陆直连与策略组顺序",
    "title": "规则集与兼容诊断",
    "url": "rules.html#rules-and-sources",
    "text": "自上而下第一条命中，外部重写路由优先；0.4.71 重做分流编辑器，支持行式粘贴多行 HTTPS 外部链接与加减行操作；支持一键更新（仅刷新已启用远程规则）、默认 48 小时与跟随全局周期、Fake-IP 兼容与跨客户端兼容诊断。"
  },
  {
    "page": "制定分流策略、大陆直连与策略组顺序",
    "title": "大陆直连与匹配测试",
    "url": "rules.html#mainland-and-match",
    "text": "中国大陆直连弹窗按域名直连优先、微信在广告拦截之前、大陆 IP 段兜底安全顺序插入，内置腾讯域名抽查与即时匹配测试。"
  },
  {
    "page": "配置重写与脚本并安全刷新",
    "title": "本地重写与外部订阅",
    "url": "scripts.html#local-and-feed",
    "text": "四类本地重写动作与外部模块/插件订阅，0.4.71 重做重写编辑器支持行式链接输入与多行粘贴；支持一键更新、默认 24 小时与跟随全局周期、遇虚拟 IP 开启并重试启用 Fake-IP 兼容。"
  },
  {
    "page": "配置重写与脚本并安全刷新",
    "title": "安全预检与锁定",
    "url": "scripts.html#safety-lock",
    "text": "预检解析 hostname 解密列表与数量上限，支持逐条勾选锁定（Selection）防止上游擅自放行未审条目，拉取异常自动保留旧缓存。"
  },
  {
    "page": "生成多客户端订阅与组合配置",
    "title": "订阅组合与脚本",
    "url": "clients.html#collections-and-js",
    "text": "按设备新建订阅组合筛选节点范围，并在隔离沙箱编写纯函数 operator(proxies) JS 脚本二次加工节点列表。"
  },
  {
    "page": "生成多客户端订阅与组合配置",
    "title": "图标库与多端交付",
    "url": "clients.html#icons-and-clients",
    "text": "为 Surge、Stash、Loon、Quantumult X、Shadowrocket（小火箭）、Mihomo 与 sing-box 输出原生配置；0.4.71–0.4.72 改进多客户端 TLS、ECH 与 Hysteria 2 兼容，小火箭节点订阅支持带 ECH 的 VLESS 与带宽参数并增强原生 .conf 配置，提供 Shadowrocket（Base64）格式、隐私二维码遮罩与 /g/ 图标库。"
  },
  {
    "page": "配置 MITM 证书、外网发布与访问审计",
    "title": "MITM 证书与设备绑定",
    "url": "security.html#certificates",
    "text": "使用 CHILLSAIL_CERTIFICATE_KEY 对 /data/certificates.enc 独立 AES-256-GCM 加密托管并按设备绑定，普通共享链接绝不含 CA 私钥，支持独立撤销。"
  },
  {
    "page": "配置 MITM 证书、外网发布与访问审计",
    "title": "外网发布与访问审计",
    "url": "security.html#publishing-and-log",
    "text": "访问记录审计、开启外网前必须改密、HTTPS 反向代理要点、X-ChillSail 与 X-ChillSail-Check 请求头，以及 Fake-IP 兼容开关与边界。"
  },
  {
    "page": "配置 MITM 证书、外网发布与访问审计",
    "title": "旧版反代兼容说明",
    "url": "security.html#legacy-proxy-note",
    "text": "从早期双端口 4386 或 LanBridge 旧部署平滑升级至 4388 的反代兼容与旧环境变量说明。"
  },
  {
    "page": "高级自定义、个人配置与历史回滚",
    "title": "基础配置与原生覆写",
    "url": "maintenance.html#profile-and-custom",
    "text": "统一调整全局自定义 DNS、IPv6、局域网直连、自动测速间隔、TUN 与客户端专属配置，支持证书冲突拦截与 Mihomo 外部控制独立下发。"
  },
  {
    "page": "高级自定义、个人配置与历史回滚",
    "title": "变更历史与回滚",
    "url": "maintenance.html#history-restore",
    "text": "自动保留最近 15 次手动修改快照并按时间戳一键回滚，订阅源与 MITM 证书库保持不变。"
  },
  {
    "page": "高级自定义、个人配置与历史回滚",
    "title": "旧版升级与迁移",
    "url": "maintenance.html#legacy-upgrade",
    "text": "从旧版升级到 0.4.72 注意要点（保留原数据目录/命名卷不覆盖、内置升级说明与「概览」版本回看弹窗、全局更新周期、小火箭用原链接刷新与刷新曾跳过节点订阅源），严禁执行 docker compose down -v。"
  }
];
