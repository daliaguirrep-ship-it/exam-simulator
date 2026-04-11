'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';
import { Users, AlertTriangle, CheckCircle, Clock, Ban, Trash2, Eye, X, Layers, Mic, MicOff, Video, VideoOff } from 'lucide-react';

interface Student {
    socketId: string;
    name: string;
    startTime: number;
    progress: number;
    status: 'active' | 'finished' | 'cancelled';
    version: string;
    answers?: Record<number, string>;
    score?: number;
    examLevel?: 'bachillerato' | 'licenciatura' | string;
    university?: string | null;
    area?: string | null;
    currentQuestionId?: number;
    camActive?: boolean;
    micActive?: boolean;
    strikes?: number;
    examMode?: string;
    proctoringAlerts?: string[];
}

interface VersionMetaResponse {
    bachillerato: {
        file: string;
        versions: string[];
        count: number;
    };
    licenciatura: {
        files: Array<{
            file: string;
            versions: string[];
            count: number;
        }>;
        totalFiles: number;
        uniqueVersions: string[];
        uniqueCount: number;
    };
}

export default function AdminPage() {
    const router = useRouter();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [logo, setLogo] = useState<string | null>(null);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [examQuestions, setExamQuestions] = useState<any[]>([]);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const studentsRef = useRef<Student[]>([]);
    const [showVersionsModal, setShowVersionsModal] = useState(false);
    const [versionsMeta, setVersionsMeta] = useState<VersionMetaResponse | null>(null);
    const [loadingVersions, setLoadingVersions] = useState(false);
    const [selectedType, setSelectedType] = useState<'bachillerato' | 'licenciatura'>('bachillerato');
    const [selectedLicFile, setSelectedLicFile] = useState('');
    const [selectedVersionPreview, setSelectedVersionPreview] = useState('');
    const [previewQuestions, setPreviewQuestions] = useState<any[]>([]);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [activeQuestionPreviewBySocketId, setActiveQuestionPreviewBySocketId] = useState<Record<
        string,
        { qId: number; materia: string; pregunta: string } | null
    >>({});
    const questionsCacheRef = useRef<Record<string, any[]>>({});
    const lastFetchedQuestionKeyRef = useRef<Record<string, string>>({});

    // ... (logo effect) ...

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setLogo(base64String);

                // Broadcast to students via server
                if (socket) {
                    socket.emit('upload-logo', base64String);
                }

                // Keep local backup just in case
                localStorage.setItem('examLogo', base64String);
                alert('Logo enviado a todos los alumnos conectados.');
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        const socketInstance = io({
            path: '/api/socket',
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        socketInstance.on('connect', () => {
            console.log('Admin connected:', socketInstance.id);
            setIsConnected(true);
            socketInstance.emit('join-admin');
        });

        socketInstance.on('disconnect', () => {
            console.log('Admin disconnected');
            setIsConnected(false);
        });

        socketInstance.on('connect_error', (err) => {
            console.error('Socket connection error:', err);
            setIsConnected(false);
        });

        // ... (keep student-joined and other listeners) ...

        socketInstance.on('student-joined', (student: Student) => {
            setStudents(prev => {
                if (prev.find(s => s.socketId === student.socketId)) return prev;
                const next = [
                    ...prev,
                    {
                        ...student,
                        status: 'active' as const,
                        progress: typeof student.progress === 'number' ? student.progress : 0,
                        currentQuestionId: typeof student.currentQuestionId === 'number' ? student.currentQuestionId : 1,
                        examMode: student.examMode || 'libre',
                        strikes: 0,
                        proctoringAlerts: []
                    },
                ];
                studentsRef.current = next;
                return next;
            });
        });

        socketInstance.on('proctoring_status_update', (data: { socketId: string, camActive: boolean, micActive: boolean, strikes: number }) => {
            setStudents(prev => {
                const next = prev.map(s => 
                    s.socketId === data.socketId 
                    ? { ...s, camActive: data.camActive, micActive: data.micActive, strikes: data.strikes }
                    : s
                );
                studentsRef.current = next;
                return next;
            });
        });

        socketInstance.on('proctoring_alert_triggered', (data: { socketId: string, type: string, volume?: number }) => {
            setStudents(prev => {
                const next = prev.map(s => {
                    if (s.socketId === data.socketId) {
                        const alertMsg = data.type === 'noise' 
                            ? `Ruido detectado (Vol: ${Math.round(data.volume || 0)})` 
                            : `Alerta: ${data.type}`;
                        
                        return { 
                            ...s, 
                            proctoringAlerts: [...(s.proctoringAlerts || []), alertMsg] 
                        };
                    }
                    return s;
                });
                studentsRef.current = next;
                return next;
            });
        });

        socketInstance.on(
            'student-progress',
            (data: { socketId: string; progress: number; currentQuestionId?: number }) => {
                setStudents(prev => {
                    const next = prev.map(s =>
                        s.socketId === data.socketId
                            ? { ...s, progress: data.progress, currentQuestionId: data.currentQuestionId }
                            : s
                    );
                    studentsRef.current = next;
                    return next;
                });

                const qId = data.currentQuestionId;
                if (typeof qId === 'number') {
                    const student = studentsRef.current.find(s => s.socketId === data.socketId);
                    if (student) void fetchActiveQuestionPreview(student, qId);
                }
            },
        );

        socketInstance.on('student-submitted', (data: { socketId: string, answers: Record<number, string> }) => {
            setStudents(prev => {
                const next = prev.map(s =>
                    s.socketId === data.socketId ? { ...s, status: 'finished' as const, answers: data.answers } : s
                );
                studentsRef.current = next;
                return next;
            });
            setActiveQuestionPreviewBySocketId(prev => ({ ...prev, [data.socketId]: null }));
        });

        socketInstance.on('student-disconnected', (socketId: string) => {
            // Optional: mark as disconnected visually
            console.log("Student disconnected", socketId);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    useEffect(() => {
        studentsRef.current = students;
    }, [students]);

    const getQuestionsCacheKey = (student: Student) => {
        const typeParam = student.examLevel === 'licenciatura' ? 'licenciatura' : 'bachillerato';
        return `${typeParam}|${student.version || 'A'}|${student.university || ''}|${student.area || ''}`;
    };

    const fetchActiveQuestionPreview = async (student: Student, qId: number) => {
        const cacheKey = getQuestionsCacheKey(student);
        const questionKey = `${cacheKey}|q${qId}`;
        if (lastFetchedQuestionKeyRef.current[student.socketId] === questionKey) return;
        lastFetchedQuestionKeyRef.current[student.socketId] = questionKey;

        try {
            let questions = questionsCacheRef.current[cacheKey];
            if (!questions) {
                let url = `/api/questions?version=${encodeURIComponent(student.version || 'A')}&type=${
                    student.examLevel === 'licenciatura' ? 'licenciatura' : 'bachillerato'
                }`;
                if (student.examLevel === 'licenciatura' && student.university && student.area) {
                    url += `&university=${encodeURIComponent(student.university)}&area=${encodeURIComponent(student.area)}`;
                }

                const res = await fetch(url);
                if (!res.ok) throw new Error('Error cargando preguntas para vista previa');
                const data = await res.json();
                questions = Array.isArray(data) ? data : [];
                questionsCacheRef.current[cacheKey] = questions;
            }

            const q = questions.find((qq) => qq.id === qId);
            setActiveQuestionPreviewBySocketId((prev) => ({
                ...prev,
                [student.socketId]: q
                    ? { qId: q.id, materia: String(q.materia || ''), pregunta: String(q.pregunta || '') }
                    : null,
            }));
        } catch (error) {
            console.error('Error fetching active question preview', error);
            setActiveQuestionPreviewBySocketId((prev) => ({ ...prev, [student.socketId]: null }));
        }
    };

    const handleCancelExam = (socketId: string) => {
        if (confirm('¿Cancelar el examen de este alumno?')) {
            socket?.emit('cancel-exam', socketId);
            setStudents(prev => prev.map(s =>
                s.socketId === socketId ? { ...s, status: 'cancelled' } : s
            ));
        }
    };

    const handleDeleteStudent = (socketId: string) => {
        if (confirm('¿Eliminar este registro de la lista?')) {
            setStudents(prev => prev.filter(s => s.socketId !== socketId));
        }
    };

    const handleViewDetails = async (student: Student) => {
        setSelectedStudent(student);
        setLoadingDetails(true);
        try {
            let url = `/api/questions?version=${encodeURIComponent(student.version)}&type=${
                student.examLevel === 'licenciatura' ? 'licenciatura' : 'bachillerato'
            }`;
            if (student.examLevel === 'licenciatura' && student.university && student.area) {
                url += `&university=${encodeURIComponent(student.university)}&area=${encodeURIComponent(student.area)}`;
            }

            const res = await fetch(url);
            const data = await res.json();
            setExamQuestions(data);
        } catch (error) {
            console.error("Error fetching questions for grading", error);
            alert("Error cargando las respuestas correctas.");
        } finally {
            setLoadingDetails(false);
        }
    };

    const fetchVersionsMeta = async () => {
        setLoadingVersions(true);
        try {
            const res = await fetch('/api/questions?mode=versions');
            if (!res.ok) {
                throw new Error('Error obteniendo metadatos de versiones');
            }
            const data: VersionMetaResponse = await res.json();
            setVersionsMeta(data);
            if (data.licenciatura.files.length > 0 && !selectedLicFile) {
                setSelectedLicFile(data.licenciatura.files[0].file);
            }
        } catch (error) {
            console.error('Error loading versions meta', error);
            alert('No se pudo cargar la información de versiones.');
        } finally {
            setLoadingVersions(false);
        }
    };

    const parseLicFileParams = (filename: string) => {
        const match = filename.match(/^preguntas_licenciatura_([^_]+)_(.+)\.json$/);
        if (!match) return null;
        return { university: match[1], area: match[2] };
    };

    const handlePreviewVersion = async (version: string) => {
        setSelectedVersionPreview(version);
        setLoadingPreview(true);
        setPreviewQuestions([]);
        try {
            let url = `/api/questions?version=${version}&type=${selectedType}`;
            if (selectedType === 'licenciatura' && selectedLicFile) {
                const params = parseLicFileParams(selectedLicFile);
                if (params) {
                    url += `&university=${params.university}&area=${params.area}`;
                }
            }
            const res = await fetch(url);
            if (!res.ok) {
                throw new Error('Error cargando versión');
            }
            const data = await res.json();
            setPreviewQuestions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error previewing version', error);
            alert('No se pudo visualizar esta versión.');
        } finally {
            setLoadingPreview(false);
        }
    };

    const calculateScore = (student: Student, questions: any[]) => {
        if (!student.answers || !questions.length) return 0;
        let aciertos = 0;
        questions.forEach(q => {
            if (student.answers?.[q.id] === q.respuestaCorrecta) {
                aciertos++;
            }
        });
        return aciertos;
    };

    const truncateText = (text: string, maxLen: number) => {
        if (text.length <= maxLen) return text;
        return `${text.slice(0, maxLen)}...`;
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Panel de Monitoreo</h1>
                    <p className="text-slate-500">Vista en tiempo real</p>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/')}
                        className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                    >
                        Volver a Inicio
                    </button>
                    <button
                        onClick={() => {
                            setShowVersionsModal(true);
                            fetchVersionsMeta();
                        }}
                        className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                    >
                        <Layers size={16} />
                        Visualizar Versiones
                    </button>

                    <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
                        <span className="text-sm font-medium text-slate-600">
                            {logo ? 'Cambiar Logo' : 'Subir Logo'}
                        </span>
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>

                    <div className="bg-white px-4 py-2 rounded-lg shadow-sm flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-sm font-medium">{isConnected ? 'Conectado' : 'Desconectado'}</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {students.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-400">
                        <Users size={48} className="mb-4 opacity-50" />
                        <p>No hay alumnos conectados esperando examen.</p>
                    </div>
                )}

                {students.map((student) => (
                    <div key={student.socketId} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative group">
                        <button
                            onClick={() => handleDeleteStudent(student.socketId)}
                            className="absolute top-2 right-2 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all opacity-0 group-hover:opacity-100"
                            title="Eliminar tarjeta"
                        >
                            <Trash2 size={16} />
                        </button>

                        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">{student.name}</h3>
                                <div className="text-xs text-slate-500 font-mono mt-1">ID: {student.socketId.substring(0, 6)}</div>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${student.status === 'active' ? 'bg-indigo-100 text-indigo-700' :
                                student.status === 'finished' ? 'bg-green-100 text-green-700' :
                                    'bg-red-100 text-red-700'
                                }`}>
                                {student.status}
                            </span>
                        </div>

                        <div className="p-6 space-y-4">
                            {student.status === 'finished' ? (
                                <div className="text-center py-2">
                                    <p className="text-sm text-slate-500 mb-1">Examen completado</p>
                                    <button
                                        onClick={() => handleViewDetails(student)}
                                        className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:underline"
                                    >
                                        <Eye size={16} />
                                        Ver Resultados
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-500">Progreso</span>
                                        <span className="font-medium">{student.progress} / 128</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div
                                            className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${(student.progress / 128) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-2 text-sm text-slate-600 flex-wrap">
                                <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-xs font-semibold">
                                    <Clock size={12} />
                                    <span>Ver. {student.version || 'A'}</span>
                                </div>
                                {student.examLevel && (
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${student.examLevel === 'licenciatura' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                        {student.examLevel === 'licenciatura' ? 'Universidad' : 'Bachillerato'}
                                    </span>
                                )}
                                {student.university && (
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${student.university === 'UNAM' ? 'bg-yellow-100 text-yellow-800' : 'bg-rose-100 text-rose-800'}`}>
                                        {student.university} {student.area ? `(${student.area})` : ''}
                                    </span>
                                )}
                            </div>

                            {student.examMode === 'supervisado' && (
                                <div className="flex items-center gap-3 mt-2 bg-slate-50 p-2 rounded border border-slate-200">
                                    <div className="flex items-center gap-1 text-xs font-medium">
                                        {student.camActive ? <Video size={14} className="text-emerald-500" /> : <VideoOff size={14} className="text-rose-500" />}
                                        <span className={student.camActive ? 'text-emerald-700' : 'text-rose-700'}>Cam</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-medium">
                                        {student.micActive ? <Mic size={14} className="text-emerald-500" /> : <MicOff size={14} className="text-rose-500" />}
                                        <span className={student.micActive ? 'text-emerald-700' : 'text-rose-700'}>Mic</span>
                                    </div>
                                    <div className="ml-auto flex items-center gap-1 text-xs font-bold">
                                        <span className={student.strikes && student.strikes > 0 ? 'text-rose-600' : 'text-slate-400'}>
                                            Strikes: {student.strikes || 0}/3
                                        </span>
                                    </div>
                                </div>
                            )}

                            {student.proctoringAlerts && student.proctoringAlerts.length > 0 && (
                                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2 rounded flex flex-col gap-1 mt-2">
                                    <div className="font-bold flex items-center gap-1"><AlertTriangle size={12}/> Alertas IA:</div>
                                    {student.proctoringAlerts.slice(-2).map((alert, idx) => (
                                        <div key={idx} className="truncate">• {alert}</div>
                                    ))}
                                </div>
                            )}

                            {student.status === 'active' && (
                                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
                                    <div className="text-xs font-bold text-indigo-700">
                                        Pregunta actual: {student.currentQuestionId ?? '-'}
                                    </div>
                                    {activeQuestionPreviewBySocketId[student.socketId] ? (
                                        <>
                                            <div className="text-xs text-indigo-600 font-bold mt-1">
                                                {activeQuestionPreviewBySocketId[student.socketId]?.materia}
                                            </div>
                                            <p className="text-xs text-indigo-900 mt-1 leading-snug">
                                                {truncateText(
                                                    activeQuestionPreviewBySocketId[student.socketId]?.pregunta || '',
                                                    140
                                                )}
                                            </p>
                                        </>
                                    ) : (
                                        <div className="text-xs text-indigo-500 mt-1">Cargando la pregunta...</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="bg-slate-50 p-4 flex justify-end">
                            {student.status === 'active' && (
                                <button
                                    onClick={() => handleCancelExam(student.socketId)}
                                    className="flex items-center gap-2 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 text-sm font-medium transition-colors"
                                >
                                    <Ban size={16} />
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Results Modal */}
            {selectedStudent && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">Resultados de {selectedStudent.name}</h2>
                                <p className="text-slate-500">Versión {selectedStudent.version}</p>
                            </div>
                            <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                            {loadingDetails ? (
                                <div className="flex justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                                            <div className="text-slate-500 text-sm mb-1">Aciertos Totales</div>
                                            <div className="text-3xl font-bold text-indigo-600">
                                                {calculateScore(selectedStudent, examQuestions)} / {examQuestions.length}
                                            </div>
                                        </div>
                                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                                            <div className="text-slate-500 text-sm mb-1">Eficiencia</div>
                                            <div className="text-3xl font-bold text-emerald-600">
                                                {Math.round((calculateScore(selectedStudent, examQuestions) / examQuestions.length) * 100)}%
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="font-bold text-lg text-slate-700">Detalle de Respuestas</h3>
                                        {examQuestions.map((q) => {
                                            const studentAnswer = selectedStudent.answers?.[q.id];
                                            const isCorrect = studentAnswer === q.respuestaCorrecta;

                                            // Only show incorrectly answered questions? Or all? Let's show all but highlight errors.
                                            return (
                                                <div key={q.id} className={`p-4 rounded-lg border ${isCorrect ? 'bg-white border-slate-200' : 'bg-red-50 border-red-100'}`}>
                                                    <div className="flex gap-4">
                                                        <div className={`mt-1 font-bold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                                                            {isCorrect ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex justify-between mb-2">
                                                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{q.materia}</span>
                                                                <span className="text-xs text-slate-400">Pregunta {q.id}</span>
                                                            </div>
                                                            <p className="font-medium text-slate-800 mb-3">{q.pregunta}</p>

                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                                                <div className={`p-2 rounded ${studentAnswer === q.respuestaCorrecta ? 'bg-green-100 text-green-800 font-bold' : 'bg-slate-100 text-slate-500'}`}>
                                                                    Respuesta Alumno: <span className="uppercase">{studentAnswer || '-'}</span>
                                                                </div>
                                                                {!isCorrect && (
                                                                    <div className="p-2 rounded bg-green-50 text-green-700 border border-green-100">
                                                                        Correcta: <span className="font-bold uppercase">{q.respuestaCorrecta}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Versions Modal */}
            {showVersionsModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">Versiones de Exámenes</h2>
                                <p className="text-slate-500">Consulta y visualiza cualquier versión disponible</p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowVersionsModal(false);
                                    setSelectedVersionPreview('');
                                    setPreviewQuestions([]);
                                }}
                                className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6">
                            {loadingVersions ? (
                                <div className="flex justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                </div>
                            ) : versionsMeta ? (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                                            <div className="text-slate-500 text-sm mb-1">Bachillerato</div>
                                            <div className="text-3xl font-bold text-indigo-600">{versionsMeta.bachillerato.count} versiones</div>
                                            <div className="text-xs text-slate-500 mt-1">{versionsMeta.bachillerato.versions.join(', ')}</div>
                                        </div>
                                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                                            <div className="text-slate-500 text-sm mb-1">Licenciatura (global)</div>
                                            <div className="text-3xl font-bold text-emerald-600">{versionsMeta.licenciatura.uniqueCount} versiones</div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                {versionsMeta.licenciatura.totalFiles} archivos de preguntas detectados
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                                        <div className="flex flex-col md:flex-row md:items-center gap-3 md:justify-between mb-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setSelectedType('bachillerato')}
                                                    className={`px-3 py-2 rounded-lg text-sm font-bold border ${selectedType === 'bachillerato'
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'bg-white text-slate-600 border-slate-200'
                                                        }`}
                                                >
                                                    Bachillerato
                                                </button>
                                                <button
                                                    onClick={() => setSelectedType('licenciatura')}
                                                    className={`px-3 py-2 rounded-lg text-sm font-bold border ${selectedType === 'licenciatura'
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'bg-white text-slate-600 border-slate-200'
                                                        }`}
                                                >
                                                    Licenciatura
                                                </button>
                                            </div>

                                            {selectedType === 'licenciatura' && (
                                                <select
                                                    value={selectedLicFile}
                                                    onChange={(e) => setSelectedLicFile(e.target.value)}
                                                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                                >
                                                    {versionsMeta.licenciatura.files.map((entry) => (
                                                        <option key={entry.file} value={entry.file}>
                                                            {entry.file} ({entry.count} versiones)
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {(selectedType === 'bachillerato'
                                                ? versionsMeta.bachillerato.versions
                                                : versionsMeta.licenciatura.files.find((entry) => entry.file === selectedLicFile)?.versions || []
                                            ).map((version) => (
                                                <button
                                                    key={version}
                                                    onClick={() => handlePreviewVersion(version)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-bold border ${selectedVersionPreview === version
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    Ver versión {version}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {selectedVersionPreview && (
                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between mb-3">
                                                <h3 className="font-bold text-slate-800">
                                                    Vista previa - {selectedType} versión {selectedVersionPreview}
                                                </h3>
                                                {!loadingPreview && (
                                                    <span className="text-sm text-slate-500">
                                                        {previewQuestions.length} preguntas
                                                    </span>
                                                )}
                                            </div>

                                            {loadingPreview ? (
                                                <div className="flex justify-center py-8">
                                                    <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-indigo-600"></div>
                                                </div>
                                            ) : previewQuestions.length === 0 ? (
                                                <p className="text-slate-500 text-sm">No hay preguntas para esta versión.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                                                    {previewQuestions.slice(0, 10).map((q) => (
                                                        <div key={q.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50">
                                                            <div className="text-xs text-slate-500 mb-1">{q.materia} - Pregunta {q.id}</div>
                                                            <p className="text-sm text-slate-800">{q.pregunta}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-slate-500">Sin información de versiones.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
