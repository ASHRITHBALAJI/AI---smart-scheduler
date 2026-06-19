'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import API from '../../lib/api';
import { 
  BarChart3, 
  Sparkles, 
  TrendingUp, 
  CalendarDays, 
  Clock, 
  CheckCircle,
  Lightbulb
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface AIRecommendationItem {
  id: number;
  context: string;
  recommendationText: string;
  category: 'PRODUCTIVITY' | 'WORKLOAD' | 'GENERAL';
  createdAt: string;
}

export default function AnalyticsPage() {
  const [todayReport, setTodayReport] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendationItem[]>([]);
  const [chartMounted, setChartMounted] = useState(false);

  useEffect(() => {
    fetchData();
    setChartMounted(true);
  }, []);

  const fetchData = async () => {
    try {
      const reportRes = await API.get('/api/analytics/today');
      setTodayReport(reportRes.data);

      const weeklyRes = await API.get('/api/analytics/weekly');
      const formatted = weeklyRes.data.map((r: any) => ({
        name: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
        score: r.productivityScore,
        rate: r.completionRate,
      }));
      setWeeklyData(formatted);

      const recsRes = await API.get('/api/analytics/recommendations');
      setRecommendations(recsRes.data);
    } catch (err) {
      // Ignore
    }
  };

  const getCategoryColor = (cat: string) => {
    if (cat === 'PRODUCTIVITY') return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (cat === 'WORKLOAD') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <BarChart3 className="w-8 h-8 text-primary" />
          Productivity Workspace
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Deep-dive stats and AI suggestions about your workflows.
        </p>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-5 rounded-2xl glass-card border flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-indigo-500/15 text-primary">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Productivity Index</span>
            <p className="text-xl font-bold text-foreground mt-0.5">{todayReport?.productivityScore ?? 0}%</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card border flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-green-500/15 text-green-600 dark:text-green-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Tasks Completed</span>
            <p className="text-xl font-bold text-foreground mt-0.5">{todayReport?.tasksCompleted ?? 0}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card border flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Focus Hours</span>
            <p className="text-xl font-bold text-foreground mt-0.5">{( (todayReport?.focusDurationMinutes ?? 0) / 60 ).toFixed(1)} hrs</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card border flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Pending Backlog</span>
            <p className="text-xl font-bold text-foreground mt-0.5">{(todayReport?.tasksCreated ?? 0) - (todayReport?.tasksCompleted ?? 0)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Area Chart (2 columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl glass-card border p-6">
            <h2 className="text-lg font-bold text-foreground mb-6">Weekly Score Trends</h2>
            <div className="h-64 w-full">
              {chartMounted && weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient id="colorScore2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                    <XAxis dataKey="name" stroke="currentColor" className="text-muted-foreground/60" fontSize={11} tickLine={false} />
                    <YAxis stroke="currentColor" className="text-muted-foreground/60" fontSize={11} tickLine={false} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border) / 0.5)', borderRadius: '12px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#8b5cf6" 
                      fillOpacity={1} 
                      fill="url(#colorScore2)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                  Generate schedules across multiple days to view score progressions.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Recommendations (1 column) */}
        <div className="space-y-6">
          <div className="rounded-3xl glass-card border p-6">
            <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-primary" />
              AI Recommendations
            </h2>

            {recommendations.length === 0 ? (
              <div className="text-center py-12 text-xs text-muted-foreground">
                No recommendations available yet. Try generating schedules.
              </div>
            ) : (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {recommendations.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl theme-card-item space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${getCategoryColor(r.category)}`}>
                        {r.category}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {r.recommendationText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
