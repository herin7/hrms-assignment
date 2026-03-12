import { useState } from "react";
import { useAttendance } from "../hooks/useAttendance";
import { useEmployees } from "../hooks/useEmployees";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";
import toast from "react-hot-toast";

const today = new Date().toISOString().split("T")[0];

export default function Attendance() {
  const { employees = [] } = useEmployees();
  const [filters, setFilters] = useState({ employeeId: "", date: "" });
  const { records = [], loading, markAttendance } = useAttendance(filters);

  const [form, setForm] = useState({
    employeeId: "",
    date: today,
    status: "Present",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleMark = async (e) => {
    e.preventDefault();

    if (!form.employeeId) {
      toast.error("Select an employee");
      return;
    }

    setSubmitting(true);

    try {
      await markAttendance(form);
      toast.success("Attendance saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to mark attendance");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 mb-6">Attendance</h1>

      {/* Mark attendance */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleMark} className="flex flex-wrap gap-3 items-end">
          <select
            value={form.employeeId}
            onChange={(e) =>
              setForm((p) => ({ ...p, employeeId: e.target.value }))
            }
            className="input"
          >
            <option value="">Select employee</option>

            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name} ({emp.employeeId})
              </option>
            ))}
          </select>

          <input
            type="date"
            value={form.date}
            onChange={(e) =>
              setForm((p) => ({ ...p, date: e.target.value }))
            }
            className="input"
          />

          <select
            value={form.status}
            onChange={(e) =>
              setForm((p) => ({ ...p, status: e.target.value }))
            }
            className="input"
          >
            <option>Present</option>
            <option>Absent</option>
          </select>

          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Saving..." : "Submit"}
          </button>
        </form>
      </div>

      {/* Records */}
      <div className="card">
        <div className="px-4 py-3 border-b border-slate-200 flex gap-2">
          <select
            value={filters.employeeId}
            onChange={(e) =>
              setFilters((p) => ({ ...p, employeeId: e.target.value }))
            }
            className="input"
          >
            <option value="">All employees</option>

            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.date}
            onChange={(e) =>
              setFilters((p) => ({ ...p, date: e.target.value }))
            }
            className="input"
          />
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
                <TableSkeleton cols={4} rows={5} />
              ) : records.length === 0 ? (
                <EmptyState message="No attendance records found" />
              ) : (
                records.map((record) => (
                  <tr key={record._id}>
                    <td className="table-cell">
                      {record.employeeId?.name}
                    </td>

                    <td className="table-cell">
                      {record.employeeId?.department}
                    </td>

                    <td className="table-cell">{record.date}</td>

                    <td className="table-cell">{record.status}</td>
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