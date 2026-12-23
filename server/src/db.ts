import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import type { Employee, EmployeeInput, UserRecord } from "./types";
import { matchesEmployeeSearch } from "./search";

const databasePath =
  process.env.DATABASE_PATH ?? path.resolve(process.cwd(), "data/employees.db");
fs.mkdirSync(path.dirname(databasePath), { recursive: true });
export const db = new DatabaseSync(databasePath);
db.exec(
  `CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS employees (id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, position TEXT NOT NULL, department TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
);
const seed = [
  ["Анна Смирнова", "Руководитель проекта", "Разработка"],
  ["Михаил Петров", "Frontend-разработчик", "Разработка"],
  ["Елена Волкова", "HR-менеджер", "Люди и культура"],
  ["Илья Соколов", "Backend-разработчик", "Разработка"],
  ["Ольга Морозова", "Финансовый аналитик", "Финансы"],
];
if (
  (
    db.prepare("SELECT COUNT(*) AS count FROM employees").get() as {
      count: number;
    }
  ).count === 0
) {
  const insert = db.prepare(
    "INSERT INTO employees (full_name, position, department) VALUES (?, ?, ?)",
  );
  seed.forEach((employee) => insert.run(...employee));
}
const employeeFields = "id, full_name AS fullName, position, department";
export function getEmployees(
  filters: { search?: string; department?: string } = {},
): Employee[] {
  const conditions: string[] = [];
  const values: string[] = [];
  if (filters.department?.trim()) {
    conditions.push("department = ?");
    values.push(filters.department.trim());
  }
  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  const employees = db
    .prepare(`SELECT ${employeeFields} FROM employees${where}`)
    .all(...values) as Employee[];
  return employees
    .filter(
      (employee) =>
        !filters.search?.trim() ||
        matchesEmployeeSearch(employee.fullName, filters.search),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "ru-RU"));
}
export function insertEmployee(input: EmployeeInput): Employee {
  const statement = db.prepare(
    "INSERT INTO employees (full_name, position, department) VALUES (?, ?, ?)",
  );
  statement.run(
    input.fullName.trim(),
    input.position.trim(),
    input.department.trim(),
  );
  return db
    .prepare(
      `SELECT ${employeeFields} FROM employees WHERE id = last_insert_rowid()`,
    )
    .get() as Employee;
}
export function findUserByEmail(email: string): UserRecord | undefined {
  return db
    .prepare(
      "SELECT id, email, password_hash AS passwordHash FROM users WHERE email = ?",
    )
    .get(email.trim().toLowerCase()) as UserRecord | undefined;
}
export function createUser(email: string, passwordHash: string): UserRecord {
  const normalized = email.trim().toLowerCase();
  const statement = db.prepare(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)",
  );
  statement.run(normalized, passwordHash);
  const user = findUserByEmail(normalized);
  if (!user) throw new Error("Failed to create user");
  return user;
}
