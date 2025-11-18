// src/App.tsx
import { useState } from 'react';
import './App.css';

// Importa todos los componentes de tus apps
import { CameraApp } from './components/CameraApp';
import { FilesApp } from './components/FilesApp';
import { GalleryApp } from './components/GalleryApp';
import { MusicApp } from './components/MusicApp'; // <-- Asegúrate de que esto se importa
import { GlobalNav } from './components/GlobalNav';

function App() {
  const [currentApp, setCurrentApp] = useState<string | null>(null);

  // Función limpia para volver al inicio
  const goToHome = () => {
    setCurrentApp(null);
  };

  // Función limpia para abrir una app
  const openApp = (appName: string) => {
    setCurrentApp(appName);
  };

  return (
    <div className="phone-simulator">
      
      <div className="screen-content">

        {/* --- Pantalla de Inicio (visible solo si no hay app abierta) --- */}
        {currentApp === null && (
          <>
            <header className="status-bar">
              <div className="time">9:41</div>
              <div className="icons">
                <span>📶</span>
                <span>5G</span>
                <span>🔋</span>
              </div>
            </header>

            <main className="home-screen">
              <div className="app-icon" onClick={() => openApp('camera')}>
                <span>📷</span>
                <label>Cámara</label>
              </div>
              <div className="app-icon" onClick={() => openApp('gallery')}>
                <span>🖼️</span>
                <label>Galería</label>
              </div>
              <div className="app-icon" onClick={() => openApp('files')}>
                <span>📁</span>
                <label>Archivos</label>
              </div>
              <div className="app-icon">
                <span>⚙️</span>
                <label>Ajustes</label>
              </div>
              {/* ... otros iconos ... */}
            </main>

            <footer className="dock">
              <div className="app-icon">
                <span>📞</span>
              </div>
              <div className="app-icon">
                <span>💬</span>
              </div>
              
              {/* ¡AQUÍ ESTÁ LA LLAMADA! */}
              <div className="app-icon" onClick={() => openApp('music')}>
                <span>🎵</span>
              </div>
            </footer>
          </>
        )}

        {/* --- Apps Abiertas (se renderizan encima de todo) --- */}
        {currentApp === 'camera' && <CameraApp onClose={goToHome} />}
        {currentApp === 'files' && <FilesApp onClose={goToHome} />}
        {currentApp === 'gallery' && <GalleryApp />}
        
        {/* ¡AQUÍ SE RENDERIZA! */}
        {currentApp === 'music' && <MusicApp />}

      </div> {/* <-- Fin de screen-content */}
      
      <GlobalNav onHomeClick={goToHome} />

    </div> // <-- Fin de phone-simulator
  );
}

export default App;