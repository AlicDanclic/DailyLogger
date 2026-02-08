const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getTasks: () => ipcRenderer.invoke('get-tasks'),
  saveTasks: (tasks) => ipcRenderer.invoke('save-tasks', tasks),
  getTodayLogs: () => ipcRenderer.invoke('get-today-logs'),
  saveLog: (taskId, logData) => ipcRenderer.invoke('save-log', { taskId, logData }),
  getStats: () => ipcRenderer.invoke('get-stats')
});