import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Search, Plus, MoreHorizontal, User, Calendar, X, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';

export default function KanbanBoard() {
  const { t } = useLanguage();
  
  // Initial demo data
  const [tasks, setTasks] = useState([
    { id: 'TSK-001', title: 'Complete ERP Translation', description: 'Finalize Arabic translations for the POS module.', status: 'done', assignee: 'Admin', priority: 'high', date: '2026-03-29' },
    { id: 'TSK-002', title: 'Build Kanban Board', description: 'Create a drag and drop interface for tasks.', status: 'inProgress', assignee: 'Youssef Nabil', priority: 'high', date: '2026-03-30' },
    { id: 'TSK-003', title: 'Test Barcode Scanner', description: 'Validate the 50ms interval barcode reader in POS.', status: 'inReview', assignee: 'Jane Smith', priority: 'medium', date: '2026-03-29' },
    { id: 'TSK-004', title: 'Deploy Updates', description: 'Push the new POS and Kanban modules to production.', status: 'todo', assignee: 'Admin', priority: 'high', date: '2026-04-01' },
    { id: 'TSK-005', title: 'Renew SSL Certificate', description: 'SSL expires in 15 days.', status: 'todo', assignee: 'IT Support', priority: 'medium', date: '2026-04-10' }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', assignee: '', status: 'todo' });

  // Columns definition matched with translation keys
  const columns = [
    { id: 'todo', key: 'kanban.todo', color: 'bg-slate-100 dark:bg-slate-900', border: 'border-slate-200 dark:border-slate-800', accent: 'bg-slate-500' },
    { id: 'inProgress', key: 'kanban.inProgress', color: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-900', accent: 'bg-blue-500' },
    { id: 'inReview', key: 'kanban.inReview', color: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-900', accent: 'bg-amber-500' },
    { id: 'done', key: 'kanban.done', color: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-900', accent: 'bg-green-500' }
  ];

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 border border-red-200 dark:border-red-800';
      case 'medium': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800';
      case 'low': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // necessary to allow dropping
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('ring-2', 'ring-primary', 'ring-inset');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('ring-2', 'ring-primary', 'ring-inset');
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-primary', 'ring-inset');
    const taskId = e.dataTransfer.getData('taskId');
    
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        if(task.status !== status) toast.success(`Task moved to ${t(`kanban.${status}`) || status}`);
        return { ...task, status };
      }
      return task;
    }));
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    
    const task = {
      ...newTask,
      id: `TSK-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0]
    };
    
    setTasks([...tasks, task]);
    setIsModalOpen(false);
    setNewTask({ title: '', description: '', priority: 'medium', assignee: '', status: 'todo' });
    toast.success(t('settings.saved') || 'Saved!');
  };

  const deleteTask = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    toast.success(t('common.delete') + ' ✔');
  };

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.assignee.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-6 animate-page-enter">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('kanban.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('kanban.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 rtl:right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder={t('kanban.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 ltr:pl-9 rtl:pr-9 py-2 bg-card border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm transition-all"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">{t('kanban.newTask')}</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Area */}
      <div className="flex-1 flex gap-5 overflow-x-auto pb-4 hide-scrollbar snap-x">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          
          return (
            <div 
              key={col.id}
              className={cn("flex flex-col w-[320px] min-w-[320px] rounded-2xl border transition-all snap-center", col.color, col.border)}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              {/* Column Header */}
              <div className="p-4 flex items-center justify-between border-b border-border/30 bg-background/30 backdrop-blur-sm rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <div className={cn("w-3 h-3 rounded-full", col.accent)} />
                  <h3 className="font-bold text-foreground">{t(col.key)}</h3>
                </div>
                <span className="bg-background border border-border text-muted-foreground text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {colTasks.length}
                </span>
              </div>

              {/* Column Tasks */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {colTasks.map((task) => (
                  <div 
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onDragEnd={handleDragEnd}
                    className="bg-card border border-border shadow-sm rounded-xl p-4 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-primary/40 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide", getPriorityColor(task.priority))}>
                        {t(`kanban.${task.priority}`) || task.priority}
                      </span>
                      <button onClick={() => deleteTask(task.id)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded">
                        <X size={14} />
                      </button>
                    </div>
                    
                    <h4 className="font-bold text-foreground text-sm mb-1 leading-snug">{task.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">{task.description}</p>
                    
                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                        <Hash size={12} className="opacity-70" /> {task.id}
                      </div>
                      <div className="flex items-center gap-2">
                        {task.date && (
                           <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded border border-border/30">
                             <Calendar size={10} /> {task.date.substring(5)}
                           </div>
                        )}
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold border border-primary/20 shadow-sm" title={task.assignee}>
                          {task.assignee ? task.assignee.charAt(0).toUpperCase() : <User size={12} />}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {colTasks.length === 0 && (
                  <div className="h-24 border-2 border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground text-sm font-medium opacity-50">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
              <h2 className="text-lg font-bold text-foreground">{t('kanban.addTask')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddTask} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('kanban.taskTitle')}</label>
                <input type="text" required value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all shadow-sm" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('kanban.description')}</label>
                <textarea rows="3" value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all shadow-sm resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('common.status')}</label>
                  <select value={newTask.status} onChange={(e) => setNewTask({...newTask, status: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm shadow-sm cursor-pointer">
                    {columns.map(col => <option key={col.id} value={col.id}>{t(col.key)}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('kanban.priority')}</label>
                  <select value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm shadow-sm cursor-pointer">
                    <option value="low">{t('kanban.low')}</option>
                    <option value="medium">{t('kanban.medium')}</option>
                    <option value="high">{t('kanban.high')}</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('kanban.assignee')}</label>
                  <input type="text" value={newTask.assignee} onChange={(e) => setNewTask({...newTask, assignee: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all shadow-sm" 
                    placeholder="e.g. Youssef Nabil" />
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent">{t('common.cancel')}</button>
                <button type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95">{t('common.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
