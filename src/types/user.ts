export type UserRole = "User" | "Admin";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  addresses?: string[];
  authProvider?: "password" | "google";
  role: UserRole;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface UserRecord extends User {
  password?: string;
}