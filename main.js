const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// --- 核心修改：数据存储路径配置 ---

// 1. 定义数据根目录
let DATA_ROOT;

// 2. 判断运行环境
if (app.isPackaged) {
  // 【打包后 (.exe)】：数据保存在 .exe 所在的同级目录下
  // 例如：D:\MyTools\DailyLogger.exe -> D:\MyTools\data
  DATA_ROOT = path.join(path.dirname(app.getPath('exe')), 'data');
} else {
  // 【开发中 (npm start)】：数据保存在项目根目录下
  // 这样你写代码测试时，数据文件比较好找
  DATA_ROOT = path.join(__dirname, 'data');
}

const TASKS_FILE = path.join(DATA_ROOT, 'tasks_config.json');

// --- 辅助函数 ---

// 确保目录存在
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// 获取今日日期字符串 YYYY-MM-DD
function getTodayStr() {
  const d = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    autoHideMenuBar: true, // 隐藏顶部菜单栏，看起来更像原生应用
    icon: path.join(__dirname, 'icon.png') // 如果你有图标的话
  });

  win.loadFile('index.html');
}

// --- 应用生命周期 ---

app.whenReady().then(() => {
  // 启动时先确保 data 目录存在
  ensureDir(DATA_ROOT);
  
  // 初始化任务配置文件
  if (!fs.existsSync(TASKS_FILE)) {
    fs.writeFileSync(TASKS_FILE, JSON.stringify([], null, 2));
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// --- IPC 接口：后端逻辑 ---

// 1. 获取所有任务
ipcMain.handle('get-tasks', async () => {
  try {
    if (fs.existsSync(TASKS_FILE)) {
      const data = fs.readFileSync(TASKS_FILE, 'utf-8');
      return JSON.parse(data);
    }
    return [];
  } catch (e) {
    console.error('读取任务失败:', e);
    return [];
  }
});

// 2. 保存任务配置
ipcMain.handle('save-tasks', async (event, tasks) => {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
    return { success: true };
  } catch (e) {
    console.error('保存任务失败:', e);
    return { success: false, error: e.message };
  }
});

// 3. 获取今日日志
ipcMain.handle('get-today-logs', async () => {
  const today = getTodayStr();
  const logDir = path.join(DATA_ROOT, today);
  const logFile = path.join(logDir, 'task.json');

  if (fs.existsSync(logFile)) {
    try {
      return JSON.parse(fs.readFileSync(logFile, 'utf-8'));
    } catch (e) {
      return {};
    }
  }
  return {};
});

// 4. 提交打卡
ipcMain.handle('save-log', async (event, { taskId, logData }) => {
  const today = getTodayStr();
  const logDir = path.join(DATA_ROOT, today);
  ensureDir(logDir); // 自动创建 ./data/YYYY-MM-DD
  
  const logFile = path.join(logDir, 'task.json');
  
  let currentLogs = {};
  if (fs.existsSync(logFile)) {
    try {
      currentLogs = JSON.parse(fs.readFileSync(logFile, 'utf-8'));
    } catch (e) {
      currentLogs = {};
    }
  }
  
  currentLogs[taskId] = logData;
  
  fs.writeFileSync(logFile, JSON.stringify(currentLogs, null, 2));
  return { success: true };
});

// 5. 获取历史统计数据 (扫描 ./data 下的所有文件夹)
ipcMain.handle('get-stats', async () => {
  const history = {};
  
  if (!fs.existsSync(DATA_ROOT)) return history;

  const files = fs.readdirSync(DATA_ROOT);
  
  for (const file of files) {
    // 校验文件夹名是否为日期格式 YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(file)) {
      const logPath = path.join(DATA_ROOT, file, 'task.json');
      if (fs.existsSync(logPath)) {
        try {
          history[file] = JSON.parse(fs.readFileSync(logPath, 'utf-8'));
        } catch(e) { /* ignore bad files */ }
      }
    }
  }
  return history;
});