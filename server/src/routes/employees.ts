import { Router } from "express";
import { authMiddleware } from "../auth";
import { getEmployees, insertEmployee } from "../db";
export const employeesRouter = Router();
employeesRouter.use(authMiddleware);
employeesRouter.get("/", (req, res) =>
  res.json({
    employees: getEmployees({
      search: String(req.query.search ?? ""),
      department: String(req.query.department ?? ""),
    }),
  }),
);
employeesRouter.post("/", (req, res) => {
  const input = req.body as Record<string, unknown>;
  const fullName =
    typeof input?.fullName === "string" ? input.fullName.trim() : "";
  const position =
    typeof input?.position === "string" ? input.position.trim() : "";
  const department =
    typeof input?.department === "string" ? input.department.trim() : "";
  if (!fullName || !position || !department) {
    res.status(400).json({ error: "Заполните ФИО, должность и отдел" });
    return;
  }
  res
    .status(201)
    .json({ employee: insertEmployee({ fullName, position, department }) });
});
