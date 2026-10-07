/* eslint global-require: off, no-console: off, promise/always-return: off */

/**
 * This module executes inside of Electron's main process. You can start
 * Electron renderer process from here and communicate with the other processes
 * through IPC.
 *
 * When running `npm run build` or `npm run build:main`, this file is compiled to
 * `./src/main.js` using webpack. This gives us some performance wins.
 */
import path from 'path';
import { app, BrowserWindow, shell, ipcMain } from 'electron';
import { autoUpdater } from 'electron-updater';
import log from 'electron-log';
import MenuBuilder from './menu';
import { resolveHtmlPath } from './util';
import { registerGenericIPCHandlers } from './ipcHandlers/generic';
import { registerMysqlIPCHandlers } from './ipcHandlers/mysql';

// Guardar errores del proceso principal
log.transports.file.level = 'info';

process.on('uncaughtException', (error) => {
  log.error('UNCAUGHT EXCEPTION:', error);
});

process.on('unhandledRejection', (reason) => {
  log.error('UNHANDLED REJECTION:', reason);
});

class AppUpdater {
  constructor() {
    log.transports.file.level = 'info';
    autoUpdater.logger = log;
    autoUpdater.checkForUpdatesAndNotify();
  }
}

let mainWindow: BrowserWindow | null = null;
let splash: BrowserWindow | null = null;

registerGenericIPCHandlers();
registerMysqlIPCHandlers();

if (process.env.NODE_ENV === 'production') {
  const sourceMapSupport = require('source-map-support');
  sourceMapSupport.install();
}

const isDebug =
  process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true';

if (isDebug) {
  require('electron-debug').default();
}

const installExtensions = async () => {
  const installer = require('electron-devtools-installer');
  const forceDownload = !!process.env.UPGRADE_EXTENSIONS;
  const extensions = ['REACT_DEVELOPER_TOOLS'];

  return installer
    .default(
      extensions.map((name) => installer[name]),
      forceDownload,
    )
    .catch(console.log);
};

const createWindow = async () => {
  if (isDebug) {
    await installExtensions();
  }

  const RESOURCES_PATH = app.isPackaged
    ? path.join(process.resourcesPath, 'assets')
    : path.join(__dirname, '../../assets');

  const getAssetPath = (...paths: string[]): string => {
    return path.join(RESOURCES_PATH, ...paths);
  };

  splash = new BrowserWindow({
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    width: 600,
    height: 350,
  });

  splash.loadFile(getAssetPath('splash.html'));

  mainWindow = new BrowserWindow({
    show: false,
    fullscreenable: true,
    autoHideMenuBar: true,
    alwaysOnTop: true,
    width: 1024,
    height: 728,
    icon: getAssetPath('optica-josu-logo.png'),
    webPreferences: {
      preload: app.isPackaged
        ? path.join(__dirname, 'preload.js')
        : path.join(__dirname, '../../.erb/dll/preload.js'),
    },
  });

  // Detectar errores/crash de React
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    log.error('RENDERER PROCESS GONE:', details);
  });

  // Guardar console.error / console.warn de React
  mainWindow.webContents.on(
    'console-message',
    (_event, level, message, line, sourceId) => {
      if (level >= 2) {
        log.error(
          `[Renderer] ${message} (${sourceId}:${line})`,
        );
      }
    },
  );

  mainWindow.loadURL(resolveHtmlPath('index.html'));

  mainWindow.on('ready-to-show', () => {
    if (!mainWindow) {
      throw new Error('"mainWindow" is not defined');
    }

    splash?.close();
    mainWindow.show();
    mainWindow.setAlwaysOnTop(false);
    mainWindow.maximize();

    splash = null;
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const menuBuilder = new MenuBuilder(mainWindow);
  menuBuilder.buildMenu();

  // Open urls in the user's browser
  mainWindow.webContents.setWindowOpenHandler((edata) => {
    shell.openExternal(edata.url);
    return { action: 'deny' };
  });

  // Remove this if your app does not use auto updates
  // eslint-disable-next-line
  new AppUpdater();
};

/**
 * Add event listeners...
 */

app.on('window-all-closed', () => {
  // Respect the OSX convention of having the application in memory even
  // after all windows have been closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app
  .whenReady()
  .then(() => {
    createWindow();
    app.on('activate', () => {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (mainWindow === null) createWindow();
    });
  })
  // Guardar errores de inicialización
  .catch((error) => {
    log.error('APP INITIALIZATION ERROR:', error);
  });
