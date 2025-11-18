const { app, BrowserWindow } = require('electron');
const path = require('path');

// Detecta si estamos en modo de desarrollo (para cargar la URL de Vite)
const isDev = process.env.NODE_ENV !== 'production';

function createWindow() {
  // Crea la ventana del navegador.
  const win = new BrowserWindow({
    width: 400, // Ancho típico de un teléfono
    height: 800, // Alto típico de un teléfono
    webPreferences: {
    preload: path.join(__dirname, 'preload.cjs'),
    "webviewTag": true,
    contextIsolation: true,
    sandbox: false,
    plugins: true
    },
  });

  // Carga la app de React
  if (isDev) {
    // En desarrollo, carga el servidor de Vite
    win.loadURL('http://localhost:5173'); 
    win.webContents.openDevTools();
    // Abre las herramientas de desarrollador (opcional)
    // win.webContents.openDevTools();
  } else {
    // En producción, carga el archivo HTML compilado
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

// Cierra la app cuando todas las ventanas se cierran (excepto en macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});