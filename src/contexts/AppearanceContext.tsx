import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { AppearanceSettings } from '../lib/database.types';

interface AppearanceContextType {
  settings: AppearanceSettings | null;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const AppearanceContext = createContext<AppearanceContextType | undefined>(undefined);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    const { data } = await supabase
      .from('appearance_settings')
      .select('*')
      .maybeSingle();

    if (data) {
      setSettings(data);
      applyCSSVariables(data);
    }
    setLoading(false);
  };

  const applyCSSVariables = (settings: AppearanceSettings) => {
    const root = document.documentElement;

    root.style.setProperty('--color-dark-primary', settings.dark_primary_color);
    root.style.setProperty('--color-dark-accent', settings.dark_accent_color);
    root.style.setProperty('--color-light-primary', settings.light_primary_color);
    root.style.setProperty('--color-light-accent', settings.light_accent_color);
  };

  useEffect(() => {
    loadSettings();

    const subscription = supabase
      .channel('appearance_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appearance_settings',
      }, () => {
        loadSettings();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AppearanceContext.Provider value={{ settings, loading, refreshSettings: loadSettings }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (context === undefined) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }
  return context;
}
