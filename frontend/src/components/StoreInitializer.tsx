'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export default function StoreInitializer({ children }: { children: React.ReactNode }) {
  const loadUserFromStorage = useAuthStore((state) => state.loadUserFromStorage);

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  return <>{children}</>;
}
