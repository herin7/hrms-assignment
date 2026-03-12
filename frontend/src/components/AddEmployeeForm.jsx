import { useState } from "react";
import toast from "react-hot-toast";

const departments = ["Engineering", "Design", "Product", "Marketing", "HR", "Finance", "Operations"];

const emptyForm = { employeeId: "", name: "", email: "", department: "" };

export default function AddEmployeeForm({ onSubmit, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      await onSubmit(form);
      setForm(emptyForm);
      onClose();
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        const mapped = {};
        serverErrors.forEach(({ field, message }) => (mapped[field] = message));
        setErrors(mapped);
      } else {
        toast.error(err.response?.data?.message || "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Employee ID</label>
        <input name="employeeId" value={form.employeeId} onChange={handleChange} className={`input ${errors.employeeId ? "input-error" : ""}`} placeholder="e.g. EMP001" />
        {errors.employeeId && <p className="text-red-500 text-xs mt-1">{errors.employeeId}</p>}
      </div>
      <div>
        <label className="label">Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} className={`input ${errors.name ? "input-error" : ""}`} placeholder="John Doe" />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
      </div>
      <div>
        <label className="label">Email Address</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} className={`input ${errors.email ? "input-error" : ""}`} placeholder="john@company.com" />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
      </div>
      <div>
        <label className="label">Department</label>
        <select name="department" value={form.department} onChange={handleChange} className={`input ${errors.department ? "input-error" : ""}`}>
          <option value="">Select department</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-ghost text-slate-600">Cancel</button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Adding..." : "Add Employee"}
        </button>
      </div>
    </form>
  );
}
