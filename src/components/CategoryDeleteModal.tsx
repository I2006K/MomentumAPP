import React, { useState } from 'react';
import { Category } from '../types';
import { AlertTriangle, Trash2, X, ShieldAlert, ArrowRight } from 'lucide-react';
import { triggerHaptic } from '../services/storage';

interface CategoryDeleteModalProps {
  isOpen: boolean;
  category: Category | null;
  onClose: () => void;
  onConfirmDelete: (categoryId: string) => void;
}

export const CategoryDeleteModal: React.FC<CategoryDeleteModalProps> = ({
  isOpen,
  category,
  onClose,
  onConfirmDelete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  if (!isOpen || !category) return null;

  const handleNextStep = () => {
    triggerHaptic([30, 30]);
    setStep(2);
  };

  const handleFinalConfirm = () => {
    triggerHaptic([50, 50, 50]);
    onConfirmDelete(category.id);
    setStep(1);
    onClose();
  };

  const handleCancel = () => {
    setStep(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-200 px-safe pt-safe pb-safe">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200 dark:border-rose-950/50 p-6 space-y-5 relative overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleCancel}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
        >
          <X size={20} />
        </button>

        {step === 1 ? (
          /* STEP 1: First Confirmation */
          <div className="space-y-4 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>

            <div>
              <span className="text-[11px] font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
                Paso 1 de 2 — Confirmación Inicial
              </span>
              <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white mt-1">
                ¿Seguro que quieres eliminar la categoría "{category.name}"?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Esta categoría se eliminará de tu lista. Para continuar, deberás pasar por una segunda verificación de seguridad.
              </p>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
              >
                <span>Continuar a confirmación final</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          /* STEP 2: Second Mandatory Confirmation */
          <div className="space-y-4 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ShieldAlert size={26} />
            </div>

            <div>
              <span className="text-[11px] font-bold tracking-wider text-rose-600 dark:text-rose-400 uppercase">
                Paso 2 de 2 — Doble Confirmación Obligatoria
              </span>
              <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white mt-1">
                ¿Confirmas la eliminación definitiva de "{category.name}"?
              </h3>
              <div className="mt-3 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl">
                <p className="text-xs font-medium text-rose-800 dark:text-rose-300 leading-relaxed">
                  ⚠️ <strong>Esta acción no se puede deshacer.</strong> Todas las tareas asociadas perderán esta categoría. ¿Confirmas la eliminación?
                </p>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancelar y conservar
              </button>
              <button
                type="button"
                onClick={handleFinalConfirm}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/25 transition-all flex items-center gap-2 active:scale-95"
              >
                <Trash2 size={16} />
                <span>Sí, eliminar definitivamente</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
