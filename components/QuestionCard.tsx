'use client';

import { motion } from 'framer-motion';

interface Question {
    id: number;
    materia: string;
    pregunta: string;
    opciones: string[];
    respuestaCorrecta?: string;
}

interface QuestionCardProps {
    question: Question;
    selectedOption: string | null;
    onSelectOption: (option: string) => void;
    onMarkDoubt: () => void;
    isMarked: boolean;
    isDevMode?: boolean;
}

export default function QuestionCard({ question, selectedOption, onSelectOption, onMarkDoubt, isMarked, isDevMode = false }: QuestionCardProps) {
    return (
        <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 max-w-3xl w-full"
        >
            <div className="flex justify-between items-start mb-6">
                <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">
                    {question.materia}
                </span>
                <button
                    onClick={onMarkDoubt}
                    className={`text-sm px-3 py-1 rounded-full transition-colors ${isMarked ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                    {isMarked ? '★ Marcada para revisión' : '☆ Marcar duda'}
                </button>
            </div>

            <h2 className="text-xl font-medium text-slate-800 mb-8 leading-relaxed">
                <span className="font-bold text-slate-400 mr-2">{question.id}.</span>
                {question.pregunta}
            </h2>

            <div className="space-y-3">
                {question.opciones.map((opcion, idx) => {
                    const letter = String.fromCharCode(65 + idx); // A, B, C, D
                    const isSelected = selectedOption === letter;
                    const isCorrect = question.respuestaCorrecta === letter;
                    
                    let bgClass = isSelected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-600';
                        
                    if (isDevMode && isCorrect) {
                        bgClass = 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-50 text-emerald-900 font-bold';
                    }

                    return (
                        <button
                            key={letter}
                            onClick={() => onSelectOption(letter)}
                            className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 group ${bgClass}`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                                }`}>
                                {letter}
                            </div>
                            <span className="text-lg">{opcion}</span>
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
}
