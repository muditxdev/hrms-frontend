"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  Clock,
  Percent,
  Plus,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AdminDashboardData } from "@/types";
import { dashboardService } from "@/services/hrms.service";
import { formatDateIST, formatDateTimeIST } from "@/lib/date";
import {
  AttendanceOverviewChart,
  DepartmentDistributionChart,
} from "@/components/charts/DashboardCharts";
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

export function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getAdminDashboard();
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
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 lg:col-span-2 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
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

  const statCards = [
    { label: "Total Employees", value: data.stats.totalEmployees, icon: Users },
    { label: "Present Today", value: data.stats.presentToday, icon: UserCheck },
    { label: "Absent Today", value: data.stats.absentToday, icon: UserX },
    { label: "Pending Leaves", value: data.stats.pendingLeaveRequests, icon: Clock },
    { label: "Approved Leaves", value: data.stats.approvedLeaves, icon: CheckCircle2 },
    { label: "Attendance Rate", value: `${data.stats.attendancePercentage}%`, icon: Percent },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-semibold tracking-tight">Organization Overview</h2>
          <p className="text-sm text-muted-foreground">
            Real-time workforce metrics, attendance trends, and pending approvals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            nativeButton={false}
            render={
              <Link href="/employees">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Employee
              </Link>
            }
          />
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <Link href="/attendance">
                <CalendarCheck className="mr-1.5 h-3.5 w-3.5" />
                Mark Attendance
              </Link>
            }
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} size="sm" className="gap-2">
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Attendance Overview (Last 7 Days)</CardTitle>
            <CardDescription>Daily present vs absent &amp; leave distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceOverviewChart data={data.attendanceOverview} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Department Distribution</CardTitle>
            <CardDescription>Active headcount across departments</CardDescription>
          </CardHeader>
          <CardContent>
            <DepartmentDistributionChart data={data.departmentDistribution} />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Pending Leaves */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription>Common administrative workflows</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5">
            <Button
              variant="outline"
              className="justify-between"
              nativeButton={false}
              render={
                <Link href="/employees">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Manage Employees
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <Button
              variant="outline"
              className="justify-between"
              nativeButton={false}
              render={
                <Link href="/attendance">
                  <span className="flex items-center gap-2">
                    <CalendarCheck className="h-4 w-4" />
                    Mark Today&apos;s Attendance
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <Button
              variant="outline"
              className="justify-between"
              nativeButton={false}
              render={
                <Link href="/leaves">
                  <span className="flex items-center gap-2">
                    <CalendarOff className="h-4 w-4" />
                    Review Leave Requests ({data.stats.pendingLeaveRequests})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <Button
              variant="outline"
              className="justify-between"
              nativeButton={false}
              render={
                <Link href="/assistant">
                  <span className="flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    Open AI HR Assistant
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Pending Leave Requests</CardTitle>
              <CardDescription>Requests awaiting administrator review</CardDescription>
            </div>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/leaves">View all</Link>} />
          </CardHeader>
          <CardContent>
            {data.pendingLeavesList.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No pending leave requests.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">S.No.</TableHead>
                      <TableHead>Employee</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Days</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.pendingLeavesList.map((leave, idx) => (
                      <TableRow key={leave._id}>
                        <TableCell className="text-xs text-muted-foreground tabular-nums">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {leave.employee?.fullName || "Employee"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{leave.leaveType}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {formatDateIST(leave.startDate)} – {formatDateIST(leave.endDate)}
                        </TableCell>
                        <TableCell>{leave.duration}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline">{leave.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Employees, Recent Attendance, System Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Additions</CardTitle>
              <CardDescription>Newly onboarded employees</CardDescription>
            </div>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/employees">All</Link>} />
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentEmployees.map((emp) => (
              <div key={emp._id} className="flex items-center justify-between border-b border-border pb-2.5 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{emp.fullName}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {emp.designation} · {emp.department}
                  </p>
                </div>
                <Badge variant="secondary" className="text-[11px] shrink-0">
                  {emp.employeeId}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Attendance</CardTitle>
              <CardDescription>Latest attendance entries</CardDescription>
            </div>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/attendance">All</Link>} />
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentAttendance.map((rec) => (
              <div key={rec._id} className="flex items-center justify-between border-b border-border pb-2.5 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{rec.employee?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{formatDateIST(rec.date)}</p>
                </div>
                <Badge variant={rec.status === "Present" ? "default" : "outline"} className="text-[11px]">
                  {rec.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4" />
              System Activity
            </CardTitle>
            <CardDescription>Recent audit events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              data.recentActivity.map((log) => (
                <div key={log._id} className="space-y-0.5 border-b border-border pb-2.5 last:border-0 last:pb-0">
                  <p className="text-xs font-medium">{log.description}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {log.actorName} · {formatDateTimeIST(log.createdAt)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
