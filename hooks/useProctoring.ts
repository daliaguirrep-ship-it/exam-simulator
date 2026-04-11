import { useState, useEffect, useRef } from 'react';
import { startAudioMonitoring } from '@/lib/audioMonitor';

export function useProctoring({ 
  onFraudDetected, 
  onNoiseDetected,
  mode = 'libre',
  isDevMode = false
}: { 
  onFraudDetected: (reason: string) => void, 
  onNoiseDetected?: (volume: number) => void,
  mode?: string,
  isDevMode?: boolean
}) {
  const [strikes, setStrikes] = useState(0);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [currentVolume, setCurrentVolume] = useState(0);
  const maxStrikes = 3;
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isDevMode || mode !== 'supervisado') return;

    let cleanupAudio: () => void = () => {};

    // 1. Solicitar permisos de hardware
    const requestHardware = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        setHasPermissions(true);

        // Iniciar monitoreo de audio si hay callback
        if (onNoiseDetected) {
            cleanupAudio = startAudioMonitoring(stream, onNoiseDetected, setCurrentVolume);
        }

      } catch (err) {
        console.error("Permisos denegados o hardware no disponible", err);
        alert("Atención: Para el modo supervisado, debes permitir el acceso a tu cámara y micrófono.");
      }
    };
    requestHardware();

    // 2. Monitoreo de Visibilidad (Change de Pestañas / Minimizar)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setStrikes(prev => {
          const newStrikes = prev + 1;
          if (newStrikes >= maxStrikes) {
            onFraudDetected(`Exceso de salidas de pantalla (${newStrikes} strikes)`);
          } else {
            alert(`¡Advertencia! Has cambiado de pestaña o minimizado el examen. (Strike ${newStrikes}/${maxStrikes}). Al llegar a 3 tu examen será CANCELADO automáticamente.`);
          }
          return newStrikes;
        });
      }
    };

    // 3. Monitorear Salida de Pantalla Completa
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        // You could also count this as a strike:
        alert("Advertencia: Asegúrate de mantener la ventana maximizada y evitar ventanas sobrepuestas para prevenir alertas.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      cleanupAudio();
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [mode, isDevMode, onFraudDetected, onNoiseDetected]);

  const requestFullScreen = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(err => {
         console.warn("Fullscreen API is not supported or was blocked by the browser.", err);
      });
    }
  };

  return { strikes, hasPermissions, requestFullScreen, streamRef, currentVolume };
}
