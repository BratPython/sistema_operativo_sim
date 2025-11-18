// src/components/GalleryApp.tsx
import React, { useState, useEffect } from 'react';
import { GalleryThumbnail } from './GalleryThumbnail';
import './GalleryApp.css'; 

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

export function GalleryApp() {
  const [imageFiles, setImageFiles] = useState<string[]>([]);
  const [viewingImage, setViewingImage] = useState<{ filename: string, data: string } | null>(null);

  useEffect(() => {
    const allFiles = window.api.getFiles();
    const images = allFiles.filter(file => {
      const ext = file.substring(file.lastIndexOf('.')).toLowerCase();
      return IMAGE_EXTENSIONS.includes(ext);
    });
    images.reverse(); 
    setImageFiles(images);
  }, []); 

  const handleThumbnailClick = (filename: string, imageData: string) => {
    setViewingImage({ filename: filename, data: imageData });
  };

  const handleDelete = () => {
    if (!viewingImage) return; 
    const success = window.api.deleteFile(viewingImage.filename);
    if (success) {
      setImageFiles(prevFiles =>
        prevFiles.filter(file => file !== viewingImage.filename)
      );
      setViewingImage(null);
    } else {
      alert("Error: No se pudo eliminar la foto.");
    }
  };

  return (
    <div className="gallery-app">
      <header className="gallery-header">
        <h2>Galería</h2>
      </header>

      <main className="image-grid">
        {imageFiles.length === 0 ? (
          <p className="empty-message">No hay fotos.</p>
        ) : (
          imageFiles.map(filename => (
            <GalleryThumbnail 
              key={filename} 
              filename={filename} 
              onClick={handleThumbnailClick} 
            />
          ))
        )}
      </main>

      {/* --- Visor de Imágenes (Modal) --- */}
      {viewingImage && (
        <div className="image-viewer-overlay" onClick={() => setViewingImage(null)}>
          
          <button className="close-viewer-btn" onClick={() => setViewingImage(null)}>
            X
          </button>

          {/* --- CÓDIGO DE BOTÓN SÚPER-SIMPLIFICADO --- */}
          {/* Es un <div> que sabemos que funciona */}
          <div 
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            // Estilos súper simples, imposibles de fallar
            style={{
              position: 'absolute',
              bottom: '30px',
              left: '100px', // Lo muevo de lugar para que no dependa de 'transform'
              backgroundColor: '#e74c3c',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '20px',
              zIndex: 9999,
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }} 
          >
            Eliminar
          </div>
          
          <img 
            src={viewingImage.data}
            alt="Visor de imagen" 
            className="viewer-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}