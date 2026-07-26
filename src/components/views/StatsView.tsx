import React, { useState } from 'react';
import { Task, Category, TaskHistoryEntry, HappinessRecord } from '../../types';
import { CategoryIcon } from '../CategoryIcon';
import { CategoryDeleteModal } from '../CategoryDeleteModal';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Heart,
  Layers,
  Award,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  Zap,
} from 'lucide-react';
import { triggerHaptic } from '../../services/storage';

interface StatsViewProps {
  tasks: Task[];
  categories: Category[];
  history: TaskHistoryEntry[];
  happinessRecords: HappinessRecord[];
  currentStreak: number;
  onCreateCategory: (cat: Omit<Category, 'id'>) => void;
  onEditCategory: (cat: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1', '#06b6d4', '#14b8a6', '#f43f5e'
];

const PRESET_ICONS = [
  'HeartPulse', 'Dumbbell', 'Utensils', 'Brain', 'Briefcase', 'User', 'BookOpen', 'Smile', 'Zap', 'Sparkles', 'Target', 'Coffee'
];

export const StatsView: React.FC<StatsViewProps> = ({
  tasks,
  categories,
  history,
  happinessRecords,
  currentStreak,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'categories' | 'happiness' | 'manage_categories'>('general');

  // Category modal states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState(PRESET_COLORS[0]);
  const [catIcon, setCatIcon] = useState(PRESET_ICONS[0]);

  // Safe Deletion Modal state
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  // --- STATS CALCULATIONS ---
  const todayStr = new Date().toISOString().split('T')[0];

  const totalTasksCreated = tasks.length;
  const totalTasksCompleted = tasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;
  const totalTasksPending = totalTasksCreated - totalTasksCompleted;

  // History based completions
  const todayCompletedCount = tasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;

  // Weekly, Monthly, Yearly completion %
  const generalCompletionRate = totalTasksCreated > 0 ? Math.round((totalTasksCompleted / totalTasksCreated) * 100) : 0;

  // Most productive day calculation from history & tasks
  const dayOfWeekCounts = [0, 0, 0, 0, 0, 0, 0]; // Mon - Sun
  const dayOfWeekNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  history.forEach((h) => {
    const d = new Date(h.date);
    const dayIdx = (d.getDay() + 6) % 7;
    dayOfWeekCounts[dayIdx]++;
  });

  const maxDayIdx = dayOfWeekCounts.indexOf(Math.max(...dayOfWeekCounts));
  const mostProductiveDayName = dayOfWeekCounts[maxDayIdx] > 0 ? dayOfWeekNames[maxDayIdx] : 'Lunes';

  // Productivity vs Happiness Correlation Data (Last 7 Days)
  const getCorrelationData = () => {
    const result = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('es-ES', { weekday: 'short' });

      // Completed tasks for this date
      const completedOnDate = history.filter((h) => h.date === dateStr).length +
        (dateStr === todayStr ? totalTasksCompleted : 0);

      const hap = happinessRecords.find((h) => h.date === dateStr);
      const score = hap ? hap.score : null;

      result.push({
        date: dayLabel,
        Tareas: completedOnDate,
        Felicidad: score || 0,
      });
    }
    return result;
  };

  const correlationData = getCorrelationData();

  // Happiness Averages
  const happinessScores = happinessRecords.map((r) => r.score);
  const avgHappinessAllTime = happinessScores.length > 0
    ? (happinessScores.reduce((a, b) => a + b, 0) / happinessScores.length).toFixed(1)
    : 'N/A';

  // Open Category Form Modal
  const handleOpenCatModal = (catToEdit?: Category) => {
    if (catToEdit) {
      setEditingCategory(catToEdit);
      setCatName(catToEdit.name);
      setCatColor(catToEdit.color);
      setCatIcon(catToEdit.icon);
    } else {
      setEditingCategory(null);
      setCatName('');
      setCatColor(PRESET_COLORS[0]);
      setCatIcon(PRESET_ICONS[0]);
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    triggerHaptic(20);

    if (editingCategory) {
      onEditCategory({
        ...editingCategory,
        name: catName.trim(),
        color: catColor,
        icon: catIcon,
      });
    } else {
      onCreateCategory({
        name: catName.trim(),
        color: catColor,
        icon: catIcon,
      });
    }

    setShowCategoryModal(false);
  };

  return (
    <div className="space-y-6 pb-24 max-w-xl mx-auto px-4 pt-4">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={26} />
          Panel de Estadísticas & Métricas
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Analiza tu rendimiento, la evolución de tus hábitos y la correlación con tu felicidad
        </p>
      </div>

      {/* Tabs Selector */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl gap-1 overflow-x-auto no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'general'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          General
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'categories'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Categorías
        </button>
        <button
          onClick={() => setActiveTab('happiness')}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'happiness'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Felicidad
        </button>
        <button
          onClick={() => setActiveTab('manage_categories')}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'manage_categories'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Gestión
        </button>
      </div>

      {/* TAB 1: GENERAL STATS */}
      {activeTab === 'general' && (
        <div className="space-y-5">
          {/* Main KPI Cards Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Tareas Hoy
              </span>
              <div className="text-2xl font-extrabold font-heading text-indigo-600 dark:text-indigo-400">
                {todayCompletedCount}
              </div>
              <p className="text-[11px] text-slate-500">Completadas hoy</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Racha Actual
              </span>
              <div className="text-2xl font-extrabold font-heading text-amber-500 flex items-center gap-1">
                <Flame size={22} className="fill-amber-500" />
                {currentStreak}d
              </div>
              <p className="text-[11px] text-slate-500">Días consecutivos</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                % Cumplimiento Total
              </span>
              <div className="text-2xl font-extrabold font-heading text-emerald-600 dark:text-emerald-400">
                {generalCompletionRate}%
              </div>
              <p className="text-[11px] text-slate-500">{totalTasksCompleted} de {totalTasksCreated} tareas</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Día Más Productivo
              </span>
              <div className="text-lg font-extrabold font-heading text-purple-600 dark:text-purple-400 truncate">
                {mostProductiveDayName}
              </div>
              <p className="text-[11px] text-slate-500">Histórico de hábitos</p>
            </div>
          </div>

          {/* Productivity vs Happiness Comparison Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-heading text-slate-900 dark:text-white">
                  Productividad vs. Felicidad (Últimos 7 días)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Relación entre tareas logradas y nivel de bienestar
                </p>
              </div>
            </div>

            <div className="h-52 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={correlationData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      color: '#fff',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Tareas" fill="#6366f1" radius={[6, 6, 0, 0]} name="Tareas Realizadas" />
                  <Bar dataKey="Felicidad" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Nota Felicidad" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES STATS */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {categories.map((cat) => {
              const catTasks = tasks.filter((t) => t.categoryId === cat.id);
              const completedCatTasks = catTasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;
              const pendingCatTasks = catTasks.length - completedCatTasks;
              const rate = catTasks.length > 0 ? Math.round((completedCatTasks / catTasks.length) * 100) : 0;

              return (
                <div
                  key={cat.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
                        style={{ backgroundColor: cat.color }}
                      >
                        <CategoryIcon name={cat.icon} size={20} color="#ffffff" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {completedCatTasks} completadas • {pendingCatTasks} pendientes
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-xl">
                      {rate}%
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${rate}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: HAPPINESS STATS */}
      {activeTab === 'happiness' && (
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-3xl p-6 space-y-2 shadow-lg shadow-amber-500/20">
            <span className="text-xs uppercase font-bold tracking-wider text-amber-100">
              Índice de Bienestar Histórico
            </span>
            <div className="text-4xl font-extrabold font-heading">
              {avgHappinessAllTime} / 10
            </div>
            <p className="text-xs text-amber-100">
              Promedio de felicidad basado en tus registros acumulados
            </p>
          </div>

          {/* Line Chart Evolution */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold font-heading text-slate-900 dark:text-white">
              Evolución de Felicidad (Línea de Tiempo)
            </h3>

            {happinessRecords.length > 0 ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={happinessRecords.slice(-14)}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                    <YAxis domain={[1, 10]} tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        color: '#fff',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#f59e0b' }}
                      name="Felicidad"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">
                Aún no has registrado notas de felicidad. ¡Califica tu día en la pantalla Today!
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CATEGORY MANAGEMENT & SAFE DOUBLE CONFIRMATION DELETION */}
      {activeTab === 'manage_categories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-heading text-slate-900 dark:text-white">
              Categorías ({categories.length})
            </h2>
            <button
              onClick={() => handleOpenCatModal()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Plus size={16} />
              <span>Nueva Categoría</span>
            </button>
          </div>

          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} size={20} color="#ffffff" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {tasks.filter((t) => t.categoryId === cat.id).length} tareas asociadas
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenCatModal(cat)}
                    className="p-2 text-slate-400 hover:text-indigo-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Editar categoría"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => {
                      triggerHaptic(20);
                      setCategoryToDelete(cat);
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Eliminar categoría (Doble confirmación)"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORY FORM MODAL (Create / Edit) */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
              {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Salud, Estudio, Trabajo..."
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCatColor(color)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        catColor === color ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">
                  Icono
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setCatIcon(icon)}
                      className={`p-2.5 rounded-xl border transition-all ${
                        catIcon === icon
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 scale-110'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      <CategoryIcon name={icon} size={20} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANDATORY SAFE DOUBLE-CONFIRMATION CATEGORY DELETION MODAL */}
      <CategoryDeleteModal
        isOpen={!!categoryToDelete}
        category={categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirmDelete={(id) => {
          onDeleteCategory(id);
          setCategoryToDelete(null);
        }}
      />
    </div>
  );
};
