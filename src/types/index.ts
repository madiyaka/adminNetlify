export type UserRole = 'ADMIN' | 'CLIENT';

export interface User {
  id: string;
  login: string;
  email: string;
  avatarUrl?: string | null;
  role: UserRole;
}

export interface LoginResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface WaterBodyPassport {
  surfaceArea?: number;
  area?: number;
  overgrowthArea?: number;
  altitude?: number;
  length?: number;
  maxWidth?: number;
  coastlineLength?: number;
  coastlineDev?: number;
  catchmentArea?: number;
  currentDepth?: number;
  maxDepth?: number;
  avgDepth?: number;
  volume?: number;
  salinity?: number;
  inflow?: string;
  outflow?: string;

  fisheryType?: string;
  fishProductivity?: number;
  economicDesc?: string;
  waterProtectionZone?: string;
  waterProtectionStrip?: string;

  ichthyofauna?: string;
  mammals?: string;
  invertebrates?: string;
}

export interface WaterBody {
  id: string;
  name: string;
  type?: string | null;
  region?: string | null;
  description?: string | null;
  district?: string | null;
  locationDesc?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  boundaries?: unknown;
  cadastralNumber?: string | null;
  passport?: WaterBodyPassport | null;
  measurements?: Measurement[];
}

export interface Measurement {
  id: string;
  waterBodyId: string;
  date?: string | null;
  waterLevel?: number | null;
  temperature?: number | null;
  pH?: number | null;
  oxygen?: number | null;
  transparency?: number | null;
  turbidity?: number | null;
  notes?: string | null;
}