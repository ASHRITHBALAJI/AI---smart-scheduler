'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import API from '../lib/api';
import { 
  Menu, 
  Moon, 
  Sun, 
  Bell, 
  Check, 
  Info,
  CalendarDays
} from 'lucide-react';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  type: 'REMINDER' | 'DEADLINE' | 'SUMMARY';
  scheduledTime: string;
}

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { theme, toggleTheme, user } = useAuthStore();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch user notifications
  const fetchNotifications = async () => {
    try {
      const response = await API.get('/api/notifications');
      setNotifications(response.data);
    } catch (err) {
      // Ignore if unauthenticated
    }
  };

  const markAsRead = async (id: number) => {
    try {
      await API.put(`/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // refresh every 20s

    return () => clearInterval(interval);
  }, []);

  // Handle clicks outside of dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 glass border-b">
      {/* Left side: Hamburger on mobile, Title on desktop */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-2 rounded-xl md:hidden text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 border border-border/40"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden md:flex items-center gap-2 text-muted-foreground text-sm font-medium">
          <CalendarDays className="w-4 h-4 text-primary" />
          <span>{formatDate()}</span>
        </div>
      </div>

      {/* Right side: Actions & User Menu */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-border/40 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-all"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2.5 rounded-xl border border-border/40 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifMenu && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl glass-card border p-4 shadow-xl z-50 text-foreground">
              <div className="flex items-center justify-between pb-3 border-b border-border/40">
                <h3 className="font-semibold text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold bg-indigo-500/10 text-primary px-2 py-0.5 rounded-full border border-indigo-500/20">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="mt-2 max-h-60 overflow-y-auto space-y-2 py-1 pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-muted-foreground">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => markAsRead(n.id)}
                      className={`
                        p-2.5 rounded-xl border text-left transition-all cursor-pointer flex gap-2.5
                        ${n.isRead 
                          ? 'bg-transparent border-transparent opacity-60' 
                          : 'theme-card-item'
                        }
                      `}
                    >
                      <div className="mt-0.5">
                        <Info className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold truncate">{n.title}</p>
                          {!n.isRead && <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
