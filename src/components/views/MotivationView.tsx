import React from 'react';
import { MemoryRecord, Achievement } from '../../types';
import { formatFullNiceDate } from '../../data/defaults';
import { Sparkles, Plus, Bookmark, Trophy, Flame, Zap, Smile, Heart, Trash2, Quote } from 'lucide-react';
import { triggerHaptic } from '../../services/storage';

interface MotivationViewProps {
  memories: MemoryRecord[];
  achievements: Achievement[];
  currentStreak: number;
  onOpenMemoryModal: () => void;
  onDeleteMemory: (id: string) => void;
}

export const MotivationView: React.FC<MotivationViewProps> = ({
  memories,
  achievements,
  currentStreak,
  onOpenMemoryModal,
  onDeleteMemory,
}) => {
  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6 pb-24 max-w-xl mx-auto px-4 pt-4">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-orange-700 rounded-3xl p-6 text-white shadow-xl shadow-amber-500/25 relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between relative z-10">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-amber-100 flex items-center gap-1">
              <Sparkles size={14} /> Museo de Recuerdos & Logros
            </span>
            <h1 className="text-2xl font-extrabold font-heading mt-1">
              Tu Legado de Disciplina
            </h1>
          </div>

          <button
            onClick={() => {
              triggerHaptic(20);
              onOpenMemoryModal();
            }}
            className="px-3.5 py-2 bg-white text-amber-800 hover:bg-amber-50 rounded-2xl text-xs font-bold shadow-md flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Plus size={16} />
            <span>Crear Recuerdo</span>
          </button>
        </div>

        <p className="text-xs text-amber-100 mt-3 font-serif italic leading-relaxed">
          "Cada tarea completada es una promesa cumplida contigo mismo."
        </p>
      </div>

      {/* SECTION: Logros e Insignias (Achievements) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-amber-500" />
            <h2 className="text-base font-bold font-heading text-slate-900 dark:text-white">
              Logros & Insignias
            </h2>
          </div>
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-200/50">
            {unlockedAchievementsCount} / {achievements.length} Desbloqueados
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3 rounded-2xl border flex flex-col items-center text-center transition-all ${
                ach.unlocked
                  ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-slate-900 dark:text-white shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl mb-1.5 ${
                ach.unlocked
                  ? 'bg-amber-400 text-white shadow-md shadow-amber-400/30'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
              }`}>
                {ach.icon === 'Sparkles' && '✨'}
                {ach.icon === 'Flame' && '🔥'}
                {ach.icon === 'Zap' && '⚡'}
                {ach.icon === 'Trophy' && '🏆'}
                {ach.icon === 'Smile' && '😊'}
                {ach.icon === 'Bookmark' && '🔖'}
              </div>

              <h3 className="text-xs font-bold font-heading line-clamp-1">{ach.title}</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                {ach.description}
              </p>

              {/* Progress bar inside card */}
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (ach.progress / ach.maxProgress) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION: Museo de Recuerdos (Memories Timeline Cards) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark size={20} className="text-amber-500" />
            <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
              Museo de Recuerdos ({memories.length})
            </h2>
          </div>
        </div>

        {memories.length > 0 ? (
          <div className="space-y-4">
            {memories.map((mem) => (
              <div
                key={mem.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group relative"
              >
                {/* Optional Top Image */}
                {mem.imageUrl && (
                  <div className="h-44 w-full relative overflow-hidden">
                    <img
                      src={mem.imageUrl}
                      alt={mem.eventTitle}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span className="absolute bottom-3 left-4 text-2xl drop-shadow-md">
                      {mem.emoji || '✨'}
                    </span>
                    <span className="absolute bottom-3 right-4 text-[11px] font-bold text-white/90 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full">
                      {formatFullNiceDate(mem.date)}
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-3">
                  {!mem.imageUrl && (
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{mem.emoji || '✨'}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {formatFullNiceDate(mem.date)}
                      </span>
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                      Hito / Evento
                    </span>
                    <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                      {mem.eventTitle}
                    </h3>
                  </div>

                  {/* Quote Block */}
                  <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border-l-4 border-amber-500 rounded-r-2xl relative">
                    <Quote size={20} className="text-amber-400/30 absolute top-2 right-2" />
                    <p className="text-sm font-serif italic text-slate-800 dark:text-slate-200 leading-relaxed">
                      "{mem.quote}"
                    </p>
                  </div>

                  <div className="pt-1 flex items-center justify-end">
                    <button
                      onClick={() => onDeleteMemory(mem.id)}
                      className="text-xs text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Eliminar recuerdo</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <span className="text-4xl">🏛️</span>
            <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
              Tu Museo de Recuerdos está listo
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
              Cada vez que completes una tarea importante, guarda una frase o foto para recordar el motivo de tu esfuerzo.
            </p>
            <button
              onClick={() => {
                triggerHaptic(15);
                onOpenMemoryModal();
              }}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-2xl shadow-md shadow-amber-500/20 transition-all inline-flex items-center gap-1.5"
            >
              <Plus size={16} />
              <span>Guardar mi primer recuerdo</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
