
import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Financas AI",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Tenta carregar a build final. Se não existir, carrega o servidor local.
  const indexPadrao = path.join(__dirname, 'dist', 'index.html');
  
  // Se você já rodou 'npm run build', ele usará o arquivo local
  // Caso contrário, ele tentará o localhost do Vite
  win.loadFile(indexPadrao).catch(() => {
    win.loadURL('http://localhost:5173');
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
