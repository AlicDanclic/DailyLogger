# DailyLogger (工作日志系统)

**DailyLogger** 是一款基于 Electron 构建的桌面端个人习惯追踪与工作日志系统。

它专为追求**数据隐私**与**便携性**的用户设计。所有数据均存储在本地，无需联网，且支持“便携模式”（数据跟随程序移动），非常适合放在 U 盘或移动硬盘中使用。

*(建议在此处替换为你的软件实际运行截图)*

## ✨ 核心特性

- **🛡️ 数据隐私优先**：所有数据以 JSON 格式存储在本地，完全离线运行，无任何云端上传。
- **📂 便携式设计 (Portable)**：
  - **开发模式**：数据存储在项目根目录 `./data`。
  - **打包模式**：数据自动存储在 `.exe` 同级目录下的 `./data` 文件夹中，支持随身携带。
- **📝 严格的打卡机制**：
  - **普通任务**：完成后必须填写“完成报告/心得”。
  - **计时任务**：完成后需记录具体的“开始时间”与“结束时间”。
  - **未完成归档**：当日未完成的任务，强制要求填写“情况说明”后方可归档。
- **📊 数据可视化**：
  - **周趋势图**：直观展示近 7 天的完成与未完成对比。
  - **活跃热力图**：类似 GitHub Contribution 的 90 天打卡热力图。
- **🎨 现代化 UI**：基于 Tailwind CSS 设计，清爽、专业、无干扰。

## 🚀 下载与安装

请前往 [Releases](https://www.google.com/search?q=../../releases) 页面下载最新版本的安装包。

- **便携版 (推荐)**: 下载 `DailyLogger-x.x.x.exe` (直接运行，免安装)。
- **安装版**: 下载 `DailyLogger Setup x.x.x.exe`。

## 🛠️ 本地开发指南

如果你想自己修改代码或编译，请按以下步骤操作。

### 环境要求

- [Node.js](https://www.google.com/search?q=https://nodejs.org/) (建议 v16 或更高版本)
- npm (随 Node.js 安装)

### 1. 克隆项目

```
git clone git@github.com:AlicDanclic/DailyLogger.git
cd DailyLogger
```

### 2. 安装依赖

```
npm install
```

### 3. 启动开发环境

```
npm start
```

### 4. 打包构建 (生成 .exe)

我们使用 `electron-builder` 进行打包。

```
# 生成 Windows 可执行文件
npm run dist
```

打包完成后，文件位于 `dist/` 目录下。

## 📂 数据存储说明

本项目采用文件系统直接读写的方式存储数据，方便用户备份与迁移。

**文件结构如下：**

```
DailyLogger/             <-- 程序根目录
├── DailyLogger.exe      <-- 主程序
└── data/                <-- [自动生成] 数据存储目录
    ├── tasks_config.json        <-- 任务列表配置
    ├── 2023-10-27/              <-- 按日期归档的日志
    │   └── task.json
    ├── 2023-10-28/
    │   └── task.json
    └── ...
```