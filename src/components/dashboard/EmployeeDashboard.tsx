"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  XCircle,
  Clock,
  Bot,
  Briefcase,
  Mail,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

import { EmployeeDashboardData } from "@/types";
import { dashboardService } from "@/services/hrms.service";
import { formatDateIST } from "@/lib/date";
import { EmployeeAttendanceDonutChart } from "@/components/charts/DashboardCharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function EmployeeDashboard() {
  const [data, setData] = useState<EmployeeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getEmployeeDashboard();
      setData(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load dashboard";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 lg:col-span-2 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load dashboard</CardTitle>
          <CardDescription>{error || "An unexpected error occurred."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={loadData}>Retry</Button>
        </CardContent>
      </Card>
    );
  }

  const { employee, stats, recentAttendance, recentLeaves } = data;
  const totalLeaveBalance =
    stats.leaveBalance.casual + stats.leaveBalance.sick + stats.leaveBalance.earned;

  return (
    <div className="space-y-6">
      {/* Welcome & Profile Banner */}
      <Card>
        <CardContent className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-semibold tracking-tight">
                Welcome back, {employee.fullName}
              </h2>
              <Badge variant="outline" className="font-mono">{employee.employeeId}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" />
                {employee.designation} · {employee.department}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {employee.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {employee.phone}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              nativeButton={false}
              render={
                <Link href="/leaves">
                  <CalendarOff className="mr-1.5 h-3.5 w-3.5" />
                  Apply for Leave
                </Link>
              }
            />
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={
                <Link href="/assistant">
                  <Bot className="mr-1.5 h-3.5 w-3.5" />
                  Ask HR Assistant
                </Link>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Personal Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Today&apos;s Status</CardTitle>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40">
              <CalendarCheck className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold tracking-tight">{stats.todayStatus}</div>
          </CardContent>
        </Card>

        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Present Days</CardTitle>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40">
              <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">{stats.totalPresentDays}</div>
          </CardContent>
        </Card>

        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Absent Days</CardTitle>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40">
              <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">{stats.totalAbsentDays}</div>
          </CardContent>
        </Card>

        <Card size="sm" className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">Pending Requests</CardTitle>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">{stats.pendingLeavesCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Leave Balance & Attendance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Leave Balance</CardTitle>
              <CardDescription>Total available: {totalLeaveBalance} days</CardDescription>
            </div>
            <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/leaves">Manage Leaves</Link>} />
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-md border border-border p-4">
              <p className="text-xs text-muted-foreground">Casual Leave</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{stats.leaveBalance.casual} days</p>
            </div>
            <div className="rounded-md border border-border p-4">
              <p className="text-xs text-muted-foreground">Sick Leave</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{stats.leaveBalance.sick} days</p>
            </div>
            <div className="rounded-md border border-border p-4">
              <p className="text-xs text-muted-foreground">Earned Leave</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{stats.leaveBalance.earned} days</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Attendance Breakdown</CardTitle>
            <CardDescription>Present, leave &amp; absent days</CardDescription>
          </CardHeader>
          <CardContent>
            <EmployeeAttendanceDonutChart
              present={stats.totalPresentDays}
              absent={stats.totalAbsentDays}
              leave={stats.totalLeaveDays}
            />
          </CardContent>
        </Card>
      </div>

      {/* Recent Attendance & Leave History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Attendance</CardTitle>
              <CardDescription>Your latest daily records</CardDescription>
            </div>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/attendance">View all</Link>} />
          </CardHeader>
          <CardContent>
            {recentAttendance.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No attendance records yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">S.No.</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentAttendance.map((rec, idx) => (
                    <TableRow key={rec._id}>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="font-medium">{formatDateIST(rec.date)}</TableCell>
                      <TableCell className="text-muted-foreground">{rec.checkIn || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{rec.checkOut || "—"}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={rec.status === "Present" ? "default" : "outline"}>
                          {rec.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Leave Applications</CardTitle>
              <CardDescription>Status of your recent requests</CardDescription>
            </div>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/leaves">View all</Link>} />
          </CardHeader>
          <CardContent>
            {recentLeaves.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No leave applications yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">S.No.</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentLeaves.map((leave, idx) => (
                    <TableRow key={leave._id}>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="font-medium">{leave.leaveType}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {formatDateIST(leave.startDate)} – {formatDateIST(leave.endDate)}
                      </TableCell>
                      <TableCell>{leave.duration}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={leave.status === "Approved" ? "default" : "outline"}>
                          {leave.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
