// src/services/authService.ts

console.log("Using API base URL:", process.env.REACT_APP_API_BASE_URL, process.env);
const API_URL = `${process.env.REACT_APP_API_BASE_URL}/api/auth`;

export interface AuthResponse {
  access: string;
  refresh: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    const message = Object.entries(data)
      .map(
        ([key, value]) =>
          `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
      )
      .join("\n");

    throw new Error(message || "Something went wrong.");
  }

  return data as T;
}

export async function registerUser(data: RegisterData) {
  const response = await fetch(`${API_URL}/register/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function loginUser(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await handleResponse<AuthResponse>(response);

  localStorage.setItem("access_token", result.access);
  localStorage.setItem("refresh_token", result.refresh);

  return result;
}

export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}
