'use client';

import { useState } from 'react';
import { ChevronRight, ChevronLeft, Grid } from 'lucide-react';

interface QuestionNavProps {
    totalQuestions: number;
    currentQuestionId: number;
    answers: Record<number, string>;
    markedQuestions: number[];
    onNavigate: (id: number) => void;
    onClose: () => void;
    isOpen: boolean;
}

export default function QuestionNav({
    totalQuestions,
    currentQuestionId,
    answers,
    markedQuestions,
    onNavigate,
    onClose,
    isOpen
}: QuestionNavProps) {

    return (
        <>
            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
                    onClick={onClose}
                />
            )}

            <div className={`fixed top-0 right-0 h-full bg-white shadow-2xl z-40 transition-all duration-300 flex flex-col ${isOpen ? 'translate-x-0 w-80' : 'translate-x-full w-80'}`}>
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-2 text-slate-700 font-bold">
                        <Grid size={20} />
                        <span>Navegador</span>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                        <ChevronRight size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-5 gap-2">
                        {Array.from({ length: totalQuestions }, (_, i) => i + 1).map((id) => {
                            const isAnswered = !!answers[id];
                            const isMarked = markedQuestions.includes(id);
                            const isCurrent = currentQuestionId === id;

                            let bgClass = 'bg-slate-100 text-slate-500 hover:bg-slate-200';
                            if (isCurrent) bgClass = 'bg-indigo-600 text-white ring-2 ring-indigo-300 ring-offset-2';
                            else if (isMarked) bgClass = 'bg-amber-100 text-amber-700 border border-amber-300';
                            else if (isAnswered) bgClass = 'bg-green-100 text-green-700 border border-green-200';

                            return (
                                <button
                                    key={id}
                                    onClick={() => onNavigate(id)}
                                    className={`aspect-square rounded-lg flex items-center justify-center text-sm font-bold transition-all ${bgClass}`}
                                >
                                    {id}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500 space-y-2">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-indigo-600 rounded-full" /> Actual
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-100 border border-green-200 rounded-full" /> Respondida
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-amber-100 border border-amber-300 rounded-full" /> Con Duda
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-slate-100 rounded-full" /> Sin responder
                    </div>
                </div>
            </div>
        </>
    );
}
