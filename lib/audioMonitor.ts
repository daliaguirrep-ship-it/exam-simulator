export function startAudioMonitoring(stream: MediaStream, onNoiseDetected: (volume: number) => void, onVolumeTick?: (volume: number) => void) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
        console.warn('Web Audio API not supported in this browser.');
        return () => {};
    }

    const audioContext = new AudioContextClass();
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(stream);
    
    microphone.connect(analyser);
    analyser.fftSize = 256;
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const NOISE_THRESHOLD = 70; // Sensibilidad (0-255). 70 suele ser adecuado para captar voces cercanas.

    let animationFrameId: number;
    let lastAlertTime = 0;
    let lastTickTime = 0;

    const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        
        const averageVolume = sum / bufferLength;
        const now = Date.now();
        
        // Emitir alerta si hay ruido alto constante o repentino, pero no tan de golpe
        if (averageVolume > NOISE_THRESHOLD && now - lastAlertTime > 3000) {
            onNoiseDetected(averageVolume);
            lastAlertTime = now;
        }

        // Emitir nivel de volumen crudo cada 250ms para las barras visuales
        if (onVolumeTick && now - lastTickTime > 250) {
            onVolumeTick(averageVolume);
            lastTickTime = now;
        }

        animationFrameId = requestAnimationFrame(checkVolume);
    };

    checkVolume();

    return () => { 
        cancelAnimationFrame(animationFrameId);
        if (audioContext.state !== 'closed') {
            audioContext.close();
        }
    };
}
