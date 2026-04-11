'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Menu, ChevronLeft, ChevronRight, CheckCircle, Ban, Mic, Video as VideoIcon } from 'lucide-react';
import Timer from '@/components/Timer';
import QuestionCard from '@/components/QuestionCard';
import QuestionNav from '@/components/QuestionNav';
import { useProctoring } from '@/hooks/useProctoring';

// Mock Data Generator (Replace with JSON loading later)
const VERSIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const EXAM_DURATION_SECONDS = 10800; // 3 horas

function FloatingVideo({ stream, volume }: { stream: MediaStream | null, volume: number }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    if (!stream) return null;

    return (
        <div className="fixed bottom-4 right-4 w-48 bg-slate-900 rounded-xl overflow-hidden shadow-2xl border-4 border-slate-800 z-50">
            <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-32 object-cover"
            />
            <div className="bg-slate-800 text-white p-2 text-xs flex flex-col gap-1">
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 font-bold text-slate-300">
                        <VideoIcon size={12} className="text-emerald-400" />
                        Monitoreo
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Mic size={12} className={volume > 50 ? "text-rose-400" : "text-emerald-400"} />
                    <div className="flex-1 bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-75 ${volume > 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${Math.min(100, volume)}%` }} 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ExamenPage() {
    const router = useRouter();
    const [questions, setQuestions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [logoUrl, setLogoUrl] = useState('/logo-placeholder.png'); // Default
    const [currentQuestionId, setCurrentQuestionId] = useState(1);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [markedQuestions, setMarkedQuestions] = useState<number[]>([]);
    const [isNavOpen, setIsNavOpen] = useState(false);
    const [examFinished, setExamFinished] = useState(false);
    const [examCancelled, setExamCancelled] = useState(false);
    const [version, setVersion] = useState('A');
    const [examEndTimeMs, setExamEndTimeMs] = useState<number | null>(null);
    const [examMode, setExamMode] = useState('libre');
    const [fraudReason, setFraudReason] = useState<string | null>(null);
    const [isDevMode, setIsDevMode] = useState(false);

    const socketRef = useRef<Socket | null>(null);

    const handleFraudDetected = (reason: string) => {
        setExamCancelled(true);
        setFraudReason(reason);
        if (socketRef.current) {
            socketRef.current.emit('exam_fraud_cancel', { reason });
            // Let it disconnect organically or disconnect after delay if needed
        }
    };

    const handleNoiseDetected = (volume: number) => {
        if (socketRef.current) {
            socketRef.current.emit('proctoring_alert', { type: 'noise', volume });
        }
    };

    const { strikes, hasPermissions, requestFullScreen, streamRef, currentVolume } = useProctoring({
        onFraudDetected: handleFraudDetected,
        onNoiseDetected: handleNoiseDetected,
        mode: examMode,
        isDevMode
    });

    const getProgressCount = () => Object.keys(answers).length;

    // Load logo and listen for changes
    useEffect(() => {
        const loadLogo = () => {
            const savedLogo = localStorage.getItem('examLogo');
            if (savedLogo) setLogoUrl(savedLogo);
        };
        loadLogo();

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'examLogo') loadLogo();
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    useEffect(() => {
        const name = sessionStorage.getItem('studentName');
        if (!name) {
            router.push('/');
            return;
        }
        
        // Developer Backdoor
        if (name === 'AntigravityDev') {
            setIsDevMode(true);
        }

        // Persist exam version + start time so reload doesn't reset timer/version
        let assignedVersion = sessionStorage.getItem('examVersion');
        if (!assignedVersion) {
            assignedVersion = VERSIONS[Math.floor(Math.random() * VERSIONS.length)];
            sessionStorage.setItem('examVersion', assignedVersion);
        }
        setVersion(assignedVersion);

        let startTimeMs = Number(sessionStorage.getItem('examStartTimeMs'));
        if (!startTimeMs || Number.isNaN(startTimeMs)) {
            startTimeMs = Date.now();
            sessionStorage.setItem('examStartTimeMs', String(startTimeMs));
        }

        // If time already expired (e.g. tab slept), auto-finish
        const endTimeMs = startTimeMs + EXAM_DURATION_SECONDS * 1000;
        setExamEndTimeMs(endTimeMs);
        if (Date.now() >= endTimeMs) {
            setExamFinished(true);
            return;
        }

        const level = sessionStorage.getItem('examLevel') || 'bachillerato';
        const university = sessionStorage.getItem('university');
        const area = sessionStorage.getItem('area');
        const mode = sessionStorage.getItem('examMode') || 'libre';
        setExamMode(mode);

        // Load questions
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        let url = `/api/questions?version=${assignedVersion}&type=${level}&t=${timestamp}`;
        if (level === 'licenciatura' && university && area) {
            url += `&university=${university}&area=${area}`;
        }

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error("Error fetching questions");
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data) && data.length > 0) {
                    setQuestions(data);
                    setLoading(false);
                } else {
                    console.error("Empty data", data);
                    alert("Error: No se pudieron cargar las preguntas (Datos vacíos).");
                    setLoading(false);
                }
            })
            .catch(err => {
                console.error(err);
                alert("Error cargando examen. Revisa la conexión o el archivo JSON.");
                setLoading(false);
            });

        // Socket Connection
        const socket = io({
            path: '/api/socket',
        });

        socket.on('connect', () => {
            console.log('Connected to exam server');
            socket.emit('join-exam', {
                name,
                version: assignedVersion,
                startTime: startTimeMs,
                examLevel: level,
                university,
                area,
                examMode: mode
            });

            // Initial sync so admin can immediately show question 1
            socket.emit('update-progress', {
                progress: 0,
                currentQuestionId: 1,
            });
        });

        socket.on('exam-cancelled', () => {
            setExamCancelled(true);
            socket.disconnect();
        });

        socket.on('logo-updated', (base64: string) => {
            console.log("Logo updated from server");
            setLogoUrl(base64);
        });

        socket.on('logo-updated', (base64: string) => {
            setLogoUrl(base64);
        });

        socketRef.current = socket;

        // Cleanup on unmount
        return () => {
            socket.disconnect();
        };
    }, [router]);

    // Disable right click to prevent easy cheating (basic)
    useEffect(() => {
        const handleContext = (e: MouseEvent) => e.preventDefault();
        document.addEventListener('contextmenu', handleContext);
        return () => document.removeEventListener('contextmenu', handleContext);
    }, []);

    // Emit Proctoring Telemetry periodically
    useEffect(() => {
        if (!socketRef.current || examMode !== 'supervisado') return;
        
        const interval = setInterval(() => {
            const isCamActive = streamRef.current?.getVideoTracks()[0]?.readyState === 'live';
            const isMicActive = streamRef.current?.getAudioTracks()[0]?.readyState === 'live';

            socketRef.current?.emit('proctoring_status', {
                camActive: isCamActive,
                micActive: isMicActive,
                strikes,
                faceDetected: true // Place holder for future AI facial mesh
            });
        }, 5000); // sync every 5 secs

        return () => clearInterval(interval);
    }, [strikes, examMode, streamRef]);

    const handleSelectOption = (option: string) => {
        const newAnswers = { ...answers, [currentQuestionId]: option };
        setAnswers(newAnswers);
    };

    // Emit current question + progress whenever the student navigates.
    useEffect(() => {
        if (!socketRef.current) return;
        socketRef.current.emit('update-progress', {
            progress: getProgressCount(),
            currentQuestionId,
        });
    }, [currentQuestionId, answers]);

    const toggleMarkDoubt = () => {
        setMarkedQuestions(prev =>
            prev.includes(currentQuestionId)
                ? prev.filter(id => id !== currentQuestionId)
                : [...prev, currentQuestionId]
        );
    };

    const handleSubmitExam = () => {
        if (confirm('¿Estás seguro de que quieres terminar el examen?')) {
            setExamFinished(true);
            if (socketRef.current) {
                socketRef.current.emit('submit-exam', {
                    answers,
                    score: Math.floor(Math.random() * 128) // TODO: Calculate real score
                });
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 text-indigo-600">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-medium">Cargando examen...</p>
                </div>
            </div>
        );
    }

    if (examCancelled) {
        return (
            <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-12 rounded-2xl shadow-xl text-center max-w-lg border-2 border-red-100">
                    <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Ban size={40} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-4">Examen Cancelado</h1>
                    <p className="text-slate-500 mb-8">
                        {fraudReason ? (
                            <span className="font-semibold text-red-600 block mb-2">{fraudReason}</span>
                        ) : (
                            "Tu examen ha sido cancelado por el administrador."
                        )}
                        Si crees que esto es un error, por favor contacta al supervisor.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-3 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-900 transition-colors"
                    >
                        Volver al Inicio
                    </button>
                </div>
            </div>
        );
    }

    if (examFinished) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-12 rounded-2xl shadow-xl text-center max-w-lg">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-4">¡Examen Enviado!</h1>
                    <p className="text-slate-500 mb-8">
                        Tus respuestas han sido registradas correctamente. El administrador tiene tus resultados.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors"
                    >
                        Volver al Inicio
                    </button>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionId - 1];

    if (!currentQuestion) {
        return <div className="p-8 text-center">Error: Pregunta no encontrada.</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="font-bold text-lg text-indigo-700">Examen Simulador</div>

                    <div className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded font-bold uppercase">Ver. {version}</div>
                    <div className="h-6 w-px bg-slate-200 hidden md:block" />
                    <div className="text-sm text-slate-500 hidden md:block">
                        Alumno: <span className="font-medium text-slate-700">{typeof window !== 'undefined' ? sessionStorage.getItem('studentName') : ''}</span>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {logoUrl !== '/logo-placeholder.png' && (
                        <img src={logoUrl} alt="Logo Institucional" className="h-16 object-contain" />
                    )}
                    <Timer endTimeMs={examEndTimeMs ?? undefined} durationSeconds={EXAM_DURATION_SECONDS} onTimeUp={() => {
                        setExamFinished(true);
                        if (socketRef.current) socketRef.current.emit('submit-exam', { answers }); // Auto submit
                    }} />

                    <button
                        onClick={() => setIsNavOpen(true)}
                        className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors flex items-center gap-2"
                    >
                        <span className="hidden md:inline font-medium">Preguntas</span>
                        <Menu size={24} />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center p-4 md:p-8 max-w-5xl mx-auto w-full relative">
                
                {/* ⚡ DEV MODE TOOLS ⚡ */}
                {isDevMode && (
                    <div className="absolute top-0 right-0 bg-slate-900/90 z-50 p-4 rounded-xl text-yellow-400 font-mono text-xs shadow-2xl border border-yellow-500/50 backdrop-blur-md">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                            <h3 className="font-bold text-yellow-300">DEV MODE ACTIVE</h3>
                        </div>
                        
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col">
                                <label className="text-yellow-500/80 mb-1">Versión Activa:</label>
                                <select 
                                    value={version} 
                                    onChange={(e) => {
                                        sessionStorage.setItem('examVersion', e.target.value);
                                        window.location.reload();
                                    }}
                                    className="bg-black/50 text-yellow-200 border border-yellow-700/50 rounded px-2 py-1 outline-none focus:border-yellow-400"
                                >
                                    {VERSIONS.map(v => <option key={v} value={v}>Versión {v}</option>)}
                                </select>
                            </div>

                            <div className="flex gap-2 text-white">
                                <button onClick={() => setCurrentQuestionId(Math.min(128, currentQuestionId + 10))} className="bg-white/10 hover:bg-white/20 p-1.5 px-3 rounded text-yellow-100 transition-colors">
                                    +10 Preguntas
                                </button>
                                <button onClick={() => setCurrentQuestionId(128)} className="bg-white/10 hover:bg-white/20 p-1.5 px-3 rounded text-yellow-100 transition-colors">
                                    Fin
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <QuestionCard
                    question={currentQuestion}
                    selectedOption={answers[currentQuestionId] || null}
                    onSelectOption={handleSelectOption}
                    onMarkDoubt={toggleMarkDoubt}
                    isMarked={markedQuestions.includes(currentQuestionId)}
                    isDevMode={isDevMode}
                />

                {/* Navigation Footer */}
                <div className="mt-8 flex items-center gap-4 w-full max-w-3xl justify-between">
                    <button
                        onClick={() => setCurrentQuestionId(prev => Math.max(1, prev - 1))}
                        disabled={currentQuestionId === 1}
                        className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <ChevronLeft size={20} />
                        Anterior
                    </button>

                    <button
                        onClick={handleSubmitExam}
                        className="px-6 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-medium hover:bg-red-100 hover:border-red-200 transition-colors"
                    >
                        Terminar Examen
                    </button>

                    <button
                        onClick={() => setCurrentQuestionId(prev => Math.min(128, prev + 1))}
                        disabled={currentQuestionId === 128}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-indigo-200"
                    >
                        Siguiente
                        <ChevronRight size={20} />
                    </button>
                </div>
            </main>

            {/* Navigation Drawer */}
            <QuestionNav
                totalQuestions={128}
                currentQuestionId={currentQuestionId}
                answers={answers}
                markedQuestions={markedQuestions}
                onNavigate={(id) => {
                    setCurrentQuestionId(id);
                    setIsNavOpen(false); // Optional: close on select on mobile?
                }}
                onClose={() => setIsNavOpen(false)}
                isOpen={isNavOpen}
            />

            {examMode === 'supervisado' && (
                <FloatingVideo stream={streamRef.current} volume={currentVolume} />
            )}
        </div>
    );
}
