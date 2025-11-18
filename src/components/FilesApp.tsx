// src/components/FilesApp.tsx
import React, { useState, useEffect } from 'react';
import './FilesApp.css'; // Crearemos este archivo de estilos

// --- TypeScript: Definir la API que expusimos ---
// Esto le dice a TypeScript que 'window.api' existe
// y qué funciones tiene.

interface FilesAppProps {
  onClose: () => void; // Función para cerrar la app
}

export function FilesApp({ onClose }: FilesAppProps) {
  // Estado para guardar la lista de archivos
  const [files, setFiles] = useState<string[]>([]);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  // useEffect se ejecuta cuando el componente se monta
  useEffect(() => {
    console.log("Abriendo app de archivos, pidiendo archivos...");
    // ¡Aquí llamamos a la función del "Puente"!
    const fileList = window.api.getFiles();
    setFiles(fileList);
  }, []); // El array vacío significa "ejecutar solo una vez"
    const handleFileClick = (filename: string) => {
  // Lista simple de extensiones de imagen
  const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
  const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();

  if (imageExtensions.includes(ext)) {
    console.log("Abriendo imagen:", filename);
    // Llama al "Puente" para obtener la imagen como Base64
    const imageData = window.api.openFileAsBase64(filename);
    if (imageData) {
      setViewingImage(imageData);
    } else {
      alert("No se pudo cargar la imagen.");
    }
  } else {
    console.log("Este archivo no es una imagen visible:", filename);
  }
};
  return (
  <div className="files-app">
    {/* Cabecera de la App */}
    <header className="files-header">
      <h2>Archivos</h2>
    </header>

    {/* Lista de Archivos */}
    <main className="file-list">
      {files.length === 0 ? (
        <p className="empty-message">
          Carpeta vacía.
          <br />
          Añade archivos en tu PC en:
          <br />
          <strong>Documentos/MySimulatedOS</strong>
        </p>
      ) : (
        files.map((file, index) => (
          // AÑADE EL onClick AQUÍ
          <div 
            key={index} 
            className="file-item" 
            onClick={() => handleFileClick(file)} // <-- AQUÍ
          >
            <span>📄</span>
            <span className="file-name">{file}</span>
          </div>
        ))
      )}
    </main>

    {/* --- AÑADE ESTE BLOQUE COMPLETO --- */}
    {/* Visor de Imágenes (Modal) */}
    {viewingImage && (
      <div className="image-viewer-overlay" onClick={() => setViewingImage(null)}>
        <button className="close-viewer-btn" onClick={() => setViewingImage(null)}>
          X
        </button>
        <img 
          src={viewingImage} 
          alt="Visor de imagen" 
          className="viewer-image"
          // Detener la propagación para que al hacer clic en la imagen no se cierre
          onClick={(e) => e.stopPropagation()} 
        />
      </div>
    )}
    {/* --- FIN DEL BLOQUE A AÑADIR --- */}
  </div>
);
}