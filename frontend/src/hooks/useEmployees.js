import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

export function useEmployees() {
  const [employees=[], setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/employees");
      setEmployees(data.data);
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const addEmployee = async (formData) => {
    const { data } = await api.post("/employees", formData);
    setEmployees((prev) => [data.data, ...prev]);
    toast.success("Employee added");
    return data.data;
  };

  const deleteEmployee = async (id) => {
    await api.delete(`/employees/${id}`);
    setEmployees((prev) => prev.filter((e) => e._id !== id));
    toast.success("Employee deleted");
  };

  return { employees, loading, addEmployee, deleteEmployee, refetch: fetchEmployees };
}
