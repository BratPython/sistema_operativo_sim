// electron/preload.cjs

// 1. TODAS LAS IMPORTACIONES PRIMERO
const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');

// 2. DEFINICIÓN DE CONSTANTES
const docsPath = path.join(os.homedir(), 'Documents');
const SIM_OS_PATH = path.join(docsPath, 'MySimulatedOS');
const MUSIC_PATH = path.join(SIM_OS_PATH, 'Music');

// 3. ASEGURAR QUE LA CARPETA EXISTA
if (!fs.existsSync(SIM_OS_PATH)) {
  fs.mkdirSync(SIM_OS_PATH, { recursive: true });
}
if (!fs.existsSync(MUSIC_PATH)) {
  fs.mkdirSync(MUSIC_PATH, { recursive: true });
}

// 4. FUNCIONES HELPER (DESPUÉS DE DEFINIR CONSTANTES)
/** Helper para obtener el MimeType basado en la extensión */
function getMimeType(filename) {
  // 'path' ya está definido arriba
  const ext = path.extname(filename).toLowerCase(); 
  switch (ext) {
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.gif': return 'image/gif';
    case '.webp': return 'image/webp';
    default: return 'application/octet-stream';
  }
}

// 5. EL PUENTE (CONTEXT BRIDGE) AL FINAL
contextBridge.exposeInMainWorld('api', {
  
  /**
   * Lee todos los archivos del directorio simulado
   */
  getFiles: () => {
    try {
      // 'fs' y 'SIM_OS_PATH' ya están definidos
      const files = fs.readdirSync(SIM_OS_PATH); 
      return files;
    } catch (err) {
      console.error("Error al leer los archivos:", err);
      return [];
    }
  },

  /**
   * Lee un archivo y lo devuelve como un string Data-URL (Base64)
   */
  openFileAsBase64: (filename) => {
    try {
      // 'path', 'SIM_OS_PATH', 'getMimeType', 'fs' ya están definidos
      const fullPath = path.join(SIM_OS_PATH, filename);
      const mimeType = getMimeType(filename);
      
      const data = fs.readFileSync(fullPath);
      const base64 = data.toString('base64');
      
      return `data:${mimeType};base64,${base64}`;

    } catch (err) {
      console.error(`Error al leer el archivo ${filename}:`, err);
      return null;
    }
  },

  savePhoto: (dataUrl, filename) => {
    try {
      // 1. Quita el prefijo "data:image/jpeg;base64,"
      const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, "");
      
      // 2. Convierte el texto Base64 a un buffer binario
      const buffer = Buffer.from(base64Data, 'base64');
      
      // 3. Define la ruta completa donde se guardará
      const fullPath = path.join(SIM_OS_PATH, filename);
      
      // 4. Escribe el archivo en el disco
      fs.writeFileSync(fullPath, buffer);
      
      console.log(`Foto guardada: ${fullPath}`);
      return true;
    } catch (err) {
      console.error(`Error al guardar la foto ${filename}:`, err);
      return false;
    }
  },
  getMusicFiles: () => {
    try {
      const files = fs.readdirSync(MUSIC_PATH);
      // Filtra solo por archivos .mp3
      return files.filter(file => file.toLowerCase().endsWith('.mp3'));
    } catch (err) {
      console.error("Error al leer la carpeta de música:", err);
      return [];
    }
  },

  /**
   * Lee un archivo MP3 y lo devuelve como Data-URL (Base64)
   */
  openMusicFileAsBase64: (filename) => {
    try {
      // Importante: Lee desde MUSIC_PATH
      const fullPath = path.join(MUSIC_PATH, filename);

      const data = fs.readFileSync(fullPath);
      const base64 = data.toString('base64');

      // El MimeType para MP3
      return `data:audio/mpeg;base64,${base64}`;

    } catch (err) {
      console.error(`Error al leer el archivo ${filename}:`, err);
      return null;
    }
  },
  deleteFile: (filename) => {
      try {
        // Construimos la ruta al archivo que queremos borrar
        const fullPath = path.join(SIM_OS_PATH, filename);

        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath); // ¡La función de borrado!
          console.log(`Archivo eliminado: ${filename}`);
          return true;
      }
        console.warn(`Intento de borrar archivo no encontrado: ${filename}`);
        return false; // El archivo no existía
    } catch (err) {
        console.error(`Error al eliminar el archivo ${filename}:`, err);
        return false;
    }
  }

});