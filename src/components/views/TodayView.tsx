import React, { useState } from 'react';
import { Task, Category, ActiveTab } from '../../types';
import { TaskCard } from '../TaskCard';
import { DailyHappinessSelector } from '../DailyHappinessSelector';
import { MOTIVATIONAL_QUOTES, formatFullNiceDate, getTodayDateString } from '../../data/defaults';
import { Sparkles, Flame, Plus, Search, Filter, RefreshCw, CheckCircle2 } from 'lucide-react';
import { triggerHaptic } from '../../services/storage';

interface TodayViewProps {
  tasks: Task[];
  categories: Category[];
  todayHappiness: number | null;
  currentStreak: number;
  onUpdateQuantity: (taskId: string, newQuantity: number) => void;
  onSaveHappiness: (score: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenNewTaskModal: () => void;
  onCompleteTaskWithMemory: (task: Task) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  tasks,
  categories,
  todayHappiness,
  currentStreak,
  onUpdateQuantity,
  onSaveHappiness,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onOpenNewTaskModal,
  onCompleteTaskWithMemory,
  onNavigateTab,
}) => {
  const todayStr = getTodayDateString();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('all');

  // Random daily quote based on date seed
  const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
  const todayQuote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Category map for quick lookup
  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCatFilter === 'all' || task.categoryId === selectedCatFilter;
    return matchesSearch && matchesCategory;
  });

  // Section 1: Daily Tasks
  const dailyTasks = filteredTasks.filter((t) => t.type === 'daily');

  // Section 2: Unique Tasks for Today
  const uniqueTodayTasks = filteredTasks.filter((t) => t.type === 'unique' && t.date === todayStr);

  const dailyCompletedCount = dailyTasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;
  const uniqueCompletedCount = uniqueTodayTasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;

  return (
    <div className="space-y-6 pb-24 max-w-xl mx-auto px-4 pt-4">
      {/* Top Welcome Header */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
        {/* Background Decorative Graphic */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between relative z-10">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-indigo-200">
              {formatFullNiceDate(todayStr)}
            </span>
            <h1 className="text-2xl font-extrabold font-heading mt-1">
              Hoy, Momentum Total
            </h1>
          </div>

          {/* Streak Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner">
            <Flame size={18} className="text-amber-300 fill-amber-300 animate-bounce" />
            <span className="text-sm font-bold">{currentStreak} días</span>
          </div>
        </div>

        {/* Motivational Daily Banner */}
        <div className="mt-4 pt-4 border-t border-white/15 flex items-start gap-3">
          <Sparkles size={18} className="text-amber-300 flex-none mt-0.5" />
          <p className="text-xs text-indigo-100 font-serif italic leading-relaxed">
            "{todayQuote.quote}" — <span className="font-sans not-italic font-semibold">{todayQuote.author}</span>
          </p>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Buscar tarea..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          </div>

          <button
            onClick={() => {
              triggerHaptic(15);
              onOpenNewTaskModal();
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Nueva</span>
          </button>
        </div>

        {/* Categories Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedCatFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCatFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            Todas ({tasks.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCatFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                selectedCatFilter === cat.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* BLOCK 1: Daily Tasks (Tareas Diarias) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
              Tareas Diarias
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            {dailyCompletedCount} / {dailyTasks.length} listas
          </span>
        </div>

        {dailyTasks.length > 0 ? (
          <div className="space-y-3">
            {dailyTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoryMap.get(task.categoryId)}
                onUpdateQuantity={onUpdateQuantity}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onDuplicate={onDuplicateTask}
                onCompleteWithMemoryPrompt={onCompleteTaskWithMemory}
              />
            ))}
          </div>
        ) : (
          <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No tienes hábitos diarios creados todavía.
            </p>
            <button
              onClick={onOpenNewTaskModal}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              + Añadir tu primer hábito diario
            </button>
          </div>
        )}
      </section>

      {/* BLOCK 2: Unique Tasks for Today (Tareas Únicas de Hoy) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-purple-600 dark:text-purple-400" />
            <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
              Tareas Únicas para Hoy
            </h2>
          </div>
          {uniqueTodayTasks.length > 0 && (
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
              {uniqueCompletedCount} / {uniqueTodayTasks.length}
            </span>
          )}
        </div>

        {uniqueTodayTasks.length > 0 ? (
          <div className="space-y-3">
            {uniqueTodayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoryMap.get(task.categoryId)}
                onUpdateQuantity={onUpdateQuantity}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onDuplicate={onDuplicateTask}
                onCompleteWithMemoryPrompt={onCompleteTaskWithMemory}
              />
            ))}
          </div>
        ) : (
          <div className="p-6 text-center bg-gradient-to-br from-emerald-50/50 to-indigo-50/50 dark:from-slate-900 dark:to-slate-900/80 rounded-3xl border border-emerald-100/80 dark:border-slate-800 space-y-2">
            <span className="text-2xl">🌱</span>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              ¡Sin tareas pendientes para hoy!
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Aprovecha para descansar, reforzar tus hábitos o planificar tus metas de la semana.
            </p>
          </div>
        )}
      </section>

      {/* BLOCK 3: Daily Happiness (Felicidad Diaria) */}
      <section>
        <DailyHappinessSelector
          currentScore={todayHappiness}
          onSelectScore={onSaveHappiness}
        />
      </section>
    </div>
  );
};
