import React, { useState, useEffect } from 'react';
import { Task, Category, HappinessRecord, MemoryRecord, Achievement, ActiveTab, TaskHistoryEntry } from './types';
import { StorageService, triggerHaptic } from './services/storage';
import { BottomNav } from './components/BottomNav';
import { TodayView } from './components/views/TodayView';
import { CalendarView } from './components/views/CalendarView';
import { MotivationView } from './components/views/MotivationView';
import { StatsView } from './components/views/StatsView';
import { TaskFormModal } from './components/TaskFormModal';
import { MemoryFormModal } from './components/MemoryFormModal';
import { SettingsModal } from './components/SettingsModal';
import { SunMedium, Settings, Flame } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  
  // Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [happinessRecords, setHappinessRecords] = useState<HappinessRecord[]>([]);
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [history, setHistory] = useState<TaskHistoryEntry[]>([]);
  const [todayHappiness, setTodayHappiness] = useState<number | null>(null);

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [memoryEventTitle, setMemoryEventTitle] = useState('');
  const [memoryTaskId, setMemoryTaskId] = useState('');

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Dark mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') ||
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Load state from StorageService
  const reloadData = () => {
    const loadedTasks = StorageService.getTasks();
    const loadedCategories = StorageService.getCategories();
    const loadedHappiness = StorageService.getHappinessRecords();
    const loadedMemories = StorageService.getMemories();
    const loadedAchievements = StorageService.getAchievements();
    const loadedHistory = StorageService.getTaskHistory();
    const todayScore = StorageService.getTodayHappiness();

    setTasks(loadedTasks);
    setCategories(loadedCategories);
    setHappinessRecords(loadedHappiness);
    setMemories(loadedMemories);
    setAchievements(loadedAchievements);
    setHistory(loadedHistory);
    setTodayHappiness(todayScore);
  };

  useEffect(() => {
    reloadData();
  }, []);

  // Update Dark Mode HTML class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Streak Calculation based on completing >= 75% of daily/today tasks
  const calculateStreak = (): number => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Helper function to check if a specific date met the >= 75% completion threshold
    const isDateQualified = (dateStr: string): boolean => {
      const dayTasks = tasks.filter(
        (t) => t.type === 'daily' || (t.type === 'unique' && t.date === dateStr)
      );

      if (dayTasks.length === 0) return false;

      let completedCount = 0;

      if (dateStr === todayStr) {
        completedCount = dayTasks.filter(
          (t) => t.completed || t.currentQuantity >= t.targetQuantity
        ).length;
      } else {
        const historyForDate = history.filter((h) => h.date === dateStr);
        const completedTaskIds = new Set(historyForDate.map((h) => h.taskId));
        completedCount = completedTaskIds.size;
      }

      const ratio = completedCount / dayTasks.length;
      return ratio >= 0.749; // >= 75% threshold (e.g. 3/4 = 0.75 >= 0.75)
    };

    const isTodayActive = isDateQualified(todayStr);

    let streak = 0;
    const checkDate = new Date();

    // If today hasn't reached 75% yet, start checking from yesterday so the active streak is maintained
    if (!isTodayActive) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (isDateQualified(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const currentStreak = calculateStreak();

  // Achievement Evaluator
  const checkAchievements = (currentTasks: Task[], currentMemories: MemoryRecord[]) => {
    let currentAchs = StorageService.getAchievements();
    const completedTotal = currentTasks.filter((t) => t.completed || t.currentQuantity >= t.targetQuantity).length;

    let modified = false;

    currentAchs = currentAchs.map((a) => {
      let progress = a.progress;
      let unlocked = a.unlocked;

      if (a.id === 'ach-first-task') {
        progress = completedTotal >= 1 ? 1 : 0;
        unlocked = progress >= a.maxProgress;
      } else if (a.id === 'ach-streak-3') {
        progress = Math.min(3, currentStreak);
        unlocked = progress >= 3;
      } else if (a.id === 'ach-streak-7') {
        progress = Math.min(7, currentStreak);
        unlocked = progress >= 7;
      } else if (a.id === 'ach-tasks-25') {
        progress = Math.min(25, completedTotal);
        unlocked = progress >= 25;
      } else if (a.id === 'ach-happiness-7') {
        progress = Math.min(7, happinessRecords.length);
        unlocked = progress >= 7;
      } else if (a.id === 'ach-memories-3') {
        progress = Math.min(3, currentMemories.length);
        unlocked = progress >= 3;
      }

      if (progress !== a.progress || unlocked !== a.unlocked) {
        modified = true;
      }

      return {
        ...a,
        progress,
        unlocked,
        unlockedAt: unlocked && !a.unlocked ? new Date().toISOString() : a.unlockedAt,
      };
    });

    if (modified) {
      StorageService.saveAchievements(currentAchs);
      setAchievements(currentAchs);
    }
  };

  // --- TASK OPERATIONS ---
  const handleUpdateTaskQuantity = (taskId: string, newQuantity: number) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const completed = newQuantity >= t.targetQuantity;
        const updatedTask = {
          ...t,
          currentQuantity: newQuantity,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
        if (completed && (!t.completed || t.currentQuantity < t.targetQuantity)) {
          StorageService.recordTaskCompletion(updatedTask);
        }
        return updatedTask;
      }
      return t;
    });

    setTasks(updatedTasks);
    StorageService.saveTasks(updatedTasks);
    checkAchievements(updatedTasks, memories);
  };

  const handleSaveTask = (
    taskData: Omit<Task, 'id' | 'order' | 'createdAt'>,
    taskId?: string
  ) => {
    let updatedTasks: Task[] = [];
    if (taskId) {
      updatedTasks = tasks.map((t) =>
        t.id === taskId ? { ...t, ...taskData } : t
      );
    } else {
      const newTask: Task = {
        ...taskData,
        id: 'task-' + Date.now(),
        order: tasks.length + 1,
        createdAt: new Date().toISOString(),
      };
      updatedTasks = [newTask, ...tasks];
    }

    setTasks(updatedTasks);
    StorageService.saveTasks(updatedTasks);
    checkAchievements(updatedTasks, memories);
  };

  const handleDeleteTask = (taskId: string) => {
    triggerHaptic(15);
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    StorageService.saveTasks(updated);
  };

  const handleDuplicateTask = (taskToDup: Task) => {
    triggerHaptic(20);
    const duplicated: Task = {
      ...taskToDup,
      id: 'task-' + Date.now(),
      title: `${taskToDup.title} (Copia)`,
      currentQuantity: 0,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [duplicated, ...tasks];
    setTasks(updated);
    StorageService.saveTasks(updated);
  };

  // --- MEMORIES OPERATIONS ---
  const handleSaveMemory = (memoryData: Omit<MemoryRecord, 'id' | 'createdAt'>) => {
    const newMem = StorageService.saveMemory(memoryData);
    const updatedMemories = [newMem, ...memories];
    setMemories(updatedMemories);
    checkAchievements(tasks, updatedMemories);
  };

  const handleDeleteMemory = (id: string) => {
    triggerHaptic(15);
    StorageService.deleteMemory(id);
    setMemories(memories.filter((m) => m.id !== id));
  };

  // --- CATEGORIES OPERATIONS ---
  const handleCreateCategory = (catData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...catData,
      id: 'cat-' + Date.now(),
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    StorageService.saveCategories(updated);
  };

  const handleEditCategory = (updatedCat: Category) => {
    const updated = categories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    setCategories(updated);
    StorageService.saveCategories(updated);
  };

  const handleDeleteCategory = (categoryId: string) => {
    const updated = categories.filter((c) => c.id !== categoryId);
    setCategories(updated);
    StorageService.saveCategories(updated);
  };

  // --- HAPPINESS ---
  const handleSaveHappiness = (score: number) => {
    StorageService.saveHappiness(score);
    setTodayHappiness(score);
    setHappinessRecords(StorageService.getHappinessRecords());
  };

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col antialiased">
      {/* App Navigation Header Bar */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 header-safe-padding pb-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold font-heading text-lg shadow-md shadow-indigo-600/30">
              M
            </div>
            <div>
              <span className="text-base font-extrabold font-heading tracking-tight text-slate-900 dark:text-white">
                Momentum
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-xl border border-amber-200/50">
              <Flame size={14} className="fill-amber-500" />
              <span>{currentStreak}</span>
            </div>

            <button
              id="btn-open-settings"
              onClick={() => {
                triggerHaptic(10);
                setIsSettingsModalOpen(true);
              }}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Ajustes y copia de seguridad"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main View Container */}
      <main className="flex-1 max-w-xl w-full mx-auto px-safe pb-32">
        {activeTab === 'today' && (
          <TodayView
            tasks={tasks}
            categories={categories}
            todayHappiness={todayHappiness}
            currentStreak={currentStreak}
            onUpdateQuantity={handleUpdateTaskQuantity}
            onSaveHappiness={handleSaveHappiness}
            onEditTask={(t) => {
              setTaskToEdit(t);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onDuplicateTask={handleDuplicateTask}
            onOpenNewTaskModal={() => {
              setTaskToEdit(null);
              setIsTaskModalOpen(true);
            }}
            onCompleteTaskWithMemory={(task) => {
              setMemoryEventTitle(task.title);
              setMemoryTaskId(task.id);
              setIsMemoryModalOpen(true);
            }}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            tasks={tasks}
            categories={categories}
            happinessRecords={happinessRecords}
            onUpdateQuantity={handleUpdateTaskQuantity}
            onEditTask={(t) => {
              setTaskToEdit(t);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onDuplicateTask={handleDuplicateTask}
            onCompleteTaskWithMemory={(task) => {
              setMemoryEventTitle(task.title);
              setMemoryTaskId(task.id);
              setIsMemoryModalOpen(true);
            }}
            onOpenNewTaskModal={() => {
              setTaskToEdit(null);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeTab === 'motivation' && (
          <MotivationView
            memories={memories}
            achievements={achievements}
            currentStreak={currentStreak}
            onOpenMemoryModal={() => {
              setMemoryEventTitle('');
              setMemoryTaskId('');
              setIsMemoryModalOpen(true);
            }}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            tasks={tasks}
            categories={categories}
            history={history}
            happinessRecords={happinessRecords}
            currentStreak={currentStreak}
            onCreateCategory={handleCreateCategory}
            onEditCategory={handleEditCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewTaskModal={() => {
          setTaskToEdit(null);
          setIsTaskModalOpen(true);
        }}
      />

      {/* Task Creation & Editing Modal */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        categories={categories}
        onCategoryCreated={reloadData}
      />

      {/* Memory Creation Modal */}
      <MemoryFormModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
        onSave={handleSaveMemory}
        defaultEventTitle={memoryEventTitle}
        defaultTaskId={memoryTaskId}
      />

      {/* Settings & Backup Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onDataImported={reloadData}
      />
    </div>
  );
}
