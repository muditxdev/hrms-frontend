import { apiFetch, setStoredToken } from '@/lib/api';
import {
  AdminDashboardData,
  AttendanceRecord,
  AttendanceSummary,
  Employee,
  EmployeeDashboardData,
  LeaveRequest,
  User,
} from '@/types';

export const authService = {
  async login(payload: { email: string; password: string; rememberMe?: boolean }) {
    const res = await apiFetch<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(res.data.token);
    return res.data;
  },

  async logout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken(null);
    }
  },

  async getMe() {
    const res = await apiFetch<{ user: User }>('/auth/me');
    return res.data.user;
  },

  async changePassword(payload: { currentPassword: string; newPassword: string }) {
    return apiFetch('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

export const dashboardService = {
  async getAdminDashboard() {
    const res = await apiFetch<AdminDashboardData>('/dashboard/admin');
    return res.data;
  },

  async getEmployeeDashboard() {
    const res = await apiFetch<EmployeeDashboardData>('/dashboard/employee');
    return res.data;
  },
};

export const employeeService = {
  async getEmployees(params: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    status?: string;
    employmentType?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') {
        query.set(k, String(v));
      }
    });
    return apiFetch<Employee[]>(`/employees?${query.toString()}`);
  },

  async getEmployeeById(id: string) {
    const res = await apiFetch<Employee>(`/employees/${id}`);
    return res.data;
  },

  async createEmployee(payload: Record<string, unknown>) {
    const res = await apiFetch<Employee>('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateEmployee(id: string, payload: Record<string, unknown>) {
    const res = await apiFetch<Employee>(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteEmployee(id: string) {
    return apiFetch(`/employees/${id}`, {
      method: 'DELETE',
    });
  },
};

export const attendanceService = {
  async getAttendance(params: {
    page?: number;
    limit?: number;
    employeeId?: string;
    department?: string;
    status?: string;
    date?: string;
    month?: number;
    year?: number;
  } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') {
        query.set(k, String(v));
      }
    });
    return apiFetch<AttendanceRecord[]>(`/attendance?${query.toString()}`);
  },

  async getSummary(params: { month?: number; year?: number; employeeId?: string } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') {
        query.set(k, String(v));
      }
    });
    const res = await apiFetch<AttendanceSummary>(`/attendance/summary?${query.toString()}`);
    return res.data;
  },

  async markAttendance(payload: {
    employeeId: string;
    date: string;
    status: string;
    checkIn?: string;
    checkOut?: string;
    notes?: string;
  }) {
    const res = await apiFetch<AttendanceRecord>('/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateAttendance(
    id: string,
    payload: {
      status?: string;
      checkIn?: string;
      checkOut?: string;
      notes?: string;
    }
  ) {
    const res = await apiFetch<AttendanceRecord>(`/attendance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

export const leaveService = {
  async getLeaves(params: {
    page?: number;
    limit?: number;
    status?: string;
    leaveType?: string;
    employeeId?: string;
  } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') {
        query.set(k, String(v));
      }
    });
    return apiFetch<LeaveRequest[]>(`/leaves?${query.toString()}`);
  },

  async applyLeave(payload: {
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
  }) {
    const res = await apiFetch<LeaveRequest>('/leaves', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async approveLeave(id: string, reviewRemarks = '') {
    const res = await apiFetch<LeaveRequest>(`/leaves/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ reviewRemarks }),
    });
    return res.data;
  },

  async rejectLeave(id: string, reviewRemarks: string) {
    const res = await apiFetch<LeaveRequest>(`/leaves/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reviewRemarks }),
    });
    return res.data;
  },

  async cancelLeave(id: string) {
    const res = await apiFetch<LeaveRequest>(`/leaves/${id}/cancel`, {
      method: 'PATCH',
    });
    return res.data;
  },
};

export const aiService = {
  async chat(message: string, history: { role: 'user' | 'assistant'; content: string }[]) {
    const res = await apiFetch<{ reply: string; source: 'groq' | 'fallback' }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
    return res.data;
  },
};
