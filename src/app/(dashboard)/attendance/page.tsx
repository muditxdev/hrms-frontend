"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CalendarCheck,
  Plus,
  Pencil,
  Loader2,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarOff,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { AttendanceRecord, AttendanceSummary, Employee, PaginationMeta } from "@/types";
import { attendanceService, employeeService } from "@/services/hrms.service";
import { attendanceFormSchema } from "@/lib/validations";
import { formatDateIST, toYMD } from "@/lib/date";
import { DatePickerField } from "@/components/common/DatePickerField";
import { TablePagination } from "@/components/common/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type AttendanceFormValues = z.infer<typeof attendanceFormSchema>;

const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Human Resources",
  "Finance",
  "Marketing",
  "Operations",
  "Sales",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function AttendancePage() {
  const { isAdmin } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [employeeFilter, setEmployeeFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 5, totalPages: 1 });
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());

  const form = useForm<AttendanceFormValues>({
    resolver: zodResolver(attendanceFormSchema),
    defaultValues: {
      employeeId: "",
      date: toYMD(new Date()),
      status: "Present",
      checkIn: "09:30",
      checkOut: "18:30",
      notes: "",
    },
  });

  useEffect(() => {
    if (isAdmin) {
      employeeService
        .getEmployees({ limit: 100 })
        .then((res) => setEmployees(res.data))
        .catch(() => {});
    }
  }, [isAdmin]);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, sumRes] = await Promise.all([
        attendanceService.getAttendance({
          page,
          limit,
          employeeId: employeeFilter,
          department: departmentFilter,
          status: statusFilter,
          ...(selectedDate ? { date: selectedDate } : { month, year }),
        }),
        attendanceService.getSummary({
          month,
          year,
          employeeId: employeeFilter,
        }),
      ]);
      setRecords(recRes.data);
      if (recRes.meta) setMeta(recRes.meta);
      setSummary(sumRes);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  }, [page, limit, employeeFilter, departmentFilter, statusFilter, selectedDate, month, year]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const openMarkDialog = () => {
    setEditingRecord(null);
    form.reset({
      employeeId: employees[0]?._id || "",
      date: selectedDate || toYMD(new Date()),
      status: "Present",
      checkIn: "09:30",
      checkOut: "18:30",
      notes: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (record: AttendanceRecord) => {
    setEditingRecord(record);
    form.reset({
      employeeId: record.employee._id,
      date: record.date.split("T")[0],
      status: record.status,
      checkIn: record.checkIn || "",
      checkOut: record.checkOut || "",
      notes: record.notes || "",
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: AttendanceFormValues) => {
    setSubmitting(true);
    try {
      if (editingRecord) {
        await attendanceService.updateAttendance(editingRecord._id, {
          status: values.status,
          checkIn: values.checkIn,
          checkOut: values.checkOut,
          notes: values.notes,
        });
        toast.success("Attendance updated");
      } else {
        await attendanceService.markAttendance(values);
        toast.success("Attendance marked");
      }
      setDialogOpen(false);
      fetchAttendance();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCalendarYMD = calendarDate ? toYMD(calendarDate) : "";
  const calendarDayRecords = records.filter(
    (r) => r.date.split("T")[0] === selectedCalendarYMD
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-semibold tracking-tight">Attendance</h2>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Track daily attendance, mark statuses, and review organization reports."
              : "View your attendance history, monthly summary, and attendance calendar."}
          </p>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={openMarkDialog}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Mark Attendance
          </Button>
        )}
      </div>

      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Present</CardTitle>
            <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{summary?.present ?? 0}</div>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Half Day</CardTitle>
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{summary?.halfDay ?? 0}</div>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Absent</CardTitle>
            <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{summary?.absent ?? 0}</div>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Approved Leave</CardTitle>
            <CalendarOff className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{summary?.leave ?? 0}</div>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2 col-span-2 sm:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Monthly Rate</CardTitle>
            <CalendarCheck className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{summary?.attendancePercentage ?? 0}%</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card size="sm">
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Select
              value={String(month)}
              onValueChange={(v) => {
                setMonth(Number(v ?? 1));
                setSelectedDate("");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Month">{MONTHS[month - 1]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, idx) => (
                  <SelectItem key={m} value={String(idx + 1)}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={String(year)}
              onValueChange={(v) => {
                setYear(Number(v ?? now.getFullYear()));
                setSelectedDate("");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Year">{year}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2026, 2027].map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1.5">
              <DatePickerField
                value={selectedDate}
                onChange={(val) => {
                  setSelectedDate(val);
                  setPage(1);
                }}
                placeholder="Filter specific date"
              />
              {selectedDate && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => setSelectedDate("")}
                  aria-label="Clear date filter"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Status">
                  {statusFilter === "all" ? "All Status" : statusFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Present">Present</SelectItem>
                <SelectItem value="Half Day">Half Day</SelectItem>
                <SelectItem value="Absent">Absent</SelectItem>
                <SelectItem value="Leave">Leave</SelectItem>
              </SelectContent>
            </Select>

            {isAdmin && (
              <Select
                value={departmentFilter}
                onValueChange={(v) => {
                  setDepartmentFilter(v ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Department">
                    {departmentFilter === "all" ? "All Departments" : departmentFilter}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {isAdmin && (
              <Select
                value={employeeFilter}
                onValueChange={(v) => {
                  setEmployeeFilter(v ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full lg:col-span-2">
                  <SelectValue placeholder="All Employees">
                    {employeeFilter === "all"
                      ? "All Employees"
                      : employees.find((e) => e._id === employeeFilter)?.fullName || "Selected Employee"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map((e) => (
                    <SelectItem key={e._id} value={e._id}>
                      {e.fullName} ({e.employeeId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="records" className="space-y-4">
        <TabsList>
          <TabsTrigger value="records">Attendance Records</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>

        <TabsContent value="records">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Records ({meta.total})</CardTitle>
              <CardDescription>
                {selectedDate
                  ? `Showing records for ${formatDateIST(selectedDate)}`
                  : `Showing records for ${MONTHS[month - 1]} ${year}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-11 w-full" />
                  ))}
                </div>
              ) : records.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-10">
                  No attendance records found for the selected criteria.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-md border border-border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">S.No.</TableHead>
                          <TableHead>Date</TableHead>
                          {isAdmin && <TableHead>Employee</TableHead>}
                          {isAdmin && <TableHead>Department</TableHead>}
                          <TableHead>Check In</TableHead>
                          <TableHead>Check Out</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Notes</TableHead>
                          {isAdmin && <TableHead className="text-right">Action</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {records.map((rec, idx) => (
                          <TableRow key={rec._id}>
                            <TableCell className="text-xs text-muted-foreground tabular-nums">
                              {(page - 1) * limit + idx + 1}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">
                              {formatDateIST(rec.date)}
                            </TableCell>
                            {isAdmin && (
                              <TableCell>
                                <p className="text-sm font-medium">{rec.employee?.fullName}</p>
                                <p className="text-xs text-muted-foreground">{rec.employee?.employeeId}</p>
                              </TableCell>
                            )}
                            {isAdmin && (
                              <TableCell className="text-muted-foreground text-sm">
                                {rec.employee?.department}
                              </TableCell>
                            )}
                            <TableCell className="text-muted-foreground">{rec.checkIn || "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{rec.checkOut || "—"}</TableCell>
                            <TableCell>
                              <Badge variant={rec.status === "Present" ? "default" : "outline"}>
                                {rec.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                              {rec.notes || "—"}
                            </TableCell>
                            {isAdmin && (
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => openEditDialog(rec)}
                                  aria-label="Edit attendance"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            )}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <TablePagination
                    meta={meta}
                    page={page}
                    limit={limit}
                    onPageChange={setPage}
                    onLimitChange={setLimit}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-base">Select Date</CardTitle>
                <CardDescription>Click a day to inspect attendance</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={calendarDate}
                  onSelect={(d) => {
                    setCalendarDate(d);
                    if (d) {
                      setMonth(d.getMonth() + 1);
                      setYear(d.getFullYear());
                    }
                  }}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-border">
              <CardHeader>
                <CardTitle className="text-base">
                  Records for {calendarDate ? formatDateIST(calendarDate) : "Selected Date"}
                </CardTitle>
                <CardDescription>
                  {calendarDayRecords.length} record(s) found
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))}
                  </div>
                ) : calendarDayRecords.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    No attendance records marked for this date.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {calendarDayRecords.map((rec) => (
                      <div
                        key={rec._id}
                        className="flex items-center justify-between rounded-md border border-border p-3"
                      >
                        <div>
                          <p className="text-sm font-medium">{rec.employee?.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            {rec.checkIn ? `In: ${rec.checkIn}` : "No check-in"} ·{" "}
                            {rec.checkOut ? `Out: ${rec.checkOut}` : "No check-out"}
                          </p>
                        </div>
                        <Badge variant={rec.status === "Present" ? "default" : "outline"}>
                          {rec.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Mark / Edit Attendance Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRecord ? "Update Attendance" : "Mark Attendance"}</DialogTitle>
            <DialogDescription>
              {editingRecord
                ? `Update attendance for ${editingRecord.employee.fullName} on ${formatDateIST(editingRecord.date)}.`
                : "Record daily attendance for an employee. Duplicate entries for the same date are prevented."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {!editingRecord && (
                <>
                  <FormField
                    control={form.control}
                    name="employeeId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employee</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select employee">
                                {(() => {
                                  const selectedEmp = employees.find((e) => e._id === field.value);
                                  return selectedEmp
                                    ? `${selectedEmp.fullName} (${selectedEmp.employeeId})`
                                    : "Select employee";
                                })()}
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {employees.map((emp) => (
                              <SelectItem key={emp._id} value={emp._id}>
                                {emp.fullName} ({emp.employeeId})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <DatePickerField value={field.value} onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Present">Present</SelectItem>
                        <SelectItem value="Half Day">Half Day</SelectItem>
                        <SelectItem value="Absent">Absent</SelectItem>
                        <SelectItem value="Leave">Leave</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="checkIn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Check-in Time</FormLabel>
                      <FormControl>
                        <Input placeholder="09:30" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="checkOut"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Check-out Time</FormLabel>
                      <FormControl>
                        <Input placeholder="18:30" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea rows={2} placeholder="Optional remarks..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingRecord ? "Update" : "Mark Attendance"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
