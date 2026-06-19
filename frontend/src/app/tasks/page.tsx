'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import { useTaskStore, Task } from '../../store/taskStore';
import { 
  Plus, 
  Trash2, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  ChevronRight,
  Sparkles,
  CheckCircle,
  FolderDot
} from 'lucide-react';

export default function TasksPage() {
  const { tasks, fetchTasks, addTask, updateTask, deleteTask, loading } = useTaskStore();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  
  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
  const [category, setCategory] = useState('STUDY');
  const [estimatedDuration, setEstimatedDuration] = useState(45);
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskObj: Task = {
      title,
      description,
      priority,
      category,
      status: 'TODO',
      estimatedDuration,
      deadline: deadline ? new Date(deadline).toISOString() : null,
    };

    const success = await addTask(taskObj);
    if (success) {
      // reset form
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setCategory('STUDY');
      setEstimatedDuration(45);
      setDeadline('');
      setShowAddForm(false);
    }
  };

  const handleUpdateStatus = async (task: Task, nextStatus: 'TODO' | 'IN_PROGRESS' | 'COMPLETED') => {
    if (task.id === undefined) return;
    await updateTask(task.id, { ...task, status: nextStatus });
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const todoTasks = filteredTasks.filter((t) => t.status === 'TODO');
  const inProgressTasks = filteredTasks.filter((t) => t.status === 'IN_PROGRESS');
  const completedTasks = filteredTasks.filter((t) => t.status === 'COMPLETED');

  const getPriorityColor = (p: string) => {
    if (p === 'HIGH') return 'bg-red-500/10 text-red-400 border-red-500/20';
    if (p === 'MEDIUM') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-green-500/10 text-green-400 border-green-500/20';
  };

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Task Space</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your daily tasks and backlog list.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white text-sm font-semibold shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Create Task
        </button>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm placeholder-muted-foreground theme-input"
          />
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-10 pr-8 py-2.5 rounded-xl text-sm theme-input appearance-none"
            >
              <option value="ALL" className="bg-card text-foreground">All Categories</option>
              <option value="WORK" className="bg-card text-foreground">Work</option>
              <option value="STUDY" className="bg-card text-foreground">Study</option>
              <option value="PERSONAL" className="bg-card text-foreground">Personal</option>
              <option value="HEALTH" className="bg-card text-foreground">Health</option>
              <option value="LIFESTYLE" className="bg-card text-foreground">Lifestyle</option>
            </select>
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Task Creation Form (Slide down / Modal) */}
      {showAddForm && (
        <div className="rounded-3xl glass-card border p-6 mb-8 relative">
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            New Task Details
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm placeholder-muted-foreground theme-input"
                placeholder="Study Algorithms"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm theme-input"
              >
                <option value="STUDY" className="bg-card text-foreground">Study</option>
                <option value="WORK" className="bg-card text-foreground">Work</option>
                <option value="PERSONAL" className="bg-card text-foreground">Personal</option>
                <option value="HEALTH" className="bg-card text-foreground">Health</option>
                <option value="LIFESTYLE" className="bg-card text-foreground">Lifestyle</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm placeholder-muted-foreground theme-input h-24 resize-none"
                placeholder="Brief description about the task"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl text-sm theme-input"
              >
                <option value="HIGH" className="bg-card text-foreground">High Priority</option>
                <option value="MEDIUM" className="bg-card text-foreground">Medium Priority</option>
                <option value="LOW" className="bg-card text-foreground">Low Priority</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Duration (Minutes)</label>
              <input
                type="number"
                min="5"
                required
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl text-sm placeholder-muted-foreground theme-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Deadline Date / Time</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm theme-input"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-5 py-2.5 rounded-xl border border-border/40 text-foreground text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/95 transition-all"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Column 1: TODO */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/40">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <FolderDot className="w-4 h-4 text-primary" />
              Todo List
            </h3>
            <span className="text-xs bg-muted/15 text-muted-foreground px-2 py-0.5 rounded-full border border-border/30">
              {todoTasks.length}
            </span>
          </div>

          <div className="space-y-4 min-h-[400px]">
            {todoTasks.map((t) => (
              <div key={t.id} className="p-5 rounded-2xl glass-card border hover:border-primary/30 transition-all space-y-4 group">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{t.title}</h4>
                    <button onClick={() => handleDelete(t.id!)} className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                  <span className={`px-2 py-0.5 rounded-full border ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-border/30 bg-muted/15 text-muted-foreground uppercase">
                    {t.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/40 pt-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.estimatedDuration}m</span>
                  </div>

                  <button
                    onClick={() => handleUpdateStatus(t, 'IN_PROGRESS')}
                    className="flex items-center gap-1 text-primary hover:text-indigo-400 font-semibold"
                  >
                    Start
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: IN PROGRESS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/40">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              In Progress
            </h3>
            <span className="text-xs bg-muted/15 text-muted-foreground px-2 py-0.5 rounded-full border border-border/30">
              {inProgressTasks.length}
            </span>
          </div>

          <div className="space-y-4 min-h-[400px]">
            {inProgressTasks.map((t) => (
              <div key={t.id} className="p-5 rounded-2xl glass-card border hover:border-primary/30 transition-all space-y-4 group">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-semibold text-foreground text-sm">{t.title}</h4>
                    <button onClick={() => handleDelete(t.id!)} className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                  <span className={`px-2 py-0.5 rounded-full border ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-border/30 bg-muted/15 text-muted-foreground uppercase">
                    {t.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/40 pt-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.estimatedDuration}m</span>
                  </div>

                  <button
                    onClick={() => handleUpdateStatus(t, 'COMPLETED')}
                    className="flex items-center gap-1 text-green-500 hover:text-green-400 font-semibold"
                  >
                    Complete
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: COMPLETED */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/40">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Completed
            </h3>
            <span className="text-xs bg-muted/15 text-muted-foreground px-2 py-0.5 rounded-full border border-border/30">
              {completedTasks.length}
            </span>
          </div>

          <div className="space-y-4 min-h-[400px]">
            {completedTasks.map((t) => (
              <div key={t.id} className="p-5 rounded-2xl glass-card border hover:border-primary/30 transition-all space-y-4 group opacity-70">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-semibold text-foreground text-sm line-through text-muted-foreground">{t.title}</h4>
                    <button onClick={() => handleDelete(t.id!)} className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                  <span className={`px-2 py-0.5 rounded-full border ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-border/30 bg-muted/15 text-muted-foreground uppercase">
                    {t.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/40 pt-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </div>

                  <button
                    onClick={() => handleUpdateStatus(t, 'TODO')}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Revert
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
