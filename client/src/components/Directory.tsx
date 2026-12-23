import { FormEvent, useEffect, useState } from "react";
import { api } from "../api";
import type { Employee } from "../types";
import { DepartmentSelect } from "./DepartmentSelect";

const emptyEmployee = { fullName: "", position: "", department: "" };

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="m13 13 4 4" />
    </svg>
  );
}

export function Directory({
  email,
  onLogout,
}: {
  email: string;
  onLogout: () => void;
}) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [form, setForm] = useState(emptyEmployee);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .getEmployees({})
      .then((data) => {
        if (active)
          setDepartments(
            [...new Set(data.map((employee) => employee.department))].sort(),
          );
      })
      .catch(
        (reason) =>
          active &&
          setError(
            reason instanceof Error
              ? reason.message
              : "Не удалось загрузить список отделов",
          ),
      );
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getEmployees({ search, department })
      .then((data) => active && setEmployees(data))
      .catch(
        (reason) =>
          active &&
          setError(
            reason instanceof Error
              ? reason.message
              : "Не удалось загрузить список",
          ),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, department]);
  async function addEmployee(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (
      !form.fullName.trim() ||
      !form.position.trim() ||
      !form.department.trim()
    ) {
      setError("Заполните все поля сотрудника");
      return;
    }
    setSaving(true);
    try {
      await api.createEmployee(form);
      setForm(emptyEmployee);
      setSearch("");
      setDepartment("");
      const data = await api.getEmployees({});
      setEmployees(data);
      setDepartments(
        [...new Set(data.map((employee) => employee.department))].sort(),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Не удалось добавить сотрудника",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <strong>Сотрудники</strong>
          <span>
            Здесь можно искать сотрудников и управлять списком команды
          </span>
        </div>
        <div className="account">
          <span>{email}</span>
          <button className="logout" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </header>
      <div className="content-grid">
        <section className="directory-card">
          <div className="toolbar">
            <label className="search-field">
              <SearchIcon />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск по ФИО"
              />
            </label>
            <DepartmentSelect
              value={department}
              departments={departments}
              onChange={setDepartment}
            />
            <div className="count-badge">
              <strong>{employees.length}</strong>
              <span>в списке</span>
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          {loading ? (
            <div className="empty-state">Загружаем справочник…</div>
          ) : employees.length === 0 ? (
            <div className="empty-state">
              <strong>Ничего не найдено</strong>
              <span>Попробуйте изменить запрос или фильтр.</span>
            </div>
          ) : (
            <div className="employee-list">
              {employees.map((employee, index) => (
                <article className="employee-row" key={employee.id}>
                  <div className={`avatar avatar-${index % 5}`}>
                    {employee.fullName
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="employee-main">
                    <strong>{employee.fullName}</strong>
                    <span>{employee.position}</span>
                  </div>
                  <span className="department-tag">{employee.department}</span>
                </article>
              ))}
            </div>
          )}
        </section>
        <aside className="add-card">
          <div className="card-kicker">НОВЫЙ ПРОФИЛЬ</div>
          <h2>Добавить сотрудника</h2>
          <p className="muted">Заполните данные нового участника команды.</p>
          <form onSubmit={addEmployee} className="stack">
            <label>
              ФИО
              <input
                value={form.fullName}
                onChange={(event) =>
                  setForm({ ...form, fullName: event.target.value })
                }
                placeholder="Имя Фамилия"
                required
              />
            </label>
            <label>
              Должность
              <input
                value={form.position}
                onChange={(event) =>
                  setForm({ ...form, position: event.target.value })
                }
                placeholder="Например, дизайнер"
                required
              />
            </label>
            <label>
              Отдел
              <input
                value={form.department}
                onChange={(event) =>
                  setForm({ ...form, department: event.target.value })
                }
                placeholder="Например, Маркетинг"
                required
              />
            </label>
            <button disabled={saving}>
              {saving ? "Добавляем…" : "Добавить сотрудника"}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
