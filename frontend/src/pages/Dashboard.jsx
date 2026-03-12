import { useState, useEffect } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

function StatCard({ label, value, accent, loading }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
      {loading ? (
        <div className="skeleton h-8 w-16 mt-2" />
      ) : (
        <p className={`text-3xl font-bold mt-1 ${accent}`}>{value}</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard")
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const recentAttendance = stats?.recentAttendance || [];

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 mb-6">Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Employees" value={stats?.totalEmployees ?? 0} accent="text-slate-900" loading={loading} />
        <StatCard label="Present Today" value={stats?.presentToday ?? 0} accent="text-emerald-600" loading={loading} />
        <StatCard label="Absent Today" value={stats?.absentToday ?? 0} accent="text-red-500" loading={loading} />
      </div>

      <div className="card">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Recent Attendance</h2>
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
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 4 }).map((_, j) => (
                      <td key={j} className="table-cell"><div className="skeleton h-4 w-full max-w-[140px]" /></td>
                    ))}
                  </tr>
                ))
              ) : recentAttendance.length === 0 ? (
                <tr><td colSpan={4} className="table-cell text-center text-slate-400 py-10">No attendance records yet</td></tr>
              ) : (
                recentAttendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <div>
                        <p className="font-medium text-slate-900">{record.employeeId?.name}</p>
                        <p className="text-xs text-slate-400 font-mono">{record.employeeId?.employeeId}</p>
                      </div>
                    </td>
                    <td className="table-cell text-slate-500">{record.employeeId?.department}</td>
                    <td className="table-cell font-mono text-slate-600">{record.date}</td>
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
