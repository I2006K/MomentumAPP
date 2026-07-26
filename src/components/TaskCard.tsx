import React from 'react';
import { Task, Category } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { triggerHaptic, triggerCelebration } from '../services/storage';
import { Check, Plus, Minus, Edit2, Trash2, Copy, Clock, Layers, Sparkles } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  category?: Category;
  onUpdateQuantity: (taskId: string, newQuantity: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onDuplicate: (task: Task) => void;
  onCompleteWithMemoryPrompt?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  onUpdateQuantity,
  onEdit,
  onDelete,
  onDuplicate,
  onCompleteWithMemoryPrompt,
}) => {
  const isCompleted = task.completed || task.currentQuantity >= task.targetQuantity;
  const percentage = Math.min(100, Math.round((task.currentQuantity / task.targetQuantity) * 100));
  const remaining = Math.max(0, task.targetQuantity - task.currentQuantity);

  const priorityBadges = {
    baja: { label: 'Baja', bg: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' },
    media: { label: 'Media', bg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400' },
    alta: { label: 'Alta', bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400' },
    muy_alta: { label: 'Muy Alta', bg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-bold' },
  };

  const handleQuickAddStep = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCompleted) return;

    triggerHaptic(20);
    const step = task.stepQuantity || 1;
    const nextVal = Math.min(task.targetQuantity, task.currentQuantity + step);

    if (nextVal >= task.targetQuantity) {
      triggerCelebration();
      if (task.type === 'unique' && onCompleteWithMemoryPrompt) {
        onCompleteWithMemoryPrompt(task);
      }
    }

    onUpdateQuantity(task.id, nextVal);
  };

  const handleQuickSubtractStep = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (task.currentQuantity <= 0) return;

    triggerHaptic(15);
    const step = task.stepQuantity || 1;
    const nextVal = Math.max(0, task.currentQuantity - step);

    onUpdateQuantity(task.id, nextVal);
  };

  const handleToggleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic(25);

    if (isCompleted) {
      onUpdateQuantity(task.id, 0);
    } else {
      triggerCelebration();
      onUpdateQuantity(task.id, task.targetQuantity);
      if (task.type === 'unique' && onCompleteWithMemoryPrompt) {
        onCompleteWithMemoryPrompt(task);
      }
    }
  };

  return (
    <div 
      className={`group relative rounded-3xl p-4 sm:p-5 border transition-all duration-200 ${
        isCompleted
          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40 opacity-90'
          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Category Accent Bar */}
      <div 
        className="absolute top-0 left-6 right-6 h-1 rounded-b-full transition-all"
        style={{ backgroundColor: category?.color || '#6366f1' }}
      />

      <div className="pt-1 flex items-start justify-between gap-3">
        {/* Left Side: Category Icon & Title */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <button
            onClick={handleToggleComplete}
            className={`mt-0.5 flex-none w-10 h-10 rounded-2xl flex items-center justify-center transition-transform active:scale-90 ${
              isCompleted
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600'
            }`}
            title={isCompleted ? 'Marcar incompleta' : 'Marcar completada'}
          >
            {isCompleted ? (
              <Check size={20} strokeWidth={3} className="animate-in zoom-in-50 duration-200" />
            ) : (
              <CategoryIcon
                name={category?.icon || 'CheckCircle2'}
                size={20}
                color={category?.color}
              />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg ${priorityBadges[task.priority].bg}`}>
                {priorityBadges[task.priority].label}
              </span>
              {category && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                  {category.name}
                </span>
              )}
              {task.time && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-0.5">
                  <Clock size={12} />
                  {task.time}
                </span>
              )}
            </div>

            <h3 className={`text-base font-bold font-heading mt-1 leading-snug tracking-tight transition-all ${
              isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
            }`}>
              {task.title}
            </h3>

            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Right Side Actions Menu */}
        <div className="flex items-center gap-1 flex-none opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Editar tarea"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDuplicate(task)}
            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Duplicar tarea"
          >
            <Copy size={16} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Eliminar tarea"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Progress Bar & Amounts */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span>Progreso:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {task.currentQuantity} / {task.targetQuantity} {task.unit}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted ? (
              <span className="text-slate-400 font-medium">
                Faltan {remaining} {task.unit}
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles size={13} /> ¡Completado!
              </span>
            )}
            <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
              isCompleted 
                ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300'
            }`}>
              {percentage}%
            </span>
          </div>
        </div>

        {/* Progress Track */}
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isCompleted
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-indigo-600 to-indigo-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Quick Increment & Decrement Buttons */}
        <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Layers size={12} /> Paso: {task.stepQuantity || 1} {task.unit}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Subtract Button */}
            <button
              onClick={handleQuickSubtractStep}
              disabled={task.currentQuantity <= 0}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
                task.currentQuantity > 0
                  ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 shadow-sm'
                  : 'bg-slate-100/50 dark:bg-slate-800/30 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
              title={`Restar -${task.stepQuantity || 1} ${task.unit}`}
            >
              <Minus size={14} strokeWidth={2.5} />
              <span>-{task.stepQuantity || 1} {task.unit}</span>
            </button>

            {/* Add Button */}
            <button
              onClick={handleQuickAddStep}
              disabled={isCompleted}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
                !isCompleted
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20 active:scale-95'
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 cursor-default'
              }`}
              title={isCompleted ? 'Completado' : `Sumar +${task.stepQuantity || 1} ${task.unit}`}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>+{task.stepQuantity || 1} {task.unit}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
