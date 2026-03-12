import { useState } from "react";
import { useAttendance } from "../hooks/useAttendance";
import { useEmployees } from "../hooks/useEmployees";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";
import toast from "react-hot-toast";

const today = new Date().toISOString().split("T")[0];

export default function Attendance() {
  const { employees } = useEmployees();
  const [filters, setFilters] = useState({ employeeId: "", date: "" });
  const { records, loading, markAttendance } = useAttendance(filters);

  const [form, setForm] = useState({ employeeId: "", date: today, status: "Present" });
  const [submitting, setSubmitting] = useState(false);

  const handleMark = async (e) => {
    e.preventDefault();
    if (!form.employeeId) return toast.error("Select an employee");
    setSubmitting(true);
    try {
      await markAttendance(form);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to mark attendance");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 mb-6">Attendance</h1>

      {/* Mark attendance row */}
      <div className="card p-4 mb-6">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Mark Attendance</p>
        <form onSubmit={handleMark} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="label">Employee</label>
            <select
              value={form.employeeId}
              onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))}
              className="input"
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="input w-40"
            />
          </div>
          <div>
            <label className="label">Status</label>
            <div className="flex rounded-md border border-slate-200 overflow-hidden">
              {["Present", "Absent"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, status: s }))}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    form.status === s
                      ? s === "Present"
                        ? "bg-emerald-600 text-white"
                        : "bg-red-500 text-white"
                      : "bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary h-[38px]">
            {submitting ? "Saving..." : "Submit"}
          </button>
        </form>
      </div>

      {/* Filter + table */}
      <div className="card">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap gap-3 items-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Records</p>
          <div className="ml-auto flex gap-2">
            <select
              value={filters.employeeId}
              onChange={(e) => setFilters((p) => ({ ...p, employeeId: e.target.value }))}
              className="input w-48 text-xs"
            >
              <option value="">All employees</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>{emp.name}</option>
              ))}
            </select>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters((p) => ({ ...p, date: e.target.value }))}
              className="input w-36 text-xs"
            />
            {(filters.employeeId || filters.date) && (
              <button
                onClick={() => setFilters({ employeeId: "", date: "" })}
                className="text-xs text-slate-400 hover:text-slate-700 px-2"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="table-header">Employee</th>
                <th className="table-header">Department</th>
                <th className="table-header">Date</th>
                <th className="table-header">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton cols={4} rows={6} />
              ) : records.length === 0 ? (
                <EmptyState message="No attendance records found" />
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <p className="font-medium text-slate-900">{record.employeeId?.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{record.employeeId?.employeeId}</p>
                    </td>
                    <td className="table-cell text-slate-500">{record.employeeId?.department}</td>
                    <td className="table-cell font-mono text-slate-600 text-xs">{record.date}</td>
                    <td className="table-cell">
                      <span className={record.status === "Present" ? "badge-present" : "badge-absent"}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
