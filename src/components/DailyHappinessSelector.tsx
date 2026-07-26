import React from 'react';
import { triggerHaptic } from '../services/storage';
import { Smile, Sparkles, Heart } from 'lucide-react';

interface DailyHappinessSelectorProps {
  currentScore: number | null;
  onSelectScore: (score: number) => void;
  isReadOnly?: boolean;
}

const EMOJI_LEVELS: { [key: number]: { emoji: string; label: string; color: string } } = {
  1: { emoji: '😣', label: 'Muy Difícil', color: 'from-rose-500 to-rose-600' },
  2: { emoji: '🙁', label: 'Bajo', color: 'from-rose-400 to-orange-500' },
  3: { emoji: '😐', label: 'Regular', color: 'from-orange-400 to-amber-500' },
  4: { emoji: '🙂', label: 'Aceptable', color: 'from-amber-400 to-yellow-500' },
  5: { emoji: '😊', label: 'Neutro/Bien', color: 'from-yellow-400 to-lime-500' },
  6: { emoji: '😄', label: 'Satisfecho', color: 'from-lime-500 to-emerald-500' },
  7: { emoji: '😃', label: 'Bastante Feliz', color: 'from-emerald-500 to-teal-500' },
  8: { emoji: '😁', label: 'Muy Feliz', color: 'from-teal-500 to-cyan-500' },
  9: { emoji: '🤩', label: 'Genial & Motivado', color: 'from-cyan-500 to-indigo-500' },
  10: { emoji: '🥳', label: '¡Plenitud Total!', color: 'from-indigo-500 to-purple-600' },
};

export const DailyHappinessSelector: React.FC<DailyHappinessSelectorProps> = ({
  currentScore,
  onSelectScore,
  isReadOnly = false,
}) => {
  const activeLevel = currentScore ? EMOJI_LEVELS[currentScore] : null;

  const handleScoreClick = (num: number) => {
    if (isReadOnly) return;
    triggerHaptic(20);
    onSelectScore(num);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900/5 via-purple-900/5 to-slate-900/5 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-slate-900/40 border border-indigo-100/80 dark:border-indigo-900/40 rounded-3xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Heart size={20} className="fill-indigo-600/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                Felicidad Diaria
              </h3>
              {isReadOnly && (
                <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full font-semibold">
                  Bloqueado (Día Pasado)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ¿Cómo valoras tu bienestar hoy de 1 a 10?
            </p>
          </div>
        </div>

        {currentScore && activeLevel && (
          <div className="text-right">
            <span className="text-2xl font-bold font-heading text-indigo-600 dark:text-indigo-400">
              {currentScore}/10
            </span>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-end gap-1">
              <span>{activeLevel.emoji}</span>
              <span>{activeLevel.label}</span>
            </div>
          </div>
        )}
      </div>

      {/* 1 to 10 Visual Rating Button Grid */}
      <div className="grid grid-cols-10 gap-1 sm:gap-1.5 pt-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
          const isSelected = currentScore === num;
          const level = EMOJI_LEVELS[num];

          return (
            <button
              key={num}
              type="button"
              disabled={isReadOnly}
              onClick={() => handleScoreClick(num)}
              className={`group relative h-12 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 ${
                isSelected
                  ? `bg-gradient-to-t ${level.color} text-white shadow-md shadow-indigo-500/25 scale-110 font-bold z-10 ring-2 ring-white dark:ring-slate-900`
                  : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:scale-105 border border-slate-200/80 dark:border-slate-700/80'
              } ${isReadOnly ? 'opacity-80 cursor-not-allowed' : ''}`}
              title={`${num} - ${level.label}`}
            >
              <span className={`text-[11px] font-bold ${isSelected ? 'text-white' : ''}`}>
                {num}
              </span>
              <span className="text-xs -mt-0.5">{level.emoji}</span>
            </button>
          );
        })}
      </div>

      {!currentScore && (
        <p className="text-[11px] text-amber-600 dark:text-amber-400 italic text-center font-medium bg-amber-50 dark:bg-amber-950/30 py-1.5 px-3 rounded-xl">
          💡 Toca una puntuación para registrar tu estado de ánimo de hoy. ¡Servirá para calcular tus correlaciones de felicidad!
        </p>
      )}
    </div>
  );
};
