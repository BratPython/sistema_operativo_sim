// src/components/CameraApp.tsx
import React, { useEffect, useRef, useState } from 'react';
import './CameraApp.css'; // Asegúrate de importar los estilos

interface CameraAppProps {
  onClose: () => void;
}

export function CameraApp({ onClose }: CameraAppProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Ref para el canvas oculto que usaremos para tomar la foto
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Estado para el efecto "flash"
  const [isFlashing, setIsFlashing] = useState(false);

  // --- Carga de la cámara (igual que antes) ---
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true,
          audio: false
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error al acceder a la cámara:", err);
        onClose();
      }
    }
    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [onClose]);

  // --- ¡NUEVA FUNCIÓN DE CAPTURA! ---
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) {
      return;
    }

    // 1. Activa el flash
    setIsFlashing(true);
    
    const video = videoRef.current;
    const canvas = canvasRef.current;

    // 2. Ajusta el tamaño del canvas al del video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // 3. "Dibuja" el fotograma actual del video en el canvas
    canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    // 4. Convierte el dibujo del canvas a un string Base64 (formato JPEG)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9); // 90% calidad

    // 5. Crea un nombre de archivo único
    const filename = `IMG_${Date.now()}.jpg`;

    // 6. Llama al "Puente" para guardar el archivo
    const success = window.api.savePhoto(dataUrl, filename);
    if (!success) {
      alert("Error al guardar la foto.");
    }
  };

  return (
    // Añadimos la clase 'flashing' cuando isFlashing es true
    <div className={`camera-app ${isFlashing ? 'flashing' : ''}`}
         // Resetea el estado del flash cuando termina la animación
         onAnimationEnd={() => setIsFlashing(false)}
    >
      <video ref={videoRef} autoPlay playsInline className="camera-feed" />

      {/* Botón de captura (Shutter) */}
      <div className="camera-controls">
        <button className="shutter-button" onClick={handleCapture} />
      </div>

      {/* Canvas oculto. Aquí es donde realmente se toma la foto */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}