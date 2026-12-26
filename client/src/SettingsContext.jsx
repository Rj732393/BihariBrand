import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { api('/settings').then(setSettings).catch(() => setError(true)); }, []);

  if (error) return <p style={{ padding: 40 }}>Server se connect nahi ho paya. Backend (node server.js) chalu karein.</p>;
  if (!settings) return null;
  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>;
}
