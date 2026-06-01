// Pequeña "base de datos" local sobre AsyncStorage.
// Mantiene la app 100% autónoma: el APK funciona sin servidor.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Candidato, User, Vacante } from './types';

const KEYS = {
  users: '@nexthire/users',
  candidatos: '@nexthire/candidatos',
  vacantes: '@nexthire/vacantes',
  seeded: '@nexthire/seeded',
};

async function readList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

async function writeList<T>(key: string, list: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

function nextId(list: { id: number }[]): number {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

// ---------- Seed (datos de ejemplo en la primera ejecución) ----------

const seedUsers: User[] = [
  {
    id: 1,
    nombre: 'Admin',
    apellido: 'NextHire',
    correo: 'admin@nexthire.com',
    password: '123456',
    telefono: '5512345678',
    rol: 'admin',
    fecha_registro: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 2,
    nombre: 'Laura',
    apellido: 'Gómez',
    correo: 'reclutador@nexthire.com',
    password: '123456',
    telefono: '5598765432',
    rol: 'reclutador',
    fecha_registro: '2026-02-02T09:00:00.000Z',
  },
];

const seedCandidatos: Candidato[] = [
  {
    id: 1,
    nombre: 'Carlos',
    apellido: 'Méndez',
    correo: 'carlos.mendez@mail.com',
    telefono: '5511112222',
    ubicacion: 'CDMX',
    experiencia: '4 años como desarrollador frontend.',
    habilidades: 'React, TypeScript, CSS',
    estado: 'entrevista',
    fecha_registro: '2026-04-15T10:00:00.000Z',
  },
  {
    id: 2,
    nombre: 'Ana',
    apellido: 'Torres',
    correo: 'ana.torres@mail.com',
    telefono: '5533334444',
    ubicacion: 'Guadalajara',
    experiencia: '2 años en soporte y QA.',
    habilidades: 'Testing, Jira, Comunicación',
    estado: 'en_revision',
    fecha_registro: '2026-04-20T10:00:00.000Z',
  },
  {
    id: 3,
    nombre: 'Diego',
    apellido: 'Ramírez',
    correo: 'diego.ramirez@mail.com',
    telefono: '5555556666',
    ubicacion: 'Remoto',
    experiencia: '6 años como backend Python/Django.',
    habilidades: 'Python, Django, SQL, Docker',
    estado: 'aceptado',
    fecha_registro: '2026-05-01T10:00:00.000Z',
  },
  {
    id: 4,
    nombre: 'Sofía',
    apellido: 'Núñez',
    correo: 'sofia.nunez@mail.com',
    telefono: '5577778888',
    ubicacion: 'Monterrey',
    experiencia: 'Recién egresada en diseño UX/UI.',
    habilidades: 'Figma, Accesibilidad, Prototipado',
    estado: 'postulado',
    fecha_registro: '2026-05-12T10:00:00.000Z',
  },
];

const seedVacantes: Vacante[] = [
  {
    id: 1,
    titulo: 'Desarrollador React Native',
    descripcion: 'Construcción de apps móviles accesibles y responsivas.',
    ubicacion: 'CDMX / Híbrido',
    salario_min: '25000',
    salario_max: '40000',
    tipo_empleo: 'tiempo_completo',
    estado: 'abierta',
    fecha_publicacion: '2026-05-02T08:00:00.000Z',
  },
  {
    id: 2,
    titulo: 'Diseñador/a UX/UI',
    descripcion: 'Diseño de interfaces usables centradas en el usuario.',
    ubicacion: 'Remoto',
    salario_min: '20000',
    salario_max: '32000',
    tipo_empleo: 'remoto',
    estado: 'abierta',
    fecha_publicacion: '2026-05-08T08:00:00.000Z',
  },
  {
    id: 3,
    titulo: 'Reclutador/a IT',
    descripcion: 'Atracción de talento tecnológico.',
    ubicacion: 'Guadalajara',
    salario_min: '18000',
    salario_max: '26000',
    tipo_empleo: 'medio_tiempo',
    estado: 'pausada',
    fecha_publicacion: '2026-05-18T08:00:00.000Z',
  },
];

export async function ensureSeed(): Promise<void> {
  const seeded = await AsyncStorage.getItem(KEYS.seeded);
  if (seeded) return;
  await writeList(KEYS.users, seedUsers);
  await writeList(KEYS.candidatos, seedCandidatos);
  await writeList(KEYS.vacantes, seedVacantes);
  await AsyncStorage.setItem(KEYS.seeded, 'true');
}

// ---------- Usuarios ----------

export const usersRepo = {
  all: () => readList<User>(KEYS.users),
  async findByEmail(correo: string): Promise<User | undefined> {
    const list = await readList<User>(KEYS.users);
    return list.find((u) => u.correo.toLowerCase() === correo.toLowerCase());
  },
  async create(data: Omit<User, 'id' | 'fecha_registro'>): Promise<User> {
    const list = await readList<User>(KEYS.users);
    const user: User = { ...data, id: nextId(list), fecha_registro: new Date().toISOString() };
    list.push(user);
    await writeList(KEYS.users, list);
    return user;
  },
  async update(id: number, data: Partial<User>): Promise<User | undefined> {
    const list = await readList<User>(KEYS.users);
    const idx = list.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    list[idx] = { ...list[idx], ...data };
    await writeList(KEYS.users, list);
    return list[idx];
  },
};

// ---------- Repositorio CRUD genérico ----------

function makeCrudRepo<T extends { id: number }>(key: string) {
  return {
    all: () => readList<T>(key),
    async create(data: Omit<T, 'id'>): Promise<T> {
      const list = await readList<T>(key);
      const item = { ...(data as object), id: nextId(list) } as T;
      list.unshift(item);
      await writeList(key, list);
      return item;
    },
    async update(id: number, data: Partial<T>): Promise<T | undefined> {
      const list = await readList<T>(key);
      const idx = list.findIndex((i) => i.id === id);
      if (idx === -1) return undefined;
      list[idx] = { ...list[idx], ...data };
      await writeList(key, list);
      return list[idx];
    },
    async remove(id: number): Promise<void> {
      const list = await readList<T>(key);
      await writeList(key, list.filter((i) => i.id !== id));
    },
  };
}

export const candidatosRepo = makeCrudRepo<Candidato>(KEYS.candidatos);
export const vacantesRepo = makeCrudRepo<Vacante>(KEYS.vacantes);
