'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import { useScheduleStore, FixedCommitment } from '../../store/scheduleStore';
import API from '../../lib/api';
import { 
  CalendarDays, 
  Clock, 
  Plus, 
  Trash2, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Briefcase
} from 'lucide-react';

export default function CalendarPage() {
  const { 
    schedule, 
    fetchScheduleByDate, 
    generateSchedule, 
    commitments, 
    fetchCommitments, 
    addCommitment, 
    deleteCommitment,
    loading 
  } = useScheduleStore();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Fixed Commitment Form States
  const [showCommitForm, setShowCommitForm] = useState(false);
  const [commitTitle, setCommitTitle] = useState('');
  const [commitStart, setCommitStart] = useState('');
  const [commitEnd, setCommitEnd] = useState('');

  useEffect(() => {
    fetchCommitments();
  }, []);

  useEffect(() => {
    const formattedDate = selectedDate.toISOString().split('T')[0];
    fetchScheduleByDate(formattedDate);
  }, [selectedDate]);

  // Calendar calculations
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDayIndex = getFirstDayOfMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const days = [];
  // Fill empty slots for previous month's trailing days
  for (let i = 0; i < firstDayIndex; i++) {
    days.push(null);
  }
  // Fill current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }

  const isSelected = (day: Date | null) => {
    if (!day) return false;
    return day.getDate() === selectedDate.getDate() && 
           day.getMonth() === selectedDate.getMonth() && 
           day.getFullYear() === selectedDate.getFullYear();
  };

  const isToday = (day: Date | null) => {
    if (!day) return false;
    const today = new Date();
    return day.getDate() === today.getDate() && 
           day.getMonth() === today.getMonth() && 
           day.getFullYear() === today.getFullYear();
  };

  const handleAddCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitTitle || !commitStart || !commitEnd) return;

    const commitObj: FixedCommitment = {
      title: commitTitle,
      startTime: new Date(commitStart).toISOString(),
      endTime: new Date(commitEnd).toISOString(),
    };

    const success = await addCommitment(commitObj);
    if (success) {
      setCommitTitle('');
      setCommitStart('');
      setCommitEnd('');
      setShowCommitForm(false);
      
      // Regenerate today/selected schedule if needed
      const formattedDate = selectedDate.toISOString().split('T')[0];
      fetchScheduleByDate(formattedDate);
    }
  };

  const handleDeleteCommit = async (id: number) => {
    if (confirm('Delete this fixed commitment? This will affect upcoming schedules.')) {
      const success = await deleteCommitment(id);
      if (success) {
        const formattedDate = selectedDate.toISOString().split('T')[0];
        fetchScheduleByDate(formattedDate);
      }
    }
  };

  const handleGenerateSelected = async () => {
    const formattedDate = selectedDate.toISOString().split('T')[0];
    const success = await generateSchedule(formattedDate);
    if (success) {
      fetchScheduleByDate(formattedDate);
    }
  };

  const formatTime = (timeString: string) => {
    const d = new Date(timeString);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Calendar Planner</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Toggle dates to review schedules and set fixed events.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Month grid (2 columns wide) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl glass-card border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-foreground text-lg flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>

              <div className="flex gap-2">
                <button onClick={prevMonth} className="p-2 rounded-xl border border-border/40 hover:bg-black/5 dark:hover:bg-white/5 text-foreground">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={nextMonth} className="p-2 rounded-xl border border-border/40 hover:bg-black/5 dark:hover:bg-white/5 text-foreground">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days grid header */}
            <div className="grid grid-cols-7 text-center gap-2 text-xs font-bold text-muted-foreground mb-4 uppercase tracking-wider">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, idx) => (
                <div key={idx} className="aspect-square">
                  {day ? (
                    <button
                      onClick={() => setSelectedDate(day)}
                      className={`
                        w-full h-full rounded-2xl flex flex-col justify-between p-2 border transition-all text-left relative group
                        ${isSelected(day) 
                          ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20' 
                          : 'theme-card-item'
                        }
                      `}
                    >
                      <span className={`text-xs font-bold ${isToday(day) && !isSelected(day) ? 'bg-primary text-primary-foreground px-2 py-0.5 rounded-full' : ''}`}>
                        {day.getDate()}
                      </span>
                    </button>
                  ) : (
                    <div className="w-full h-full opacity-0 pointer-events-none" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Manage Fixed Commitments */}
          <div className="rounded-3xl glass-card border p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary" />
                Fixed Commitments
              </h2>
              <button 
                onClick={() => setShowCommitForm(!showCommitForm)}
                className="p-2 rounded-xl border border-border/40 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold text-foreground flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Lock Event
              </button>
            </div>

            {showCommitForm && (
              <form onSubmit={handleAddCommitment} className="p-4 rounded-2xl theme-card-item space-y-4 mb-6">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Configure Locked Commitment</h3>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={commitTitle}
                    onChange={(e) => setCommitTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs theme-input"
                    placeholder="Weekly Team Meeting"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Start Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={commitStart}
                      onChange={(e) => setCommitStart(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs theme-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">End Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={commitEnd}
                      onChange={(e) => setCommitEnd(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs theme-input"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 text-xs font-bold">
                  <button type="button" onClick={() => setShowCommitForm(false)} className="px-3 py-1.5 rounded-lg border border-border/40 text-foreground hover:bg-black/5 dark:hover:bg-white/5">Cancel</button>
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/90">Save</button>
                </div>
              </form>
            )}

            {commitments.length === 0 ? (
              <div className="text-center py-6 text-xs text-muted-foreground">
                No fixed commitments registered yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {commitments.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl theme-card-item flex items-center justify-between gap-4 group">
                    <div>
                      <h4 className="font-semibold text-sm text-foreground">{c.title}</h4>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wide block mt-1">
                        {new Date(c.startTime).toLocaleDateString()} | {formatTime(c.startTime)} - {formatTime(c.endTime)}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleDeleteCommit(c.id!)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selected Day's Schedule Overview */}
        <div className="space-y-6">
          <div className="rounded-3xl glass-card border p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-foreground">
                {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} Timetable
              </h2>
              {!schedule && (
                <button
                  onClick={handleGenerateSelected}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs text-primary font-bold flex items-center gap-1 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate AI
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <span className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-400 rounded-full animate-spin" />
              </div>
            ) : !schedule || !schedule.items || schedule.items.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xs text-muted-foreground">No schedule generated for this day.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {schedule.items.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl theme-card-item">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest block mb-1">
                      {formatTime(item.startTime)} - {formatTime(item.endTime)}
                    </span>
                    <h4 className="font-semibold text-sm text-foreground">{item.title}</h4>
                    <span className={`
                      text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider block mt-2 w-max
                      ${item.type === 'TASK' ? 'bg-primary/10 text-primary border-primary/20' : ''}
                      ${item.type === 'BREAK' ? 'bg-green-500/10 text-green-600 dark:text-green-300 border-green-500/20' : ''}
                      ${item.type === 'FIXED_COMMITMENT' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20' : ''}
                      ${item.type === 'BUFFER' ? 'bg-muted/15 text-muted-foreground border-border/20' : ''}
                    `}>
                      {item.type}
                    </span>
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
