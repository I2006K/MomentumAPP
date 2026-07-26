import { Task, Category, HappinessRecord, MemoryRecord, Achievement, TaskHistoryEntry } from '../types';
import { DEFAULT_CATEGORIES, INITIAL_TASKS, INITIAL_ACHIEVEMENTS, getTodayDateString } from '../data/defaults';
import confetti from 'canvas-confetti';

const STORAGE_KEYS = {
  TASKS: 'momentum_tasks_v1',
  CATEGORIES: 'momentum_categories_v1',
  HAPPINESS: 'momentum_happiness_v1',
  MEMORIES: 'momentum_memories_v1',
  ACHIEVEMENTS: 'momentum_achievements_v1',
  HISTORY: 'momentum_history_v1',
  CUSTOM_UNITS: 'momentum_custom_units_v1',
  THEME: 'momentum_theme_v1',
};

// Haptic feedback utility
export function triggerHaptic(pattern: number | number[] = 15) {
  if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if not supported
    }
  }
}

// Celebration Confetti
export function triggerCelebration() {
  triggerHaptic([30, 50, 30]);
  try {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
    });
  } catch {
    // fallback if canvas-confetti fails
  }
}

// Safe LocalStorage helpers
function getItem<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (err) {
    console.warn(`Error reading localStorage key "${key}":`, err);
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Error writing localStorage key "${key}":`, err);
  }
}

export class StorageService {
  // --- CATEGORIES ---
  static getCategories(): Category[] {
    const cats = getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
    if (!cats || cats.length === 0) {
      setItem(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return cats;
  }

  static saveCategories(categories: Category[]): void {
    setItem(STORAGE_KEYS.CATEGORIES, categories);
  }

  // --- TASKS ---
  static getTasks(): Task[] {
    const today = getTodayDateString();
    let tasks = getItem<Task[]>(STORAGE_KEYS.TASKS, []);
    
    // First load seed if empty
    if (!tasks || tasks.length === 0) {
      tasks = INITIAL_TASKS;
      setItem(STORAGE_KEYS.TASKS, tasks);
    }

    // Auto-reset daily tasks if date has changed
    let modified = false;
    tasks = tasks.map((task) => {
      if (task.type === 'daily') {
        if (!task.lastResetDate || task.lastResetDate !== today) {
          modified = true;
          return {
            ...task,
            currentQuantity: 0,
            completed: false,
            lastResetDate: today,
          };
        }
      }
      return task;
    });

    if (modified) {
      setItem(STORAGE_KEYS.TASKS, tasks);
    }

    return tasks;
  }

  static saveTasks(tasks: Task[]): void {
    setItem(STORAGE_KEYS.TASKS, tasks);
  }

  // --- HAPPINESS ---
  static getHappinessRecords(): HappinessRecord[] {
    return getItem<HappinessRecord[]>(STORAGE_KEYS.HAPPINESS, []);
  }

  static getTodayHappiness(): number | null {
    const today = getTodayDateString();
    const records = this.getHappinessRecords();
    const found = records.find((r) => r.date === today);
    return found ? found.score : null;
  }

  static saveHappiness(score: number): void {
    const today = getTodayDateString();
    let records = this.getHappinessRecords();
    const existingIndex = records.findIndex((r) => r.date === today);

    if (existingIndex >= 0) {
      records[existingIndex] = {
        date: today,
        score,
        updatedAt: new Date().toISOString(),
      };
    } else {
      records.push({
        date: today,
        score,
        updatedAt: new Date().toISOString(),
      });
    }

    setItem(STORAGE_KEYS.HAPPINESS, records);
  }

  // --- MEMORIES / RECUERDOS ---
  static getMemories(): MemoryRecord[] {
    return getItem<MemoryRecord[]>(STORAGE_KEYS.MEMORIES, []);
  }

  static saveMemory(memory: Omit<MemoryRecord, 'id' | 'createdAt'>): MemoryRecord {
    const memories = this.getMemories();
    const newMemory: MemoryRecord = {
      ...memory,
      id: 'mem-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };
    memories.unshift(newMemory);
    setItem(STORAGE_KEYS.MEMORIES, memories);
    return newMemory;
  }

  static deleteMemory(id: string): void {
    const memories = this.getMemories().filter((m) => m.id !== id);
    setItem(STORAGE_KEYS.MEMORIES, memories);
  }

  // --- HISTORY & METRICS ---
  static getTaskHistory(): TaskHistoryEntry[] {
    return getItem<TaskHistoryEntry[]>(STORAGE_KEYS.HISTORY, []);
  }

  static recordTaskCompletion(task: Task): void {
    const history = this.getTaskHistory();
    const entry: TaskHistoryEntry = {
      id: 'hist-' + Date.now(),
      taskId: task.id,
      taskTitle: task.title,
      type: task.type,
      categoryId: task.categoryId,
      date: getTodayDateString(),
      quantityCompleted: task.targetQuantity,
      completedAt: new Date().toISOString(),
    };
    history.push(entry);
    setItem(STORAGE_KEYS.HISTORY, history);
  }

  // --- ACHIEVEMENTS ---
  static getAchievements(): Achievement[] {
    const stored = getItem<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, []);
    if (!stored || stored.length === 0) {
      setItem(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
      return INITIAL_ACHIEVEMENTS;
    }
    return stored;
  }

  static saveAchievements(achievements: Achievement[]): void {
    setItem(STORAGE_KEYS.ACHIEVEMENTS, achievements);
  }

  // --- CUSTOM UNITS ---
  static getCustomUnits(): string[] {
    return getItem<string[]>(STORAGE_KEYS.CUSTOM_UNITS, []);
  }

  static addCustomUnit(unitName: string): string[] {
    const existing = this.getCustomUnits();
    const clean = unitName.trim();
    if (clean && !existing.includes(clean)) {
      const updated = [...existing, clean];
      setItem(STORAGE_KEYS.CUSTOM_UNITS, updated);
      return updated;
    }
    return existing;
  }

  // --- BACKUP & EXPORT/IMPORT ---
  static exportFullBackup() {
    const backupData = {
      tasks: this.getTasks(),
      categories: this.getCategories(),
      happiness: this.getHappinessRecords(),
      memories: this.getMemories(),
      history: this.getTaskHistory(),
      achievements: this.getAchievements(),
      customUnits: this.getCustomUnits(),
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    return JSON.stringify(backupData, null, 2);
  }

  static importFullBackup(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.tasks && Array.isArray(parsed.tasks)) {
        setItem(STORAGE_KEYS.TASKS, parsed.tasks);
      }
      if (parsed.categories && Array.isArray(parsed.categories)) {
        setItem(STORAGE_KEYS.CATEGORIES, parsed.categories);
      }
      if (parsed.happiness && Array.isArray(parsed.happiness)) {
        setItem(STORAGE_KEYS.HAPPINESS, parsed.happiness);
      }
      if (parsed.memories && Array.isArray(parsed.memories)) {
        setItem(STORAGE_KEYS.MEMORIES, parsed.memories);
      }
      if (parsed.history && Array.isArray(parsed.history)) {
        setItem(STORAGE_KEYS.HISTORY, parsed.history);
      }
      if (parsed.achievements && Array.isArray(parsed.achievements)) {
        setItem(STORAGE_KEYS.ACHIEVEMENTS, parsed.achievements);
      }
      if (parsed.customUnits && Array.isArray(parsed.customUnits)) {
        setItem(STORAGE_KEYS.CUSTOM_UNITS, parsed.customUnits);
      }
      return true;
    } catch (err) {
      console.error('Failed to import backup:', err);
      return false;
    }
  }

  static clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  }
}
