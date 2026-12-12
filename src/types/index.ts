export type UserRole = 'ADMIN' | 'EMPLOYEE';

export interface LeaveBalance {
  casual: number;
  sick: number;
  earned: number;
}

export interface Employee {
  _id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  dateOfBirth: string;
  address: string;
  department: string;
  designation: string;
  joiningDate: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
  reportingManager: string;
  salary: number;
  employmentStatus: 'Active' | 'On Leave' | 'Terminated' | 'Resigned';
  leaveBalance: LeaveBalance;
  user?: {
    _id: string;
    email: string;
    role: UserRole;
    isActive: boolean;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  employee?: Employee | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'Leave';

export interface AttendanceRecord {
  _id: string;
  employee: {
    _id: string;
    employeeId: string;
    fullName: string;
    department: string;
    designation?: string;
    email?: string;
  };
  date: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  notes: string;
  createdBy?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSummary {
  month: number;
  year: number;
  present: number;
  absent: number;
  halfDay: number;
  leave: number;
  totalRecords: number;
  attendancePercentage: number;
}

export type LeaveType = 'Casual Leave' | 'Sick Leave' | 'Earned Leave';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveRequest {
  _id: string;
  employee: {
    _id: string;
    employeeId: string;
    fullName: string;
    department: string;
    designation?: string;
    email?: string;
    leaveBalance?: LeaveBalance;
  };
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  duration: number;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  reviewRemarks: string;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  errors?: { field: string; message: string }[];
}

export interface AdminDashboardData {
  stats: {
    totalEmployees: number;
    presentToday: number;
    absentToday: number;
    leaveToday: number;
    pendingLeaveRequests: number;
    approvedLeaves: number;
    attendancePercentage: number;
  };
  attendanceOverview: {
    date: string;
    label: string;
    present: number;
    absent: number;
    halfDay: number;
    leave: number;
  }[];
  departmentDistribution: {
    department: string;
    count: number;
  }[];
  recentEmployees: Pick<
    Employee,
    '_id' | 'employeeId' | 'fullName' | 'department' | 'designation' | 'joiningDate' | 'employmentStatus' | 'createdAt'
  >[];
  recentAttendance: AttendanceRecord[];
  pendingLeavesList: LeaveRequest[];
  recentActivity: {
    _id: string;
    actorName: string;
    action: string;
    targetType: string;
    description: string;
    createdAt: string;
  }[];
}

export interface EmployeeDashboardData {
  employee: Employee;
  stats: {
    todayStatus: string;
    totalPresentDays: number;
    totalAbsentDays: number;
    totalLeaveDays: number;
    pendingLeavesCount: number;
    leaveBalance: LeaveBalance;
  };
  recentAttendance: AttendanceRecord[];
  recentLeaves: LeaveRequest[];
}
