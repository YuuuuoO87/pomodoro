// ============================================================
// Electron 主进程入口文件
// 功能：创建一个番茄钟桌面应用，支持系统托盘最小化到后台
// ============================================================

// 从 Electron 中解构所需的模块：
//   app        - 控制应用生命周期的核心模块
//   BrowserWindow - 创建和管理应用窗口
//   Tray       - 系统托盘图标（Windows 右下角 / macOS 菜单栏右侧）
//   Menu       - 创建原生菜单（用于托盘右键菜单）
//   nativeImage - 创建原生图标对象
const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;   // 主窗口实例引用
let tray = null;  // 托盘图标实例引用

/**
 * 创建并显示主窗口
 * 窗口尺寸固定为 480×640（竖屏手机比例），不可调整大小
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,        // 窗口宽度（像素）
    height: 640,       // 窗口高度（像素）
    resizable: false,  // 禁止拖拽调整窗口大小
    title: '番茄钟',    // 窗口标题
    webPreferences: {
      nodeIntegration: false,  // 禁用 Node.js 集成 —— 防止渲染进程直接访问 Node API，提高安全性
      contextIsolation: true   // 启用上下文隔离 —— 将渲染进程的 JS 环境与 Electron API 隔离开
    }
  });

  // 加载番茄钟的 HTML 页面
  mainWindow.loadFile('pomodoro.html');

  // 隐藏窗口菜单栏（Windows/Linux 上默认显示的 File/Edit/View 等菜单）
  mainWindow.setMenuBarVisibility(false);

  // 窗口销毁时清空引用，避免悬空指针
  mainWindow.on('destroyed', () => {
    mainWindow = null;
  });

  // 监听窗口关闭事件
  // 行为：如果托盘存在，则不真正关闭窗口，只是隐藏到后台
  // 这样用户点击关闭按钮时应用会最小化到托盘而不是退出
  mainWindow.on('close', (e) => {
    if (tray) {
      e.preventDefault();  // 阻止默认的关闭行为（即销毁窗口）
      mainWindow.hide();   // 隐藏窗口而不是关闭
    }
  });
}

// ---- 应用生命周期事件 ----

// 当 Electron 完成初始化并准备好创建窗口时，调用 createWindow
app.whenReady().then(createWindow);

// 当所有窗口都被关闭时触发
// macOS（darwin）的习惯是点击关闭按钮后应用继续运行，所以只对其他平台执行退出
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// macOS 独有事件：点击 Dock 栏图标时触发
// 如果此时没有任何窗口存在，则重新创建一个
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
