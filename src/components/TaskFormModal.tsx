import React, { useState, useEffect } from 'react';
import { Task, TaskType, TaskPriority, Category } from '../types';
import { STEP_OPTIONS, STANDARD_UNITS, getTodayDateString } from '../data/defaults';
import { StorageService, triggerHaptic } from '../services/storage';
import { X, Plus, Calendar as CalendarIcon, Clock, Layers, Sparkles, Check } from 'lucide-react';
import { CategoryIcon } from './CategoryIcon';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'order' | 'createdAt'>, taskId?: string) => void;
  taskToEdit?: Task | null;
  categories: Category[];
  onCategoryCreated: () => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  taskToEdit,
  categories,
  onCategoryCreated,
}) => {
  const [type, setType] = useState<TaskType>('daily');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('media');
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('');
  const [targetQuantity, setTargetQuantity] = useState<number>(1);
  const [unit, setUnit] = useState('Veces');
  const [customUnit, setCustomUnit] = useState('');
  const [showCustomUnitInput, setShowCustomUnitInput] = useState(false);
  const [stepOptionKey, setStepOptionKey] = useState('step_1');
  const [customStepValue, setCustomStepValue] = useState<number>(1);

  // Available units list combining standard and user-saved custom units
  const [customUnitsList, setCustomUnitsList] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setCustomUnitsList(StorageService.getCustomUnits());
      if (taskToEdit) {
        setType(taskToEdit.type);
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description || '');
        setCategoryId(taskToEdit.categoryId);
        setPriority(taskToEdit.priority);
        setDate(taskToEdit.date || getTodayDateString());
        setTime(taskToEdit.time || '');
        setTargetQuantity(taskToEdit.targetQuantity || 1);
        setUnit(taskToEdit.unit || 'Veces');
        
        // Find matching step mode or custom
        const matchedStep = STEP_OPTIONS.find(
          (opt) => opt.calc(taskToEdit.targetQuantity) === taskToEdit.stepQuantity
        );
        if (matchedStep) {
          setStepOptionKey(matchedStep.value);
        } else {
          setStepOptionKey('custom');
          setCustomStepValue(taskToEdit.stepQuantity);
        }
      } else {
        // Defaults for new task
        setType('daily');
        setTitle('');
        setDescription('');
        setCategoryId(categories[0]?.id || '');
        setPriority('media');
        setDate(getTodayDateString());
        setTime('');
        setTargetQuantity(1);
        setUnit('Veces');
        setStepOptionKey('step_1');
        setShowCustomUnitInput(false);
        setCustomUnit('');
      }
    }
  }, [isOpen, taskToEdit, categories]);

  if (!isOpen) return null;

  const allUnits = Array.from(new Set([...STANDARD_UNITS, ...customUnitsList]));

  const calculateStepQuantity = (): { num: number; label: string } => {
    if (stepOptionKey === 'custom') {
      const val = Math.max(1, customStepValue);
      return { num: val, label: `De ${val} en ${val}` };
    }
    const option = STEP_OPTIONS.find((o) => o.value === stepOptionKey);
    if (!option) return { num: 1, label: 'De 1 en 1' };
    const stepNum = option.calc(targetQuantity);
    return { num: stepNum, label: option.label };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    triggerHaptic(20);

    let finalUnit = unit;
    if (showCustomUnitInput && customUnit.trim()) {
      finalUnit = customUnit.trim();
      StorageService.addCustomUnit(finalUnit);
    }

    const { num: stepQuantity, label: stepModeLabel } = calculateStepQuantity();

    onSave(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        categoryId: categoryId || categories[0]?.id || '',
        priority,
        date: type === 'unique' ? date : getTodayDateString(),
        time: time || undefined,
        targetQuantity: Number(targetQuantity) || 1,
        unit: finalUnit,
        stepQuantity,
        stepModeLabel,
        currentQuantity: taskToEdit ? taskToEdit.currentQuantity : 0,
        completed: taskToEdit ? taskToEdit.completed : false,
        lastResetDate: type === 'daily' ? getTodayDateString() : undefined,
      },
      taskToEdit?.id
    );

    onClose();
  };

  const priorityOptions: { key: TaskPriority; label: string; color: string }[] = [
    { key: 'baja', label: 'Baja', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
    { key: 'media', label: 'Media', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' },
    { key: 'alta', label: 'Alta', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
    { key: 'muy_alta', label: 'Muy Alta', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200 px-safe pt-safe pb-safe">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              {taskToEdit ? 'Editar Tarea' : 'Nueva Tarea'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Organiza tus hábitos y metas para potenciar tu disciplina
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Task Type Switcher */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Tipo de Tarea
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
              <button
                type="button"
                onClick={() => setType('daily')}
                className={`py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  type === 'daily'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                🔄 Tarea Diaria (Hábito)
              </button>
              <button
                type="button"
                onClick={() => setType('unique')}
                className={`py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  type === 'unique'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                🎯 Tarea Única
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 px-1">
              {type === 'daily'
                ? 'Se repite todos los días y se reinicia a cero automáticamente cada nuevo día.'
                : 'Se realiza una única vez. Al completarse pasa al historial.'}
            </p>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Título <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Beber 2 litros de agua, Estudiar react..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Descripción (opcional)
            </label>
            <textarea
              rows={2}
              placeholder="Añade notas o detalles adicionales..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Categoría
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isSelected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 shadow-sm ring-1 ring-indigo-500'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span 
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: cat.color }}
                    />
                    <CategoryIcon name={cat.icon} size={14} color={cat.color} />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Prioridad
            </label>
            <div className="grid grid-cols-4 gap-2">
              {priorityOptions.map((p) => {
                const isSelected = priority === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPriority(p.key)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium border text-center transition-all ${
                      isSelected
                        ? `${p.color} border-slate-400 dark:border-slate-500 ring-2 ring-indigo-500 font-bold`
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            {type === 'unique' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Fecha
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <CalendarIcon size={16} className="absolute left-3 top-3 text-slate-400" />
                </div>
              </div>
            )}
            <div className={type === 'unique' ? '' : 'col-span-2'}>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Hora (opcional)
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Clock size={16} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Target Quantity & Unit */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Cantidad Objetivo
              </label>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                Meta: {targetQuantity} {showCustomUnitInput ? customUnit || 'unidad' : unit}
              </span>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-4">
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={targetQuantity}
                  onChange={(e) => setTargetQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-sm font-semibold text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="col-span-8">
                {!showCustomUnitInput ? (
                  <div className="flex gap-1.5">
                    <select
                      value={unit}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setShowCustomUnitInput(true);
                        } else {
                          setUnit(e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {allUnits.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                      <option value="__custom__">➕ Crear unidad personalizada...</option>
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Ej: Vasos, Flexiones..."
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCustomUnitInput(false)}
                      className="px-2.5 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* "¿Cómo se completa?" (Completion Mode & Quick Steps) */}
          <div className="p-4 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
              <Layers size={18} className="text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-wider">¿Cómo se completa la tarea?</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Define los bloques o pasos para generar botones de avance rápido con 1 solo toque.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STEP_OPTIONS.map((opt) => {
                const isSelected = stepOptionKey === opt.value;
                const calculatedStep = opt.calc(targetQuantity);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStepOptionKey(opt.value)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-semibold'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                      +{calculatedStep} {showCustomUnitInput ? customUnit || 'unid' : unit} / toque
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setStepOptionKey('custom')}
                className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                  stepOptionKey === 'custom'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                }`}
              >
                <div>Paso Personalizado</div>
                <div className={`text-[10px] mt-0.5 ${stepOptionKey === 'custom' ? 'text-indigo-100' : 'text-slate-400'}`}>
                  Definir avance exacto
                </div>
              </button>
            </div>

            {stepOptionKey === 'custom' && (
              <div className="pt-2 flex items-center gap-3">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Sumar por cada toque:</span>
                <input
                  type="number"
                  min={1}
                  value={customStepValue}
                  onChange={(e) => setCustomStepValue(Math.max(1, Number(e.target.value)))}
                  className="w-24 px-3 py-1.5 bg-white dark:bg-slate-800 border border-indigo-300 dark:border-indigo-700 rounded-xl text-xs text-center font-bold text-indigo-600 dark:text-indigo-300"
                />
              </div>
            )}
          </div>

          {/* Modal Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold rounded-2xl shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-2"
            >
              <Check size={16} />
              <span>{taskToEdit ? 'Guardar Cambios' : 'Crear Tarea'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
