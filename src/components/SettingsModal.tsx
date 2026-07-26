import React, { useState } from 'react';
import { StorageService, triggerHaptic } from '../services/storage';
import { X, Moon, Sun, Download, Upload, Trash2, Smartphone, ShieldCheck, RefreshCw } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onDataImported: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onToggleDarkMode,
  onDataImported,
}) => {
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportBackup = () => {
    triggerHaptic(20);
    const jsonStr = StorageService.exportFullBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momentum_copia_seguridad_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = StorageService.importFullBackup(content);
        if (success) {
          triggerHaptic([30, 30]);
          setImportStatus('✅ Copia de seguridad importada con éxito.');
          onDataImported();
        } else {
          setImportStatus('❌ Error al importar la copia. Archivo inválido.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
    if (window.confirm('⚠️ ¿Estás seguro de restablecer todos los datos locales de Momentum?')) {
      triggerHaptic([50, 50, 50]);
      StorageService.clearAllData();
      onDataImported();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-200 px-safe pt-safe pb-safe">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
              Ajustes & Copias de Seguridad
            </h2>
            <p className="text-xs text-slate-500">
              Personaliza tu experiencia PWA y gestiona tus datos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {/* Theme Toggle */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDarkMode ? <Moon size={20} className="text-indigo-400" /> : <Sun size={20} className="text-amber-500" />}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isDarkMode ? 'Modo Oscuro' : 'Modo Claro'}
              </p>
              <p className="text-[11px] text-slate-500">Cambia la apariencia visual</p>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHaptic(15);
              onToggleDarkMode();
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all"
          >
            Cambiar
          </button>
        </div>

        {/* Backup & Data Controls */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Copia de Seguridad Local
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportBackup}
              className="p-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-900/40 rounded-2xl text-left hover:border-indigo-400 transition-all group"
            >
              <Download size={18} className="text-indigo-600 dark:text-indigo-400 mb-1" />
              <p className="text-xs font-bold text-slate-900 dark:text-white">Exportar JSON</p>
              <p className="text-[10px] text-slate-500">Guardar copia local</p>
            </button>

            <label className="p-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-900/40 rounded-2xl text-left hover:border-indigo-400 transition-all cursor-pointer">
              <Upload size={18} className="text-indigo-600 dark:text-indigo-400 mb-1" />
              <p className="text-xs font-bold text-slate-900 dark:text-white">Importar JSON</p>
              <p className="text-[10px] text-slate-500">Restaurar datos</p>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>

          {importStatus && (
            <p className="text-xs font-medium text-center p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {importStatus}
            </p>
          )}
        </div>

        {/* PWA Info */}
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 rounded-2xl flex items-center gap-3">
          <Smartphone size={22} className="text-emerald-600 dark:text-emerald-400 flex-none" />
          <div className="text-xs">
            <p className="font-bold text-slate-900 dark:text-white">Progressive Web App (PWA)</p>
            <p className="text-slate-500 dark:text-slate-400 text-[11px]">
              Puedes añadir Momentum a tu pantalla de inicio desde las opciones del navegador para usarla como una app nativa.
            </p>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleClearAll}
            className="w-full py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-2xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Trash2 size={16} />
            <span>Restablecer Todos los Datos de la App</span>
          </button>
        </div>
      </div>
    </div>
  );
};
