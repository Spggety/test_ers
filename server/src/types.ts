export type Employee = {
  id: number;
  fullName: string;
  position: string;
  department: string;
};
export type UserRecord = { id: number; email: string; passwordHash: string };
export type EmployeeInput = Omit<Employee, "id">;
