export type Employee = {
  id: number;
  fullName: string;
  position: string;
  department: string;
};
export type AuthResponse = { token: string; user: { email: string } };
