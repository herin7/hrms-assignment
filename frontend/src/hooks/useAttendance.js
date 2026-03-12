import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

export function useAttendance(filters = {}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/attendance", { params: filters });
      setRecords(data.data);
    } catch {
      toast.error("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  }, [filters.employeeId, filters.date]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const markAttendance = async (formData) => {
    const { data } = await api.post("/attendance", formData);
    toast.success("Attendance marked");
    fetchRecords();
    return data.data;
  };

  return { records, loading, markAttendance, refetch: fetchRecords };
}
