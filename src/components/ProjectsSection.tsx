import React, { useState } from 'react';
import { 
  FolderPlus, FolderCheck, Plus, Sparkles, Wallet, Trash2, ArrowUpRight, ArrowDownLeft, Check, Layers
} from 'lucide-react';
import { Project, Transaction } from '../types';

interface ProjectsSectionProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
  showToast: (msg: string) => void;
  hideBalances: boolean;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  setProjects,
  transactions,
  setTransactions,
  setCardBalance,
  showToast,
  hideBalances
}) => {
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [newCategory, setNewCategory] = useState('Ремонт & Дім');

  // Add Expense to Project state
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBudget) return;

    const budgetNum = parseFloat(newBudget);
    const newProj: Project = {
      id: 'proj-' + Date.now(),
      title: newTitle.trim(),
      targetBudget: budgetNum,
      spentAmount: 0,
      category: newCategory,
      color: 'from-purple-600 via-indigo-600 to-slate-900',
      createdAt: new Date().toLocaleDateString('uk-UA')
    };

    setProjects([newProj, ...projects]);
    setShowNewProjectModal(false);
    setNewTitle('');
    setNewBudget('');
    showToast(`Проект «${newProj.title}» успішно створено!`);
  };

  const handleAddProjectExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !expenseAmount || !expenseTitle.trim()) return;

    const amt = parseFloat(expenseAmount);
    const targetProj = projects.find(p => p.id === selectedProjectId);
    if (!targetProj) return;

    // Update project spent
    setProjects(prev => prev.map(p => p.id === selectedProjectId ? { ...p, spentAmount: p.spentAmount + amt } : p));

    // Deduct from card balance
    setCardBalance(prev => prev - amt);

    // Create transaction
    const newTx: Transaction = {
      id: 'PROJ-TX-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      title: `${targetProj.title}: ${expenseTitle}`,
      category: targetProj.category,
      amount: -amt,
      date: new Date().toLocaleString('uk-UA'),
      type: 'expense',
      location: `Проект «${targetProj.title}»`,
      details: `Витрата за бюджетом проекту «${targetProj.title}»`,
      projectId: targetProj.id,
      status: 'success'
    };

    setTransactions(prev => [newTx, ...prev]);
    setSelectedProjectId(null);
    setExpenseTitle('');
    setExpenseAmount('');
    showToast(`Витрату ${amt.toFixed(2)} ₴ додано до проекту «${targetProj.title}»!`);
  };

  const handleDeleteProject = (projId: string, projTitle: string) => {
    setProjects(prev => prev.filter(p => p.id !== projId));
    showToast(`Проект «${projTitle}» видалено.`);
  };

  return (
    <div className="space-y-4">
      {/* SECTION HEADER */}
      <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
        <span className="flex items-center gap-1.5 text-white font-bold">
          <Layers size={16} className="text-purple-400" /> Проекти & Бюджети ({projects.length})
        </span>
        <button
          onClick={() => setShowNewProjectModal(true)}
          className="text-[11px] font-bold text-purple-300 hover:text-white bg-purple-600/20 hover:bg-purple-600/30 px-2.5 py-1 rounded-full border border-purple-500/30 flex items-center gap-1 transition"
        >
          <Plus size={12} /> Створити проект
        </button>
      </div>

      {/* PROJECTS LIST HORIZONTAL SCROLL */}
      {projects.length === 0 ? (
        <div className="p-5 text-center bg-[#18181E] border border-white/5 rounded-2xl text-xs space-y-2">
          <div className="text-gray-400">Немає активних проектів накопичень та витрат.</div>
          <button
            onClick={() => setShowNewProjectModal(true)}
            className="text-purple-400 hover:text-purple-300 font-bold underline"
          >
            + Додати перший проект (напр. Ремонт, Відпустка)
          </button>
        </div>
      ) : (
        <div className="flex overflow-x-auto gap-3 pb-4 no-scrollbar snap-x">
          {projects.map(proj => {
            const percent = Math.min(100, Math.round((proj.spentAmount / proj.targetBudget) * 100));
            const projTx = transactions.filter(t => t.projectId === proj.id);

            return (
              <div
                key={proj.id}
                className="min-w-[280px] p-5 bg-[#18181E] hover:bg-[#202028] border border-white/5 rounded-[1.5rem] space-y-4 transition group relative shadow-md snap-center"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">
                      {proj.category}
                    </span>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                      {proj.title}
                    </h4>
                  </div>
                  
                  <button
                    onClick={() => handleDeleteProject(proj.id, proj.title)}
                    className="p-1.5 text-gray-500 hover:text-red-400 transition"
                    title="Видалити проект"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* PROGRESS BAR */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-gray-300 font-mono">
                    <span>Витрачено: {hideBalances ? '••••' : `${proj.spentAmount.toLocaleString()} ₴`}</span>
                    <span className="font-bold text-purple-300">Бюджет: {proj.targetBudget.toLocaleString()} ₴</span>
                  </div>
                  <div className="w-full bg-black/50 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        percent > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                      }`} 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-right text-gray-400 font-mono">
                    Використано {percent}% від ліміту
                  </div>
                </div>

                {/* ACTION: ADD PROJECT EXPENSE */}
                <div className="pt-3 border-t border-white/5 flex justify-between items-center text-xs">
                  <span className="text-gray-400 text-[10px]">
                    {projTx.length} {projTx.length === 1 ? 'операція' : 'операцій'}
                  </span>
                  <button
                    onClick={() => setSelectedProjectId(proj.id)}
                    className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition"
                  >
                    <Plus size={14} /> Списати у проект
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: NEW PROJECT */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[400px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FolderPlus size={20} className="text-purple-400" />
                <span className="text-sm font-bold text-white">Новий цільовий Проект</span>
              </div>
              <button onClick={() => setShowNewProjectModal(false)} className="p-1 text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Назва проекту</label>
                <input 
                  type="text"
                  placeholder="Наприклад: Ремонт у вітальні / Відпустка"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Цільовий бюджет (₴)</label>
                <input 
                  type="number"
                  placeholder="Наприклад: 50000"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Категорія</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="Ремонт & Дім">Ремонт & Дім</option>
                  <option value="Відпочинок & Подорожі">Відпочинок & Подорожі</option>
                  <option value="Авто & Транспорт">Авто & Транспорт</option>
                  <option value="Техніка & Гаджети">Техніка & Гаджети</option>
                  <option value="Освіта & Курси">Освіта & Курси</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-2xl transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> Створити проект
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD EXPENSE TO PROJECT */}
      {selectedProjectId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[400px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-sm font-bold text-white">
                Витрата для проекту «{projects.find(p => p.id === selectedProjectId)?.title}»
              </span>
              <button onClick={() => setSelectedProjectId(null)} className="p-1 text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddProjectExpense} className="space-y-3 text-xs">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Назва витрати / призначення</label>
                <input 
                  type="text"
                  placeholder="Наприклад: Купівля ламінату / Оплата готелю"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Сума списання (₴)</label>
                <input 
                  type="number"
                  placeholder="0.00"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 font-mono text-base font-bold"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
              >
                <Check size={16} /> Списати та записати в історію
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
