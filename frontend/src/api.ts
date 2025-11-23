const API_BASE_URL = '/api';

interface LoginRequest {
  username: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  full_name: string;
  password: string;
  is_coupon_manager?: boolean;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id: number;
  username: string;
  email?: string;
  full_name?: string;
  is_coupon_manager?: boolean;
}

export interface Coupon {
  id: number;
  code: string;
  description?: string;
  discount_percent: number;
  expiration_date?: string;
  is_active?: boolean;
}

// Login user
export async function loginUser(username: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      username,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json();
}

// Register user
export async function registerUser(data: RegisterRequest): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/users/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Registration failed');
  }

  return response.json();
}

// Get current user
export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/users/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }

  return response.json();
}

// Get user's coupons
export async function getUserCoupons(token: string): Promise<Coupon[]> {
  const response = await fetch(`${API_BASE_URL}/coupons/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch coupons');
  }

  return response.json();
}

// Get all coupons (coupon managers only)
export async function getAllCoupons(token: string): Promise<Coupon[]> {
  const response = await fetch(`${API_BASE_URL}/coupons`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch coupons');
  }

  return response.json();
}

// Create a new coupon (coupon managers only)
export async function createCoupon(token: string, coupon: Omit<Coupon, 'id'>): Promise<Coupon> {
  const response = await fetch(`${API_BASE_URL}/coupons`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(coupon),
  });

  if (!response.ok) {
    throw new Error('Failed to create coupon');
  }

  return response.json();
}

// Windows authentication (placeholder)
export async function windowsAuth(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/auth/windows`);

  if (!response.ok) {
    throw new Error('Windows authentication failed');
  }

  return response.json();
}