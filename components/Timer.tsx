'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
    durationSeconds?: number; // fallback (e.g. 3 hours = 10800)
    endTimeMs?: number; // preferred: absolute end time (prevents reset on reload)
    onTimeUp: () => void;
}

export default function Timer({ durationSeconds = 10800, endTimeMs, onTimeUp }: TimerProps) {
    const computeTimeLeft = () => {
        if (typeof endTimeMs === 'number') {
            const diffMs = endTimeMs - Date.now();
            return Math.max(0, Math.floor(diffMs / 1000));
        }
        return durationSeconds;
    };

    const [timeLeft, setTimeLeft] = useState<number>(() => computeTimeLeft());

    useEffect(() => {
        const tick = () => {
            const next = computeTimeLeft();
            setTimeLeft(next);
            if (next <= 0) onTimeUp();
        };

        // Update immediately, then every second
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [endTimeMs, durationSeconds, onTimeUp]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const isUrgent = timeLeft < 300; // Less than 5 mins

    return (
        <div className={`flex items-center gap-2 font-mono text-xl font-bold px-4 py-2 rounded-lg border-2 ${isUrgent ? 'bg-red-50 border-red-500 text-red-600 animate-pulse' : 'bg-white border-slate-200 text-slate-700'}`}>
            <Clock size={20} />
            <span>{formatTime(timeLeft)}</span>
        </div>
    );
}
