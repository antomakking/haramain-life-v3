import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { City, PrayerKey } from '../lib/prayer';

type Reminders = Partial<Record<PrayerKey, boolean>>;

interface AppStateValue {
  city: City;
  setCity: (c: City) => void;
  cart: Record<string, number>;
  cartCount: number;
  addToCart: (productId: string) => void;
  reminders: Reminders;
  toggleReminder: (key: PrayerKey) => void;
  adhanEnabled: boolean;
  setAdhanEnabled: (v: boolean) => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {}
  return fallback;
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState<City>(() => {
    const c = load<string>('haramain_city', 'makkah');
    return c === 'madinah' ? 'madinah' : 'makkah';
  });
  const [cart, setCart] = useState<Record<string, number>>(() => load('haramain_cart', {}));
  const [reminders, setReminders] = useState<Reminders>(() => load('haramain_reminders', { fajr: true, dhuhr: true }));
  const [adhanEnabled, setAdhanEnabledState] = useState<boolean>(() => load('haramain_adhan_enabled', true));

  useEffect(() => save('haramain_cart', cart), [cart]);
  useEffect(() => save('haramain_reminders', reminders), [reminders]);

  const setCity = useCallback((c: City) => {
    setCityState(c);
    save('haramain_city', c);
  }, []);

  const addToCart = useCallback((id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, []);

  const toggleReminder = useCallback((key: PrayerKey) => {
    setReminders((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const setAdhanEnabled = useCallback((v: boolean) => {
    setAdhanEnabledState(v);
    save('haramain_adhan_enabled', v);
  }, []);

  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0);

  const value = useMemo(
    () => ({ city, setCity, cart, cartCount, addToCart, reminders, toggleReminder, adhanEnabled, setAdhanEnabled }),
    [city, setCity, cart, cartCount, addToCart, reminders, toggleReminder, adhanEnabled, setAdhanEnabled],
  );
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState harus dipakai di dalam AppStateProvider');
  return ctx;
}
