/**
 * Central API service for Carbon Credit platform.
 * All requests go to the Express backend at port 2000.
 * The JWT token is stored in localStorage under the key 'cc_token'.
 */

export const BASE_URL = 'http://localhost:2000';

/** Retrieve the stored JWT token */
export function getToken(): string | null {
  return localStorage.getItem('cc_token');
}

/** Build Authorization headers for authenticated requests */
function authHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Generic GET helper */
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    headers: authHeaders(),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Request failed');
  }
  return data as T;
}

/** Generic POST helper */
async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: authHeaders(),
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Request failed');
  }
  return data as T;
}

/** Generic PATCH helper */
async function patch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PATCH',
    headers: authHeaders(),
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Request failed');
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// AUTH
// ---------------------------------------------------------------------------

export interface LoginResponse {
  status: string;
  message: string;
  email: string;
  position: string;
  token: string;
  role_data: Record<string, unknown>;
}

export async function loginUser(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Login failed');
  }
  return data as LoginResponse;
}

export async function forgotPassword(email: string): Promise<{ status: string; message: string }> {
  const res = await fetch(`${BASE_URL}/users/forgetPassword`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export async function resetPassword(
  token: string,
  updatedPassword: string
): Promise<{ status: string; message: string }> {
  const res = await fetch(`${BASE_URL}/users/resetPassword/${token}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ updatedPassword }),
  });
  const data = await res.json();
  if (!res.ok || data.status === 'fail') {
    throw new Error(data.message || 'Reset failed');
  }
  return data;
}

// ---------------------------------------------------------------------------
// REGISTRATION
// ---------------------------------------------------------------------------

export interface RegisterResponse {
  status: string;
  data: {
    message: string;
    registration_id?: number;
    role?: string;
  };
}

export async function registerIndustryUser(payload: {
  email: string;
  password: string;
  industry_name: string;
  sector: string;
}): Promise<RegisterResponse> {
  const res = await fetch(`${BASE_URL}/users/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ...payload, role: 'industry' }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }
  if (data.data?.message === 'Email already registered.') {
    throw new Error('Email already registered.');
  }
  return data as RegisterResponse;
}

export async function registerLandownerUser(payload: {
  email: string;
  password: string;
  organization_name: string;
}): Promise<RegisterResponse> {
  const res = await fetch(`${BASE_URL}/users/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ...payload, role: 'project_owner' }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }
  if (data.data?.message === 'Email already registered.') {
    throw new Error('Email already registered.');
  }
  return data as RegisterResponse;
}

// ---------------------------------------------------------------------------
// GOVERNMENT PORTAL
// ---------------------------------------------------------------------------

export interface GovStats {
  total_industries: number;
  total_landowners: number;
  total_approved: number;
  total_pending: number;
}

export interface PendingUser {
  id: number;
  email: string;
  role: string;
  kyc_status: number;
}

export interface IndustrySummary {
  industry_id: number;
  industry_name: string;
  sector: string;
  email: string;
  kyc_status: number;
}

export interface LandownerSummary {
  id: number;
  organization_name: string;
  total_land_area?: number;
  green_land_area?: number;
  location?: string;
  email: string;
  kyc_status: number;
}

export interface IndustryDetail {
  industry_id: number;
  registration_id: number;
  industry_name: string;
  sector: string;
  email: string;
  kyc_status: number;
  [key: string]: unknown;
}

export const govApi = {
  getDashboardStats: () =>
    get<{ status: string; stats: GovStats }>('/government/dashboard'),

  getPendingApprovals: () =>
    get<{ status: string; pending: PendingUser[] }>('/government/pending'),

  getIndustries: () =>
    get<{ status: string; industries: IndustrySummary[] }>('/government/industries'),

  getLandowners: () =>
    get<{ status: string; landowners: LandownerSummary[] }>('/government/landonwers'),

  getIndustryDetails: (id: number | string) =>
    get<{ status: string; industry: IndustryDetail }>(`/government/industry/${id}`),

  updateApproval: (registration_id: number, approve: boolean) =>
    patch<{ status: string; message: string }>('/government/approve', {
      registration_id,
      approve,
    }),
};

// ---------------------------------------------------------------------------
// INDUSTRY PORTAL
// ---------------------------------------------------------------------------

export interface EmissionLog {
  log_date: string;
  co2_emitted: number;
  co2_limit: number;
}

export interface EmissionSummary {
  total_emitted: number;
  total_offset: number;
  balance: number;
}

export interface OwnedCredit {
  id: number;
  amount: number;
  current_price: number;
  project_name: string;
}

export interface MarketplaceListing {
  listing_id: number;
  token_id?: number;
  amount: number;
  price: number;
  project_name: string;
  co2_saved?: number;
  location?: string;
  // Landowner marketplace may also return:
  project_type?: string;
  seller_email?: string;
}

export interface ForecastPoint {
  date: string;
  predicted_co2_emitted: number;
}

export const industryApi = {
  reportEmissions: (co2_emitted: number, co2_limit: number) =>
    post<{ status: string; emission_log_id: number }>('/industry/emissions', {
      co2_emitted,
      co2_limit,
    }),

  getEmissionDetails: () =>
    get<{ status: string; summary: EmissionSummary; history: EmissionLog[] }>(
      '/industry/emissions/details'
    ),

  getOwnedCredits: () =>
    get<{ status: string; credits: OwnedCredit[] }>('/industry/credits'),

  getMarketplace: () =>
    get<{ status: string; listings: MarketplaceListing[] }>('/industry/marketplace'),

  getEmissionForecast: () =>
    fetch(`${BASE_URL}/industry/predict/me`, {
      method: 'GET',
      headers: authHeaders(),
      credentials: 'include',
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Forecast failed');
      return data as ForecastPoint[];
    }),
};

// ---------------------------------------------------------------------------
// LANDOWNER PORTAL
// ---------------------------------------------------------------------------

export interface Plantation {
  id: number;
  project_name: string;
  co2_saved: number;
  verification_status: string;
}

export interface LandownerToken {
  id: number;
  project_id: number;
  amount: number;
  price_at_mint: number;
  current_price: number;
}

export interface EmissionCompare {
  total_emitted: number;
  total_offset: number;
  balance: number;
}

export const landownerApi = {
  getPlantations: () =>
    get<{ status: string; plantations: Plantation[] }>('/landowner/plantations'),

  submitEmissionLog: (industryId: number | string, co2_emitted: number, co2_limit: number) =>
    post<{ status: string; emission_log_id: number }>(
      `/landowner/industries/${industryId}/emissions`,
      { co2_emitted, co2_limit }
    ),

  compareEmissions: () =>
    get<{ status: string } & EmissionCompare>('/landowner/emissions/summary'),

  mintTokens: (project_id: number, amount: number, price_at_mint: number) =>
    post<{ status: string; token_id: number }>('/landowner/tokens/mint', {
      project_id,
      amount,
      price_at_mint,
    }),

  getTokens: () =>
    get<{ status: string; tokens: LandownerToken[] }>('/landowner/tokens'),

  getMarketplace: () =>
    get<{ status: string; listings: MarketplaceListing[] }>('/landowner/marketplace'),
};
