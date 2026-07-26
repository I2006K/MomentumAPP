import React, { useState } from 'react';
import { Task, Category } from '../../types';
import { TaskCard } from '../TaskCard';
import { formatNiceDate, formatFullNiceDate, getTodayDateString } from '../../data/defaults';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, Clock, CalendarDays, Sparkles } from 'lucide-react';
import { triggerHaptic } from '../../services/storage';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  happinessRecords: { date: string; score: number }[];
  onUpdateQuantity: (taskId: string, newQuantity: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
  onCompleteTaskWithMemory: (task: Task) => void;
  onOpenNewTaskModal: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  happinessRecords,
  onUpdateQuantity,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onCompleteTaskWithMemory,
  onOpenNewTaskModal,
}) => {
  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Month navigation state
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0 - 11

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));
  const happinessMap = new Map<string, number>(happinessRecords.map((h) => [h.date, h.score]));

  // Upcoming 7 Days Tasks Calculation
  const getUpcoming7DaysTasks = () => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${day}`);
    }

    const upcoming = tasks.filter(
      (t) => t.type === 'unique' && dates.includes(t.date)
    );

    upcoming.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.time || '23:59').localeCompare(b.time || '23:59');
    });

    return upcoming;
  };

  const upcoming7DaysTasks = getUpcoming7DaysTasks();

  // Calendar Grid Builder
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday index 0

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const handlePrevMonth = () => {
    triggerHaptic(10);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    triggerHaptic(10);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Selected date tasks
  const selectedDateTasks = tasks.filter(
    (t) => t.type === 'unique' && t.date === selectedDate
  );
  const selectedHappiness = happinessMap.get(selectedDate);

  const completedForSelectedDate = selectedDateTasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity);
  const pendingForSelectedDate = selectedDateTasks.filter((t) => !t.completed && t.currentQuantity < t.targetQuantity);

  return (
    <div className="space-y-6 pb-24 max-w-xl mx-auto px-4 pt-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-slate-900 dark:text-white flex items-center gap-2">
          <CalendarDays className="text-indigo-600 dark:text-indigo-400" size={26} />
          Calendario de Metas
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Planifica y repasa tus tareas únicas y compromisos a lo largo del tiempo
        </p>
      </div>

      {/* SECTION: Próximos 7 Días */}
      <section className="bg-gradient-to-br from-indigo-900/5 via-indigo-950/5 to-slate-900/5 dark:from-indigo-950/30 dark:to-slate-900/50 border border-indigo-100 dark:border-indigo-900/40 rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold font-heading text-slate-900 dark:text-white">
              Próximos 7 días
            </h2>
          </div>
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            {upcoming7DaysTasks.length} pendientes
          </span>
        </div>

        {upcoming7DaysTasks.length > 0 ? (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {upcoming7DaysTasks.map((t) => {
              const cat = categoryMap.get(t.categoryId);
              const isTodayTask = t.date === todayStr;
              return (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedDate(t.date);
                    triggerHaptic(10);
                  }}
                  className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isTodayTask
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span 
                      className="w-2.5 h-2.5 rounded-full flex-none"
                      style={{ backgroundColor: cat?.color || '#6366f1' }}
                    />
                    <div className="truncate">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {t.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <span>{formatNiceDate(t.date)}</span>
                        {t.time && <span>• {t.time}</span>}
                      </p>
                    </div>
                  </div>

                  {isTodayTask && (
                    <span className="text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full">
                      Hoy
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center py-2">
            No hay tareas programadas para los próximos 7 días.
          </p>
        )}
      </section>

      {/* Monthly Calendar Control */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
        {/* Month Selector */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {monthNames[currentMonth]} {currentYear}
          </h2>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => {
                const now = new Date();
                setCurrentYear(now.getFullYear());
                setCurrentMonth(now.getMonth());
                setSelectedDate(todayStr);
              }}
              className="px-2.5 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl"
            >
              Hoy
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span>Lun</span>
          <span>Mar</span>
          <span>Mié</span>
          <span>Jue</span>
          <span>Vie</span>
          <span>Sáb</span>
          <span>Dom</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty prefix cells for start day offset */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-11 rounded-2xl opacity-0" />
          ))}

          {/* Month Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const mStr = String(currentMonth + 1).padStart(2, '0');
            const dStr = String(dayNum).padStart(2, '0');
            const dateKey = `${currentYear}-${mStr}-${dStr}`;

            const isToday = dateKey === todayStr;
            const isSelected = dateKey === selectedDate;

            const dayTasks = tasks.filter((t) => t.type === 'unique' && t.date === dateKey);
            const hasTasks = dayTasks.length > 0;
            const hasHappiness = happinessMap.has(dateKey);

            return (
              <button
                key={dateKey}
                onClick={() => {
                  triggerHaptic(10);
                  setSelectedDate(dateKey);
                }}
                className={`relative h-12 rounded-2xl flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30 scale-105 font-bold z-10'
                    : isToday
                    ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-2 border-indigo-500 font-bold'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{dayNum}</span>

                {/* Status Indicator Dots */}
                <div className="flex items-center gap-0.5 mt-0.5">
                  {hasTasks && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
                  )}
                  {hasHappiness && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-200' : 'bg-amber-500'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              {selectedDate === todayStr ? 'Día Seleccionado (Hoy)' : 'Detalles del Día'}
            </span>
            <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white capitalize">
              {formatFullNiceDate(selectedDate)}
            </h3>
          </div>

          {selectedHappiness && (
            <div className="text-right bg-amber-50 dark:bg-amber-950/50 px-3 py-1.5 rounded-2xl border border-amber-200/50">
              <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                Felicidad: {selectedHappiness}/10
              </span>
            </div>
          )}
        </div>

        {/* Selected Date Tasks List */}
        {selectedDateTasks.length > 0 ? (
          <div className="space-y-3">
            {selectedDateTasks.map((task) => (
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
          <div className="p-6 text-center space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No hay tareas agendadas para el {formatNiceDate(selectedDate)}.
            </p>
            <button
              onClick={onOpenNewTaskModal}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              + Agendar tarea para este día
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
