'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { useAuthStore } from '../../store/authStore';
import { 
  User, 
  Clock, 
  Save, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function SettingsPage() {
  const { user, updateProfile, error, loading } = useAuthStore();
  
  const [fullName, setFullName] = useState('');
  const [wakeUpTime, setWakeUpTime] = useState('07:00');
  const [sleepTime, setSleepTime] = useState('23:00');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      // Format LocalTime strings (HH:mm:ss or HH:mm) to HH:mm
      setWakeUpTime(user.wakeUpTime ? user.wakeUpTime.substring(0, 5) : '07:00');
      setSleepTime(user.sleepTime ? user.sleepTime.substring(0, 5) : '23:00');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');

    const success = await updateProfile({
      fullName,
      // Append seconds if needed by backend LocalTime
      wakeUpTime: wakeUpTime.length === 5 ? `${wakeUpTime}:00` : wakeUpTime,
      sleepTime: sleepTime.length === 5 ? `${sleepTime}:00` : sleepTime,
    });

    if (success) {
      setSuccessMessage('Profile settings updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    }
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <User className="w-8 h-8 text-primary" />
          Settings Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Adjust schedule constraints and account parameters.
          The AI Planner respects these constraints.
        </p>
      </div>

      <div className="max-w-2xl rounded-3xl glass-card border p-8">
        {/* Form Alert Notifications */}
        {error && (
          <div className="p-3.5 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-xs font-medium text-center">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="p-3.5 mb-5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-xs font-medium text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted-foreground">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm theme-input"
                placeholder="Full Name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Wake-Up Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted-foreground">
                  <Clock className="w-4.5 h-4.5" />
                </span>
                <input
                  type="time"
                  required
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-sm theme-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Sleep Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted-foreground">
                  <Clock className="w-4.5 h-4.5" />
                </span>
                <input
                  type="time"
                  required
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-sm theme-input"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl theme-card-item bg-gradient-to-r from-primary/10 to-transparent flex items-start gap-3 mt-6">
            <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>AI Constraint Notice:</strong> Changing your wake-up or sleep times will directly impact how the schedule optimization engines distribute task blocks. Overlaps are automatically resolved.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/95 text-white text-sm font-semibold shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
