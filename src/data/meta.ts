// Mapeo de estados/tipos a claves de traducción y colores.
import { CandidatoEstado, TipoEmpleo, VacanteEstado } from './types';

export const candidatoEstados: { value: CandidatoEstado; key: string; color: string }[] = [
  { value: 'postulado', key: 'statusApplied', color: '#0369A1' },
  { value: 'en_revision', key: 'statusReview', color: '#B45309' },
  { value: 'entrevista', key: 'statusInterview', color: '#7C3AED' },
  { value: 'aceptado', key: 'statusHired', color: '#15803D' },
  { value: 'rechazado', key: 'statusRejected', color: '#DC2626' },
];

export const tiposEmpleo: { value: TipoEmpleo; key: string }[] = [
  { value: 'tiempo_completo', key: 'typeFullTime' },
  { value: 'medio_tiempo', key: 'typePartTime' },
  { value: 'remoto', key: 'typeRemote' },
  { value: 'freelance', key: 'typeFreelance' },
];

export const vacanteEstados: { value: VacanteEstado; key: string; color: string }[] = [
  { value: 'abierta', key: 'vacStatusOpen', color: '#15803D' },
  { value: 'pausada', key: 'vacStatusPaused', color: '#B45309' },
  { value: 'cerrada', key: 'vacStatusClosed', color: '#DC2626' },
];

export const candidatoEstadoMeta = (v: CandidatoEstado) =>
  candidatoEstados.find((e) => e.value === v) ?? candidatoEstados[0];

export const vacanteEstadoMeta = (v: VacanteEstado) =>
  vacanteEstados.find((e) => e.value === v) ?? vacanteEstados[0];

export const tipoEmpleoMeta = (v: TipoEmpleo) =>
  tiposEmpleo.find((e) => e.value === v) ?? tiposEmpleo[0];
