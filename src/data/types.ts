// Tipos del dominio. Reflejan los modelos del backend Django (Usuario, Candidato, Vacante).

export type Role = 'admin' | 'reclutador';

export interface User {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  password: string; // demo: en una app real iría hasheada en el servidor
  telefono: string;
  rol: Role;
  fecha_registro: string;
}

export type CandidatoEstado =
  | 'postulado'
  | 'en_revision'
  | 'entrevista'
  | 'aceptado'
  | 'rechazado';

export interface Candidato {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  ubicacion: string;
  experiencia: string;
  habilidades: string;
  estado: CandidatoEstado;
  fecha_registro: string;
}

export type TipoEmpleo = 'tiempo_completo' | 'medio_tiempo' | 'remoto' | 'freelance';
export type VacanteEstado = 'abierta' | 'cerrada' | 'pausada';

export interface Vacante {
  id: number;
  titulo: string;
  descripcion: string;
  ubicacion: string;
  salario_min: string;
  salario_max: string;
  tipo_empleo: TipoEmpleo;
  estado: VacanteEstado;
  fecha_publicacion: string;
}
