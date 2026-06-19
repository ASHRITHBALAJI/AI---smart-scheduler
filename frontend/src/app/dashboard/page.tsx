'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import { useAuthStore } from '../../store/authStore';
import { useScheduleStore } from '../../store/scheduleStore';
import { useTaskStore } from '../../store/taskStore';
import API from '../../lib/api';
import Loader from '../../components/Loader';
import { 
  Sparkles, 
  Plus, 
  Play, 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  ArrowRight,
  TrendingUp,
  Clock,
  Briefcase
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { schedule, fetchTodaySchedule, generateSchedule, toggleItemCompletion, smartReschedule, loading: scheduleLoading } = useScheduleStore();
  const { tasks, fetchTasks, addTask } = useTaskStore();
  
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
  const [taskDuration, setTaskDuration] = useState(45);
  const [taskCategory, setTaskCategory] = useState('STUDY');

  const [todayReport, setTodayReport] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [chartMounted, setChartMounted] = useState(false);

  useEffect(() => {
    fetchTodaySchedule();
    fetchTasks();
    fetchAnalytics();
    setChartMounted(true);
  }, []);

  const fetchAnalytics = async () => {
    try {
      const reportRes = await API.get('/api/analytics/today');
      setTodayReport(reportRes.data);

      const weeklyRes = await API.get('/api/analytics/weekly');
      // format weekly data for Recharts
      const formatted = weeklyRes.data.map((r: any) => ({
        name: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
        score: r.productivityScore,
      }));
      setWeeklyData(formatted);
    } catch (err) {
      // Ignore
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const success = await addTask({
      title: taskTitle,
      description: 'Quick task added from dashboard',
      priority: taskPriority,
      category: taskCategory,
      status: 'TODO',
      estimatedDuration: taskDuration,
    });

    if (success) {
      setTaskTitle('');
      fetchTasks();
    }
  };

  const handleGenerate = async () => {
    const success = await generateSchedule();
    if (success) {
      fetchTodaySchedule();
      fetchAnalytics();
    }
  };

  const handleToggle = async (itemId: number) => {
    await toggleItemCompletion(itemId);
    // Refresh analytics to update productivity score
    fetchAnalytics();
  };

  const handleReschedule = async () => {
    if (!schedule) return;
    const now = new Date();
    // Round to ISO string
    const isoString = now.toISOString().split('.')[0];
    const success = await smartReschedule(schedule.date, isoString);
    if (success) {
      fetchTodaySchedule();
      fetchAnalytics();
    }
  };

  // Check if there are overdue incomplete tasks in the schedule
  const hasOverdueTasks = () => {
    if (!schedule || !schedule.items) return false;
    const now = new Date();
    return schedule.items.some(
      (item) => item.type === 'TASK' && !item.isCompleted && new Date(item.endTime) < now
    );
  };

  const formatTime = (timeString: string) => {
    const d = new Date(timeString);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const productivityScore = todayReport?.productivityScore ?? 0;

  return (
    <AppLayout>
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Hey, {user?.fullName || 'User'}! <span className="animate-bounce">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here is your AI-optimized schedule overview for today.
          </p>
        </div>

        <div className="flex gap-3">
          {hasOverdueTasks() && (
            <button
              onClick={handleReschedule}
              className="px-4 py-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-primary dark:text-indigo-300 text-sm font-semibold shadow hover:bg-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-primary" />
              Smart Reschedule
            </button>
          )}

          <button
            onClick={handleGenerate}
            disabled={scheduleLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white text-sm font-semibold shadow-lg hover:shadow-indigo-500/20 hover:from-primary/95 hover:to-indigo-600/95 active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Optimize Today
          </button>
        </div>
      </div>

      {scheduleLoading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Column 1 & 2: Schedule Timeline & Quick Add */}
          <div className="lg:col-span-2 space-y-8">
            {/* Timeline */}
            <div className="rounded-3xl glass-card border p-6">
              <h2 className="text-lg font-bold mb-6 text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Today's Schedule
              </h2>

              {!schedule || !schedule.items || schedule.items.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 mx-auto rounded-2xl theme-card-item border flex items-center justify-center text-muted-foreground mb-4">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <p className="text-sm text-muted-foreground font-semibold">No schedule generated yet</p>
                  <p className="text-xs text-muted-foreground/60 max-w-sm mx-auto mt-1">
                    Click the "Optimize Today" button at the top to let the AI organize your tasks.
                  </p>
                </div>
              ) : (
                <div className="relative border-l border-border/40 pl-6 ml-3 space-y-6">
                  {schedule.items.map((item) => {
                    const isTask = item.type === 'TASK';
                    return (
                      <div key={item.id} className="relative group">
                        {/* Dot Indicator */}
                        <div className={`
                          absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full border-2 bg-background transition-all
                          ${item.isCompleted 
                            ? 'border-green-500 bg-green-500/20' 
                            : isTask ? 'border-primary' : 'border-border/40'
                          }
                        `} />

                        {/* Card Content */}
                        <div className={`
                          p-4 rounded-2xl transition-all flex items-center justify-between gap-4
                          ${item.isCompleted 
                            ? 'bg-green-500/5 border border-green-500/10 opacity-70' 
                            : 'theme-card-item'
                          }
                        `}>
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-widest block mb-1">
                              {formatTime(item.startTime)} - {formatTime(item.endTime)}
                            </span>
                            <h3 className={`font-semibold text-sm truncate ${item.isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                              {item.title}
                            </h3>
                            {item.description && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`
                              text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider
                              ${item.type === 'TASK' ? 'bg-primary/10 text-primary border-primary/20' : ''}
                              ${item.type === 'BREAK' ? 'bg-green-500/10 text-green-600 dark:text-green-300 border-green-500/20' : ''}
                              ${item.type === 'FIXED_COMMITMENT' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20' : ''}
                              ${item.type === 'BUFFER' ? 'bg-muted/15 text-muted-foreground border-border/20' : ''}
                            `}>
                              {item.type}
                            </span>

                            {isTask && (
                              <button
                                onClick={() => handleToggle(item.id)}
                                className="p-1 rounded-full text-muted-foreground hover:text-foreground transition-colors"
                              >
                                {item.isCompleted ? (
                                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                                ) : (
                                  <Circle className="w-6 h-6 text-foreground/30 hover:text-foreground/60" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Add Form */}
            <div className="rounded-3xl glass-card border p-6">
              <h2 className="text-lg font-bold mb-4 text-foreground flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary" />
                Add Quick Task
              </h2>
              <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <input
                  type="text"
                  required
                  placeholder="What needs to be done?"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="md:col-span-2 px-4 py-2.5 rounded-xl text-sm placeholder-muted-foreground theme-input"
                />
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as any)}
                  className="px-3 py-2.5 rounded-xl text-sm theme-input"
                >
                  <option value="HIGH" className="bg-card text-foreground">High Priority</option>
                  <option value="MEDIUM" className="bg-card text-foreground">Medium Priority</option>
                  <option value="LOW" className="bg-card text-foreground">Low Priority</option>
                </select>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/20 text-primary dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/10 dark:text-white text-sm font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* Column 3: Stats & Analytics */}
          <div className="space-y-8">
            {/* Productivity score ring */}
            <div className="rounded-3xl glass-card border p-6 flex flex-col items-center text-center">
              <h2 className="text-lg font-bold text-foreground mb-6 w-full text-left">Productivity Index</h2>
              
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* SVG Progress Circle */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    className="stroke-border/40 fill-transparent"
                    strokeWidth="8"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    className="stroke-primary fill-transparent transition-all duration-1000"
                    strokeWidth="10"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - productivityScore / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-extrabold text-foreground tracking-tight">{productivityScore}%</span>
                  <span className="text-[10px] text-muted-foreground uppercase block font-semibold tracking-wider mt-0.5">Score</span>
                </div>
              </div>

              <div className="grid grid-cols-2 w-full mt-6 gap-4 border-t border-border/40 pt-6 text-left">
                <div>
                  <span className="text-xs text-muted-foreground">Focus Duration</span>
                  <p className="text-sm font-bold text-foreground mt-0.5">{todayReport?.focusDurationMinutes ?? 0}m</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Tasks Done</span>
                  <p className="text-sm font-bold text-foreground mt-0.5">{todayReport?.tasksCompleted ?? 0}</p>
                </div>
              </div>
            </div>

            {/* AI Insights Card */}
            <div className="rounded-3xl glass-card border p-6 bg-gradient-to-br from-primary/10 via-indigo-600/5 to-transparent relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-2xl pointer-events-none" />
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 mb-3">
                <Sparkles className="w-4.5 h-4.5 text-primary" />
                AI Coach Insight
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {todayReport?.aiFeedback || "You haven't generated a schedule yet. Generate an AI Schedule to let the coach analyze your day."}
              </p>
            </div>

            {/* Weekly performance */}
            <div className="rounded-3xl glass-card border p-6">
              <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Weekly Performance
              </h2>
              <div className="h-48 w-full">
                {chartMounted && weeklyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <XAxis 
                        dataKey="name" 
                        stroke="currentColor" 
                        className="text-muted-foreground/60"
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="currentColor" 
                        className="text-muted-foreground/60"
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border) / 0.5)', borderRadius: '12px' }}
                        labelStyle={{ fontSize: '10px', color: 'hsl(var(--muted-foreground))' }}
                        itemStyle={{ fontSize: '12px', color: 'hsl(var(--foreground))' }}
                      />
                      <Bar 
                        dataKey="score" 
                        fill="url(#colorScore)" 
                        radius={[6, 6, 0, 0]} 
                      />
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.2}/>
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                    Generate schedules to populate weekly stats.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
