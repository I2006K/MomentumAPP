import React, { useState, useEffect } from 'react';
import { MemoryRecord } from '../types';
import { getTodayDateString } from '../data/defaults';
import { triggerHaptic } from '../services/storage';
import { X, Sparkles, Image as ImageIcon, Smile, Calendar, BookOpen } from 'lucide-react';

interface MemoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (memory: Omit<MemoryRecord, 'id' | 'createdAt'>) => void;
  defaultEventTitle?: string;
  defaultTaskId?: string;
}

const PRESET_EMOJIS = ['🏆', '✨', '🔥', '🌟', '💪', '🎯', '🚀', '💖', '🌿', '🎉'];

const PRESET_IMAGES = [
  { label: 'Montaña & Éxito', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80' },
  { label: 'Amanecer & Paz', url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=600&q=80' },
  { label: 'Libro & Enfoque', url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80' },
  { label: 'Cultura & Arte', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80' },
];

export const MemoryFormModal: React.FC<MemoryFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultEventTitle = '',
  defaultTaskId,
}) => {
  const [eventTitle, setEventTitle] = useState('');
  const [quote, setQuote] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [imageUrl, setImageUrl] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [customImage, setCustomImage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setEventTitle(defaultEventTitle || '');
      setQuote('');
      setDate(getTodayDateString());
      setImageUrl(PRESET_IMAGES[0].url);
      setEmoji('✨');
      setCustomImage('');
    }
  }, [isOpen, defaultEventTitle]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !quote.trim()) return;

    triggerHaptic(25);

    onSave({
      eventTitle: eventTitle.trim(),
      quote: quote.trim(),
      date: date || getTodayDateString(),
      imageUrl: customImage.trim() || imageUrl || undefined,
      emoji: emoji || '✨',
      taskId: defaultTaskId,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200 px-safe pt-safe pb-safe">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden max-h-[90vh] pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
                Guardar Recuerdo del Hito
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inmortaliza este logro en tu Museo de Motivación
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Event Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Evento / Tarea Completada
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="Ej: Completé mi primera maratón 10k..."
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <BookOpen size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
            </div>
          </div>

          {/* Quote / Phrase */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Frase o Reflexión para el Recuerdo <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="¿Qué sentiste en este instante? ¿Qué aprendizaje o victoria quieres recordar para siempre?"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none font-serif italic"
            />
          </div>

          {/* Date & Emoji */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Fecha del Recuerdo
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <Calendar size={16} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Emoji del Momento
              </label>
              <div className="flex gap-1 overflow-x-auto py-1">
                {PRESET_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmoji(em)}
                    className={`w-8 h-8 rounded-xl text-lg flex items-center justify-center transition-transform ${
                      emoji === em ? 'bg-amber-100 dark:bg-amber-950/80 scale-110 border border-amber-400' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Image Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Imagen Inspiradora (Opcional)
            </label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => {
                    setImageUrl(img.url);
                    setCustomImage('');
                  }}
                  className={`relative h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    imageUrl === img.url && !customImage
                      ? 'border-amber-500 ring-2 ring-amber-500/50 scale-[1.02]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-2">
                    <span className="text-[10px] text-white font-medium">{img.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="url"
                placeholder="O pega una URL de imagen personalizada..."
                value={customImage}
                onChange={(e) => setCustomImage(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <ImageIcon size={14} className="absolute left-3 top-2.5 text-slate-400" />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              No, omitir por ahora
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 active:scale-95"
            >
              <Sparkles size={16} />
              <span>Guardar en Museo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
