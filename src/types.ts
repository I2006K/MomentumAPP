export type TaskType = 'daily' | 'unique';

export type TaskPriority = 'baja' | 'media' | 'alta' | 'muy_alta';

export type StepMode = 
  | 'step_1' 
  | 'step_2' 
  | 'step_5' 
  | 'step_10' 
  | 'step_100' 
  | 'blocks_3' 
  | 'blocks_4' 
  | 'custom';

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  categoryId: string;
  priority: TaskPriority;
  date: string; // YYYY-MM-DD (for unique tasks or creation date)
  time?: string; // HH:mm
  targetQuantity: number;
  unit: string;
  stepQuantity: number;
  stepModeLabel?: string;
  currentQuantity: number;
  completed: boolean;
  completedAt?: string; // ISO string when completed
  lastResetDate?: string; // YYYY-MM-DD for daily auto-reset
  order: number;
  createdAt: string;
}

export interface TaskHistoryEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  type: TaskType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  quantityCompleted: number;
  completedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string; // Lucide icon name
  isDefault?: boolean;
}

export interface HappinessRecord {
  date: string; // YYYY-MM-DD
  score: number; // 1 - 10
  updatedAt: string;
}

export interface MemoryRecord {
  id: string;
  date: string; // YYYY-MM-DD
  eventTitle: string;
  quote: string;
  imageUrl?: string;
  emoji?: string;
  taskId?: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

export interface MotivationalQuote {
  id: string;
  quote: string;
  author: string;
}

export type ActiveTab = 'today' | 'calendar' | 'motivation' | 'stats';
