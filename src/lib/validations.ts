import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const employeeFormSchema = z.object({
  employeeId: z.string().trim().min(2, 'Employee ID is required').max(30),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  address: z.string().trim().min(3, 'Address is required').max(300),
  department: z.string().trim().min(2, 'Department is required'),
  designation: z.string().trim().min(2, 'Designation is required'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  employmentType: z.enum(['Full-Time', 'Part-Time', 'Contract', 'Intern']),
  reportingManager: z.string().trim().max(120),
  salary: z.number().min(0, 'Salary must be non-negative'),
  employmentStatus: z.enum(['Active', 'On Leave', 'Terminated', 'Resigned']),
  temporaryPassword: z.string(),
  role: z.enum(['ADMIN', 'EMPLOYEE']),
});

export const attendanceFormSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  date: z.string().min(1, 'Date is required'),
  status: z.enum(['Present', 'Absent', 'Half Day', 'Leave']),
  checkIn: z.string().trim().max(20),
  checkOut: z.string().trim().max(20),
  notes: z.string().trim().max(500),
});

export const leaveFormSchema = z
  .object({
    leaveType: z.enum(['Casual Leave', 'Sick Leave', 'Earned Leave']),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(1000),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: 'End date cannot be before start date',
    path: ['endDate'],
  });

export const rejectLeaveSchema = z.object({
  reviewRemarks: z.string().trim().min(3, 'Please provide rejection remarks (min 3 characters)').max(500),
});
