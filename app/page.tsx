'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShieldCheck, ArrowRight } from 'lucide-react';

function LogoDisplay() {
  const [logo, setLogo] = useState<string | null>(null);
  useEffect(() => {
    const saved = localStorage.getItem('examLogo');
    if (saved) setLogo(saved);
  }, []);

  if (logo) return <img src={logo} alt="Logo" className="h-full object-contain bg-white/10 rounded-lg p-2 backdrop-blur-sm" />;
  return <ShieldCheck size={64} className="text-indigo-300" />;
}

export default function Home() {
  const [role, setRole] = useState<'student' | 'admin' | null>(null);
  const [studentName, setStudentName] = useState('');
  const [examLevel, setExamLevel] = useState<'bachillerato' | 'licenciatura'>('bachillerato');
  const [university, setUniversity] = useState<'UNAM' | 'IPN'>('UNAM');
  const [area, setArea] = useState<string>('1');
  const [examMode, setExamMode] = useState<'libre' | 'supervisado'>('libre');
  const [adminPassword, setAdminPassword] = useState('');

  const router = useRouter();

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim()) {
      sessionStorage.setItem('studentName', studentName);
      sessionStorage.setItem('examLevel', examLevel);
      sessionStorage.setItem('examMode', examMode);
      if (examLevel === 'licenciatura') {
        sessionStorage.setItem('university', university);
        sessionStorage.setItem('area', area);
      }
      router.push('/examen');
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'DanaRana0906') {
      router.push('/admin');
    } else {
      alert('Contraseña incorrecta');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Left Side: Branding / Info */}
        <div className="w-full md:w-1/2 bg-indigo-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="z-10 relative">
            <div className="mb-6 h-24 flex items-center">
              <LogoDisplay />
            </div>
            <h1 className="text-4xl font-bold mb-4 tracking-tight">EXAMEN SIMULADOR</h1>
            <p className="text-indigo-100 text-lg">
              Plataforma de evaluación para ingreso a Bachillerato (UNAM / IPN).
            </p>
          </div>

          <div className="z-10 mt-8">
            <ul className="space-y-3 opacity-90">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-300 rounded-full" />
                128 Preguntas
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-300 rounded-full" />
                3 Horas de duración
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-300 rounded-full" />
                Resultados inmediatos
              </li>
            </ul>
          </div>

          {/* Decorative circles */}
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500 rounded-full opacity-50 blur-2xl" />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-400 rounded-full opacity-50 blur-2xl" />
        </div>

        {/* Right Side: Login Forms */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center bg-white relative">
          <AnimatePresence mode="wait">
            {!role ? (
              <motion.div
                key="role-selection"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">Selecciona tu perfil</h2>

                <button
                  onClick={() => setRole('student')}
                  className="w-full group p-6 border-2 border-slate-100 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-300 flex items-center gap-4 text-left"
                >
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Soy Alumno</h3>
                    <p className="text-sm text-slate-500">Ingresar al examen</p>
                  </div>
                  <ArrowRight className="ml-auto text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <button
                  onClick={() => setRole('admin')}
                  className="w-full group p-6 border-2 border-slate-100 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-300 flex items-center gap-4 text-left"
                >
                  <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 group-hover:scale-110 transition-transform">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Administrador</h3>
                    <p className="text-sm text-slate-500">Panel de control</p>
                  </div>
                  <ArrowRight className="ml-auto text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <button
                  onClick={() => setRole(null)}
                  className="text-sm text-slate-400 hover:text-slate-600 mb-6 flex items-center gap-1"
                >
                  ← Volver
                </button>

                {role === 'student' ? (
                  <form onSubmit={handleStudentLogin} className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Ingreso de Alumno</h2>
                      <p className="text-slate-500 mt-1">Ingresa tu nombre para comenzar</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Nivel Académico</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setExamLevel('bachillerato')}
                            className={`p-3 rounded-lg border text-sm font-bold transition-all ${examLevel === 'bachillerato'
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                          >
                            Bachillerato
                          </button>
                          <button
                            type="button"
                            onClick={() => setExamLevel('licenciatura')}
                            className={`p-3 rounded-lg border text-sm font-bold transition-all ${examLevel === 'licenciatura'
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                          >
                            Licenciatura
                          </button>
                        </div>
                      </div>

                      {/* University and Area Selector (Only for Licenciatura) */}
                      <AnimatePresence>
                        {examLevel === 'licenciatura' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 overflow-hidden"
                          >
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">Universidad</label>
                              <div className="grid grid-cols-2 gap-3">
                                <button
                                  type="button"
                                  onClick={() => { setUniversity('UNAM'); setArea('1'); }}
                                  className={`p-3 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-center gap-2 ${university === 'UNAM'
                                    ? 'bg-[#002B7A] text-[#D59F0F] border-[#D59F0F] shadow-md scale-[1.02]'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-[#002B7A] hover:text-[#002B7A]'
                                    }`}
                                >
                                  <div className={`w-3 h-3 rounded-full ${university === 'UNAM' ? 'bg-[#D59F0F]' : 'bg-slate-300'}`} />
                                  UNAM
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setUniversity('IPN'); setArea('IyCFM'); }}
                                  className={`p-3 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-center gap-2 ${university === 'IPN'
                                    ? 'bg-[#6C132B] text-white border-[#6C132B] shadow-md scale-[1.02]'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-[#6C132B] hover:text-[#6C132B]'
                                    }`}
                                >
                                  <div className={`w-3 h-3 rounded-full ${university === 'IPN' ? 'bg-white' : 'bg-slate-300'}`} />
                                  IPN
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">Área de Estudio</label>
                              <div className="relative">
                                <select
                                  value={area}
                                  onChange={(e) => setArea(e.target.value)}
                                  className={`w-full p-3 border-2 rounded-xl text-sm font-medium outline-none appearance-none cursor-pointer transition-colors ${university === 'UNAM'
                                    ? 'border-indigo-100 focus:border-[#002B7A] text-[#002B7A] bg-indigo-50/50'
                                    : 'border-red-100 focus:border-[#6C132B] text-[#6C132B] bg-red-50/50'
                                    }`}
                                >
                                  {university === 'UNAM' ? (
                                    <>
                                      <option value="1">Área 1: Ciencias Físico-Matemáticas</option>
                                      <option value="2">Área 2: Ciencias Biológicas y de la Salud</option>
                                      <option value="3">Área 3: Ciencias Sociales</option>
                                      <option value="4">Área 4: Humanidades y Artes</option>
                                    </>
                                  ) : (
                                    <>
                                      <option value="IyCFM">Ingeniería y Ciencias Físico Matemáticas</option>
                                      <option value="CMB">Ciencias Médico Biológicas</option>
                                      <option value="CSyA">Ciencias Sociales y Administrativas</option>
                                    </>
                                  )}
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Nombre Completo</label>
                        <input
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 placeholder:text-slate-400"
                          placeholder="Ej. Juan Pérez"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Modo de Examen</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setExamMode('libre')}
                            className={`p-3 rounded-lg border text-sm font-bold transition-all ${examMode === 'libre'
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                          >
                            Modo Libre
                          </button>
                          <button
                            type="button"
                            onClick={() => setExamMode('supervisado')}
                            className={`p-3 rounded-lg border text-sm font-bold transition-all flex flex-col items-center justify-center ${examMode === 'supervisado'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                              }`}
                          >
                            <span>Modo Supervisado</span>
                            <span className="text-[10px] font-normal opacity-80">(Proctoring IA)</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      Comenzar Examen
                      <ArrowRight size={18} />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleAdminLogin} className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Acceso Admin</h2>
                      <p className="text-slate-500 mt-1">Ingresa la contraseña de administrador</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Contraseña</label>
                      <input
                        type="password"
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 placeholder:text-slate-400"
                        placeholder="••••••••"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition-colors"
                    >
                      Ingresar al Panel
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence >
        </div >
      </div >
    </main >
  );
}
