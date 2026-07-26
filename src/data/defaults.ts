import { Category, Task, MotivationalQuote, Achievement } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-salud',
    name: 'Salud',
    color: '#10b981', // Emerald green
    icon: 'HeartPulse',
    isDefault: true,
  },
  {
    id: 'cat-deporte',
    name: 'Deporte',
    color: '#3b82f6', // Blue
    icon: 'Dumbbell',
    isDefault: true,
  },
  {
    id: 'cat-comida',
    name: 'Comida',
    color: '#f59e0b', // Amber/Orange
    icon: 'Utensils',
    isDefault: true,
  },
  {
    id: 'cat-mente',
    name: 'Mente & Estudio',
    color: '#8b5cf6', // Purple
    icon: 'Brain',
    isDefault: false,
  },
  {
    id: 'cat-trabajo',
    name: 'Trabajo & Proyectos',
    color: '#6366f1', // Indigo
    icon: 'Briefcase',
    isDefault: false,
  },
  {
    id: 'cat-personal',
    name: 'Personal',
    color: '#ec4899', // Pink
    icon: 'User',
    isDefault: false,
  },
];

export const STANDARD_UNITS = [
  'Veces',
  'Litros',
  'ml',
  'Gramos',
  'kg',
  'Minutos',
  'Horas',
  'Kilómetros',
  'Páginas',
  'Euros',
];

export const STEP_OPTIONS = [
  { label: 'De 1 en 1', value: 'step_1', calc: (target: number) => 1 },
  { label: 'De 2 en 2', value: 'step_2', calc: (target: number) => 2 },
  { label: 'De 5 en 5', value: 'step_5', calc: (target: number) => 5 },
  { label: 'De 10 en 10', value: 'step_10', calc: (target: number) => 10 },
  { label: 'De 100 en 100', value: 'step_100', calc: (target: number) => 100 },
  { label: 'En 3 partes', value: 'blocks_3', calc: (target: number) => Math.ceil(target / 3) },
  { label: 'En 4 bloques', value: 'blocks_4', calc: (target: number) => Math.ceil(target / 4) },
];

export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  {
    id: 'q1',
    quote: 'La disciplina es el puente entre tus metas y tus logros.',
    author: 'Jim Rohn',
  },
  {
    id: 'q2',
    quote: 'No tienes que ser grande para empezar, pero tienes que empezar para ser grande.',
    author: 'Zig Ziglar',
  },
  {
    id: 'q3',
    quote: 'Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.',
    author: 'Aristóteles',
  },
  {
    id: 'q4',
    quote: 'Pequeños pasos diarios llevan a resultados extraordinarios.',
    author: 'Anónimo',
  },
  {
    id: 'q5',
    quote: 'El secreto del cambio es enfocar toda tu energía no en luchar contra lo viejo, sino en construir lo nuevo.',
    author: 'Sócrates',
  },
  {
    id: 'q6',
    quote: 'El éxito es la suma de pequeños esfuerzos repetidos día tras día.',
    author: 'Robert Collier',
  },
  {
    id: 'q7',
    quote: 'Tu único límite eres tú mismo.',
    author: 'Anónimo',
  },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-task',
    title: 'Primer Paso',
    description: 'Completa tu primera tarea en Momentum.',
    icon: 'Sparkles',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-streak-3',
    title: 'Generando Inercia',
    description: 'Mantiene una racha de 3 días consecutivos.',
    icon: 'Flame',
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'ach-streak-7',
    title: 'Imparable',
    description: 'Logra una racha de 7 días consecutivos cumpliendo tareas.',
    icon: 'Zap',
    unlocked: false,
    progress: 0,
    maxProgress: 7,
  },
  {
    id: 'ach-tasks-25',
    title: 'Maestro de la Disciplina',
    description: 'Completa 25 tareas en total.',
    icon: 'Trophy',
    unlocked: false,
    progress: 0,
    maxProgress: 25,
  },
  {
    id: 'ach-happiness-7',
    title: 'Semana Radiante',
    description: 'Registra tu felicidad durante 7 días seguidos.',
    icon: 'Smile',
    unlocked: false,
    progress: 0,
    maxProgress: 7,
  },
  {
    id: 'ach-memories-3',
    title: 'Guardián de Momentos',
    description: 'Guarda 3 recuerdos o frases en tu Museo de Motivación.',
    icon: 'Bookmark',
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
];

export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatNiceDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatFullNiceDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const INITIAL_TASKS: Task[] = [
  {
    id: 'init-task-1',
    title: 'Beber 2 litros de agua',
    description: 'Mantener buena hidratación a lo largo del día',
    type: 'daily',
    categoryId: 'cat-salud',
    priority: 'alta',
    date: getTodayDateString(),
    time: '09:00',
    targetQuantity: 2000,
    unit: 'ml',
    stepQuantity: 500,
    stepModeLabel: 'De 500 en 500 ml',
    currentQuantity: 500,
    completed: false,
    order: 1,
    createdAt: new Date().toISOString(),
    lastResetDate: getTodayDateString(),
  },
  {
    id: 'init-task-2',
    title: '30 minutos de ejercicio',
    description: 'Caminar, correr o entrenamiento de fuerza',
    type: 'daily',
    categoryId: 'cat-deporte',
    priority: 'muy_alta',
    date: getTodayDateString(),
    time: '18:00',
    targetQuantity: 30,
    unit: 'Minutos',
    stepQuantity: 10,
    stepModeLabel: 'De 10 en 10 Minutos',
    currentQuantity: 30,
    completed: true,
    completedAt: new Date().toISOString(),
    order: 2,
    createdAt: new Date().toISOString(),
    lastResetDate: getTodayDateString(),
  },
  {
    id: 'init-task-3',
    title: 'Leer 15 páginas de un libro',
    description: 'Avanzar en el hábito de lectura diario',
    type: 'daily',
    categoryId: 'cat-mente',
    priority: 'media',
    date: getTodayDateString(),
    time: '21:00',
    targetQuantity: 15,
    unit: 'Páginas',
    stepQuantity: 5,
    stepModeLabel: 'De 5 en 5 Páginas',
    currentQuantity: 0,
    completed: false,
    order: 3,
    createdAt: new Date().toISOString(),
    lastResetDate: getTodayDateString(),
  },
  {
    id: 'init-task-4',
    title: 'Organizar agenda semanal y metas',
    description: 'Revisar objetivos del mes y planificar entregables',
    type: 'unique',
    categoryId: 'cat-trabajo',
    priority: 'alta',
    date: getTodayDateString(),
    time: '10:30',
    targetQuantity: 1,
    unit: 'Veces',
    stepQuantity: 1,
    stepModeLabel: 'De 1 en 1',
    currentQuantity: 0,
    completed: false,
    order: 4,
    createdAt: new Date().toISOString(),
  },
];
