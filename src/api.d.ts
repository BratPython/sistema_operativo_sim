// src/api.d.ts

// Define la forma de nuestra API de Electron
export interface IElectronAPI {
  getFiles: () => string[];
  openFileAsBase64: (filename: string) => string | null;
  savePhoto: (dataUrl: string, filename: string) => boolean;
  getMusicFiles: () => string[];
  openMusicFileAsBase64: (filename: string) => string | null;
  deleteFile: (filename: string) => boolean;
}
// Expone esta API a la ventana global
declare global {
  interface Window {
    api: IElectronAPI;
  }
}
