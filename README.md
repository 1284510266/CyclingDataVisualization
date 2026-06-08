# IGPSPORT GPS 数据可视化工具

一个纯前端的骑行 GPS 数据可视化 Web 应用，支持解析和分析 IGPSPORT 骑行码表导出的 .FIT / .GPX / .TCX 文件。

> 所有数据解析均在浏览器本地完成，**不会上传任何数据到服务器**。

## 功能演示

### 文件上传

拖放或点击选择 .FIT / .GPX / .TCX 文件即可开始分析。

<p align="center">
  <img src="docs/screenshots/upload-screen.png" width="600" alt="文件上传界面"/>
</p>

### 数据可视化

加载文件后，左侧显示地图轨迹（按速度/心率/海拔着色），右侧显示速度、海拔、心率、踏频、功率、温度六维度图表。地图支持 7 种主题切换，含隐私模式（不显示地理信息，仅保留轨迹）。

<p align="center">
  <img src="docs/screenshots/main-view.png" width="1000" alt="主界面 - 隐私模式"/>
</p>

### 多段选段分析

支持地图多段选择，每段用不同颜色高亮，对比各项指标与全程平均值的差异百分比。

<p align="center">
  <img src="docs/screenshots/segment-select.png" width="1000" alt="多段选段"/>
</p>

### 极值分析

自动将全程分段，按指定属性（速度/心率/海拔等）排序，点击条目即可在地图上高亮对应路段。

<p align="center">
  <img src="docs/screenshots/extreme-analysis.png" width="520" alt="极值分析"/>
</p>

## 核心功能

| 功能 | 说明 |
|------|------|
| 📂 多格式解析 | 支持 .FIT（二进制）、.GPX（XML）、.TCX（XML）三种格式 |
| 🗺️ 7 种地图主题 | 标准、隐私（无地理信息）、卫星、远山黛、涂鸦、幻影黑、极夜蓝 |
| 🎨 轨迹着色 | 按速度/心率/海拔/踏频/功率/温度着色，自动渐变 |
| 📊 六维图表 | 速度、海拔、心率、踏频、功率、温度折线图，悬停同步游标 |
| 🎯 图表选段 | 速度图表下方 Brush 拖拽选择区间 |
| 📍 多段地图选段 | 地图点击选择多个路段，每段独立颜色高亮和统计 |
| 📈 对比分析 | 选段数据 vs 全程平均值，显示差异百分比（绿优红劣） |
| 🔍 极值分析 | 按属性自动分段排序，Top N 快速定位最值路段 |
| ↔️ 同步游标 | 鼠标悬停任意图表，所有图表 + 地图同步显示当前位置 |
| ⚡ 性能优化 | Canvas 渲染 + 懒加载瓦片，缩放平移流畅无卡顿 |

## 技术栈

| 技术 | 用途 |
|------|------|
| React 19 + TypeScript | 前端框架 |
| Vite | 构建工具 |
| Leaflet + react-leaflet | 地图渲染 |
| Recharts | 图表可视化 |
| fast-xml-parser | GPX / TCX XML 解析 |
| fit-file-parser | FIT 二进制格式解析 |

## 项目结构

```
src/
├── types/index.ts                  # TypeScript 类型定义
├── context/AppContext.tsx          # React Context 全局状态
├── hooks/
│   ├── useFileParser.ts           # 文件读取与解析调度
│   └── useSelection.ts            # 选段状态管理（图表/地图）
├── parsers/
│   ├── index.ts                   # 格式路由（按扩展名分发）
│   ├── gpxParser.ts               # GPX 解析器（Haversine 补算速度）
│   ├── tcxParser.ts               # TCX 解析器（处理命名空间前缀）
│   └── fitParser.ts               # FIT 解析器
├── workers/
│   └── fit.worker.ts              # FIT 解析 Web Worker
├── utils/
│   ├── statsCalculator.ts         # 段统计数据计算
│   └── segmentAnalyzer.ts         # 极值分析：分段、排序、Top N
├── components/
│   ├── Layout/MainLayout.tsx      # 页面布局
│   ├── Map/MapView.tsx            # Leaflet 地图（多段高亮）
│   ├── Charts/ChartPanel.tsx      # 六维图表 + Brush 选段
│   └── UI/
│       ├── FileUpload.tsx         # 拖拽上传组件
│       ├── StatsPanel.tsx         # 统计面板（选段/极值/全程）
│       └── Legend.tsx             # 地图颜色图例
├── App.tsx
├── main.tsx
└── index.css
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm / yarn / pnpm

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/your-username/igpsport-gps-viewer.git
cd igpsport-gps-viewer

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

浏览器打开 `http://localhost:5173`，拖入 GPS 数据文件即可使用。

## 数据格式说明

### 支持的文件格式

| 格式 | 类型 | 来源 |
|------|------|------|
| `.fit` | 二进制 | IGPSPORT 码表直接导出 |
| `.gpx` | XML | IGPSPORT 网站/App 导出 |
| `.tcx` | XML | IGPSPORT 网站/App 导出 |

### 解析的数据字段

| 字段 | FIT | GPX | TCX | 说明 |
|------|-----|-----|-----|------|
| GPS 坐标 | ✅ | ✅ | ✅ | 纬度/经度 |
| 时间戳 | ✅ | ✅ | ✅ | UTC 时间 |
| 海拔 | ✅ | ✅ | ✅ | 米 |
| 速度 | ✅ | ⚠️ 自动计算 | ✅ | 米/秒 |
| 心率 | ✅ | ❌ | ✅ | BPM |
| 踏频 | ✅ | ❌ | ⚠️ | RPM |
| 功率 | ✅ | ❌ | ⚠️ | 瓦特 |
| 温度 | ✅ | ❌ | ⚠️ | 摄氏度 |
| 累计距离 | ✅ | ⚠️ 自动计算 | ✅ | 米 |

> ⚠️ GPX 速度通过 Haversine 公式自动计算（两点间距离 / 时间差）。  
> ⚠️ 部分 TCX 设备可能不包含踏频/功率/温度数据。

## 浏览器兼容

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |

## License

MIT
