const { app, BrowserWindow, protocol, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// نقدّم index.html عبر عنوان داخلي آمن حتى تعمل قاعدة البيانات والتشفير كما في المتصفح
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

if (!app.requestSingleInstanceLock()) app.quit();

let win;
const external = /^(https?|tel|mailto):/;

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 600,
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#17151b', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadURL('app://easytrack/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (external.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) { e.preventDefault(); if (external.test(url)) shell.openExternal(url); }
  });
}

app.whenReady().then(() => {
  protocol.handle('app', () => new Response(fs.readFileSync(path.join(__dirname, 'index.html')), { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
