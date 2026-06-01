import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type CandidatosStackParamList = {
  CandidatosList: undefined;
  CandidatoForm: { id?: number } | undefined;
};

export type VacantesStackParamList = {
  VacantesList: undefined;
  VacanteForm: { id?: number } | undefined;
};

export type PerfilStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
};

export type TabsParamList = {
  HomeTab: undefined;
  VacantesTab: NavigatorScreenParams<VacantesStackParamList> | undefined;
  CandidatosTab: NavigatorScreenParams<CandidatosStackParamList> | undefined;
  PerfilTab: NavigatorScreenParams<PerfilStackParamList> | undefined;
};
