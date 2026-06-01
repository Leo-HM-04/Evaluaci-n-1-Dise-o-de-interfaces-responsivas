import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ensureSeed, usersRepo } from '../data/db';
import { Role, User } from '../data/types';

const SESSION_KEY = '@nexthire/session';

export interface RegisterData {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  telefono: string;
  rol: Role;
}

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (correo: string, password: string) => Promise<void>;
  quickLogin: (role: Role) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await ensureSeed();
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) {
          const id = Number(raw);
          const all = await usersRepo.all();
          const found = all.find((u) => u.id === id);
          if (found) setUser(found);
        }
      } catch {
        // sin sesión
      } finally {
        setReady(true);
      }
    })();
  }, []);

  async function startSession(u: User) {
    await AsyncStorage.setItem(SESSION_KEY, String(u.id));
    setUser(u);
  }

  async function login(correo: string, password: string) {
    const found = await usersRepo.findByEmail(correo.trim());
    if (!found || found.password !== password) {
      throw new Error('invalidCredentials');
    }
    await startSession(found);
  }

  async function quickLogin(role: Role) {
    const correo = role === 'admin' ? 'admin@nexthire.com' : 'reclutador@nexthire.com';
    const found = await usersRepo.findByEmail(correo);
    if (found) await startSession(found);
  }

  async function register(data: RegisterData) {
    const exists = await usersRepo.findByEmail(data.correo.trim());
    if (exists) throw new Error('emailInUse');
    await usersRepo.create({ ...data, correo: data.correo.trim() });
  }

  async function updateProfile(data: Partial<User>) {
    if (!user) return;
    const updated = await usersRepo.update(user.id, data);
    if (updated) setUser(updated);
  }

  async function logout() {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, ready, login, quickLogin, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
