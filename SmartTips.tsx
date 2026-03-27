
import React, { useState } from 'react';
import { Target, Trophy, Plus, ArrowRight, Wallet, Sparkles, X, Trash2 } from 'lucide-react';
import { useAppContext } from '../src/context/AppContext';
import { motion, AnimatePresence } from 'motion/react';

const SavingsGoal: React.FC = () => {
  const { 
    language, 
    savingsGoals: goals, 
    handleAddSavingsGoal, 
    handleUpdateSavingsGoalProgress, 
    handleDeleteSavingsGoal 
  } = useAppContext();
  
  const isAr = language === 'ar';
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({ titleEn: '', titleAr: '', targetWeight: '' });
  const [updatingGoalId, setUpdatingGoalId] = useState<string | null>(null);
  const [addWeight, setAddWeight] = useState('');

  const onAddGoal = () => {
    if (!newGoal.titleEn || !newGoal.targetWeight) return;
    handleAddSavingsGoal({
      title: { en: newGoal.titleEn, ar: newGoal.titleAr || newGoal.titleEn },
      targetWeight: parseFloat(newGoal.targetWeight)
    });
    setNewGoal({ titleEn: '', titleAr: '', targetWeight: '' });
    setIsAddingGoal(false);
  };

  const onUpdateProgress = (id: string) => {
    if (!addWeight) return;
    handleUpdateSavingsGoalProgress(id, parseFloat(addWeight));
    setAddWeight('');
    setUpdatingGoalId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
            <Target size={20} />
          </div>
          <h3 className="font-bold text-white text-sm uppercase tracking-widest">
            {isAr ? 'أهداف الادخار' : 'Savings Goals'}
          </h3>
        </div>
        <button 
          onClick={() => setIsAddingGoal(true)}
          className="p-2 bg-indigo-500 text-white rounded-xl hover:scale-110 transition-all shadow-lg shadow-indigo-500/20"
        >
          <Plus size={20} />
        </button>
      </div>

      <AnimatePresence>
        {isAddingGoal && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="glass-card rounded-3xl p-6 border-indigo-500/30 relative overflow-hidden"
          >
            <button 
              onClick={() => setIsAddingGoal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              <X size={20} />
            </button>
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-500" />
              {isAr ? 'إضافة هدف جديد' : 'Set New Goal'}
            </h4>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder={isAr ? 'اسم الهدف (بالإنجليزي)' : 'Goal Name (English)'}
                  value={newGoal.titleEn}
                  onChange={e => setNewGoal({...newGoal, titleEn: e.target.value})}
                  className="bg-slate-950/50 border border-white/10 rounded-xl p-3 text-sm focus:border-indigo-500 transition-all"
                />
                <input 
                  type="text" 
                  placeholder={isAr ? 'اسم الهدف (بالعربي)' : 'Goal Name (Arabic)'}
                  value={newGoal.titleAr}
                  onChange={e => setNewGoal({...newGoal, titleAr: e.target.value})}
                  className="bg-slate-950/50 border border-white/10 rounded-xl p-3 text-sm focus:border-indigo-500 transition-all"
                />
              </div>
              <input 
                type="number" 
                placeholder={isAr ? 'الوزن المستهدف (جرام)' : 'Target Weight (grams)'}
                value={newGoal.targetWeight}
                onChange={e => setNewGoal({...newGoal, targetWeight: e.target.value})}
                className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-sm focus:border-indigo-500 transition-all"
              />
              <button 
                onClick={onAddGoal}
                className="w-full py-3 bg-indigo-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all"
              >
                {isAr ? 'حفظ الهدف' : 'Save Goal'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map(goal => {
          const progress = Math.min(100, (goal.currentWeight / goal.targetWeight) * 100);
          const isCompleted = progress >= 100;

          return (
            <motion.div 
              layout
              key={goal.id} 
              className="glass-card rounded-3xl p-6 border-white/5 hover:border-indigo-500/30 transition-all group relative"
            >
              <button 
                onClick={() => handleDeleteSavingsGoal(goal.id)}
                className="absolute top-4 right-4 p-2 text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={16} />
              </button>

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-white mb-1">{isAr ? goal.title.ar : goal.title.en}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    <Wallet size={12} />
                    {goal.currentWeight.toFixed(2)}g / {goal.targetWeight}g
                  </div>
                </div>
                <div className={`p-2 rounded-xl ${isCompleted ? 'bg-emerald-500/20 text-emerald-500 shadow-lg shadow-emerald-500/10' : 'bg-indigo-500/20 text-indigo-500'}`}>
                  {isCompleted ? <Trophy size={18} /> : <Sparkles size={18} />}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-slate-500">{isAr ? 'التقدم' : 'Progress'}</span>
                  <span className={isCompleted ? 'text-emerald-500' : 'text-indigo-500'}>{Math.round(progress)}%</span>
                </div>
                <div className="h-2 bg-slate-900/50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                  />
                </div>
              </div>

              {updatingGoalId === goal.id ? (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 space-y-3 overflow-hidden"
                >
                  <input 
                    type="number" 
                    placeholder={isAr ? 'الوزن المضاف (جرام)' : 'Weight to add (grams)'}
                    value={addWeight}
                    onChange={e => setAddWeight(e.target.value)}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-xs focus:border-indigo-500 transition-all"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateProgress(goal.id)}
                      className="flex-1 py-2 bg-indigo-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest"
                    >
                      {isAr ? 'تأكيد' : 'Confirm'}
                    </button>
                    <button 
                      onClick={() => setUpdatingGoalId(null)}
                      className="px-4 py-2 bg-white/5 text-slate-400 rounded-xl text-[10px] font-bold uppercase tracking-widest"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <button 
                  onClick={() => setUpdatingGoalId(goal.id)}
                  className="w-full mt-6 py-3 bg-white/5 hover:bg-indigo-500 hover:text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100"
                >
                  {isAr ? 'إضافة مدخرات' : 'Add Savings'}
                  <ArrowRight size={14} className={isAr ? 'rotate-180' : ''} />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SavingsGoal;
