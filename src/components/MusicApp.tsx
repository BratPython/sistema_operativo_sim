// src/components/MusicApp.tsx
import React, { useState, useEffect, useRef } from 'react';
import './MusicApp.css'; // Importamos los estilos

export function MusicApp() {
  const [tracks, setTracks] = useState<string[]>([]);
  
  // --- ESTADO ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // --- NUEVO ESTADO PARA LA BARRA ---
  const [currentTime, setCurrentTime] = useState(0); // Tiempo actual en segundos
  const [duration, setDuration] = useState(0);     // Duración total en segundos
  
  const audioRef = useRef<HTMLAudioElement>(null);

  // Cargar la lista de canciones al iniciar (sin cambios)
  useEffect(() => {
    try {
      if (!window.api || !window.api.getMusicFiles) {
        throw new Error("¡window.api.getMusicFiles no existe! El Preload script falló.");
      }
      const files = window.api.getMusicFiles();
      setTracks(files);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Un error desconocido ocurrió.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // --- LÓGICA DEL REPRODUCTOR ---

  const playTrack = (index: number) => {
    if (index < 0 || index >= tracks.length) {
      setIsPlaying(false);
      setCurrentTrackIndex(null);
      setCurrentTime(0);
      setDuration(0);
      if (audioRef.current) audioRef.current.src = "";
      return;
    }

    setIsLoading(true);
    setCurrentTrackIndex(index);
    
    const filename = tracks[index];
    const dataUrl = window.api.openMusicFileAsBase64(filename);

    if (dataUrl && audioRef.current) {
      audioRef.current.src = dataUrl;
      // .play() y setIsLoading(false) se manejan en 'onLoadedData'
    } else {
      alert("Error: No se pudo cargar la canción.");
      setIsLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (currentTrackIndex === null) {
      if (tracks.length > 0) playTrack(0);
      return;
    }
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
  };

  const playPrevious = () => {
    if (currentTrackIndex === null) return;
    const prevIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    playTrack(prevIndex);
  };

  const playNext = () => {
    if (currentTrackIndex === null) {
      if (tracks.length > 0) playTrack(0);
      return;
    }
    const nextIndex = (currentTrackIndex + 1) % tracks.length;
    playTrack(nextIndex);
  };

  // --- NUEVA FUNCIÓN PARA LA BARRA ---
  /**
   * Se activa cuando el usuario arrastra el deslizador
   */
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = Number(e.target.value);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // --- NUEVA FUNCIÓN HELPER ---
  /**
   * Convierte segundos (ej: 125) a un string "m:ss" (ej: "2:05")
   */
  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const formatTrackName = (filename: string) => {
    return filename
      .replace('.mp3', '')
      .replace(/_/g, ' ');
  };

  const currentTrackName = 
    currentTrackIndex !== null 
    ? formatTrackName(tracks[currentTrackIndex]) 
    : "Selecciona una canción";

  return (
    <div className="music-app">
      <header className="music-header">
        <h2>Música</h2>
      </header>
      
      <main className="track-list">
        {/* ... (Tu lógica de error/carga/vacío) ... */}
        {!error && !isLoading && tracks.map((track, index) => (
          <button 
            key={track} 
            className={`track-item ${index === currentTrackIndex ? 'playing' : ''}`}
            onClick={() => playTrack(index)}
          >
            🎵 {formatTrackName(track)}
          </button>
        ))}
      </main>

      {/* --- REPRODUCTOR ACTUALIZADO --- */}
      <footer className="music-player-controls">
        
        <div className="track-info">
          {isLoading ? "Cargando..." : currentTrackName}
        </div>

        {/* --- NUEVA BARRA DE PROGRESO --- */}
        <div className="progress-bar-container">
          <span className="time-display">{formatTime(currentTime)}</span>
          <input
            type="range"
            className="progress-slider"
            min={0}
            max={duration || 0} // Si la duración es 0, max es 0
            value={currentTime}
            onChange={handleSeek}
            disabled={tracks.length === 0} // Deshabilita si no hay canciones
          />
          <span className="time-display">{formatTime(duration)}</span>
        </div>
        {/* --- FIN DE LA BARRA --- */}

        <div className="control-buttons">
          <button className="control-btn" onClick={playPrevious} disabled={tracks.length === 0}>
            ⏮
          </button>
          <button className="control-btn play-pause" onClick={togglePlayPause} disabled={tracks.length === 0}>
            {isPlaying ? <span className="icon-pause"></span> : <span className="icon-play"></span>}
          </button>
          <button className="control-btn" onClick={playNext} disabled={tracks.length === 0}>
            ⏭
          </button>
        </div>

        {/* --- REPRODUCTOR DE AUDIO OCULTO CON NUEVOS EVENTOS --- */}
        <audio 
          ref={audioRef}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={playNext}
          
          // --- EVENTOS NUEVOS ---
          // Se dispara cuando la data (duración) está lista
          onLoadedMetadata={() => {
            if (audioRef.current) {
              setDuration(audioRef.current.duration);
            }
          }}
          // Se dispara ~4 veces por segundo mientras se reproduce
          onTimeUpdate={() => {
            if (audioRef.current) {
              setCurrentTime(audioRef.current.currentTime);
            }
          }}
          // --- FIN DE EVENTOS NUEVOS ---

          onLoadedData={() => {
            audioRef.current?.play();
            setIsLoading(false);
          }}
        />
      </footer>
    </div>
  );
}