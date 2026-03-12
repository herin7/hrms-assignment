import { useState } from "react";
import { useEmployees } from "../hooks/useEmployees";
import Modal from "../components/Modal";
import AddEmployeeForm from "../components/AddEmployeeForm";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";
import toast from "react-hot-toast";

export default function Employees() {
  const { employees = [], loading, addEmployee, deleteEmployee } = useEmployees();
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = (employees || []).filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}? This will also remove their attendance records.`)) return;
    setDeletingId(id);
    try {
      await deleteEmployee(id);
    } catch {
      toast.error("Failed to delete employee");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Employees</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary">+ Add Employee</button>
      </div>

      <div className="card">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, or department..."
            className="input max-w-sm"
          />
          <span className="text-xs text-slate-400 ml-auto">{filtered.length} employees</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="table-header">Employee ID</th>
                <th className="table-header">Name</th>
                <th className="table-header">Email</th>
                <th className="table-header">Department</th>
                <th className="table-header">Joined</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton cols={6} rows={5} />
              ) : filtered.length === 0 ? (
                <EmptyState
                  message={search ? "No employees match your search" : "No employees yet"}
                  action={
                    !search && (
                      <button onClick={() => setModalOpen(true)} className="btn-primary text-xs mt-1">
                        Add first employee
                      </button>
                    )
                  }
                />
              ) : (
                filtered.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50">
                    <td className="table-cell font-mono text-slate-600 text-xs">{emp.employeeId}</td>
                    <td className="table-cell font-medium text-slate-900">{emp.name}</td>
                    <td className="table-cell text-slate-500">{emp.email}</td>
                    <td className="table-cell">
                      <span className="inline-block bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded">
                        {emp.department}
                      </span>
                    </td>
                    <td className="table-cell text-slate-400 text-xs">
                      {new Date(emp.createdAt).toLocaleDateString()}
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => handleDelete(emp._id, emp.name)}
                        disabled={deletingId === emp._id}
                        className="btn-danger"
                      >
                        {deletingId === emp._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Employee">
        <AddEmployeeForm onSubmit={addEmployee} onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  );
}
