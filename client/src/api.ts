import type { AuthResponse, Employee } from "./types";

const TOKEN_KEY = "employee-directory-token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !url.startsWith("/api/auth/")) {
      tokenStore.clear();
      window.location.reload();
    }
    throw new Error(data.error ?? "Не удалось выполнить запрос");
  }
  return data as T;
}

export const api = {
  register: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getEmployees: (filters: { search?: string; department?: string }) => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.department) params.set("department", filters.department);
    return request<{ employees: Employee[] }>(`/api/employees?${params}`).then(
      (data) => data.employees,
    );
  },
  createEmployee: (input: Omit<Employee, "id">) =>
    request<{ employee: Employee }>("/api/employees", {
      method: "POST",
      body: JSON.stringify(input),
    }).then((data) => data.employee),
};
