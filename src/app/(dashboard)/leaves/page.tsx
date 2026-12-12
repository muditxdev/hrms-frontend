"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Check,
  X,
  Eye,
  Ban,
  Loader2,
  CalendarOff,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { Employee, LeaveRequest, PaginationMeta } from "@/types";
import { employeeService, leaveService } from "@/services/hrms.service";
import { leaveFormSchema, rejectLeaveSchema } from "@/lib/validations";
import { formatDateIST, toYMD } from "@/lib/date";
import { DatePickerField } from "@/components/common/DatePickerField";
import { TablePagination } from "@/components/common/TablePagination";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

type LeaveFormValues = z.infer<typeof leaveFormSchema>;
type RejectFormValues = z.infer<typeof rejectLeaveSchema>;

export default function LeavesPage() {
  const { user, isAdmin, refreshUser } = useAuth();

  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [limit, setLimit] = useState(5);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 5, totalPages: 1 });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [employeeFilter, setEmployeeFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [applyOpen, setApplyOpen] = useState(false);
  const [viewingLeave, setViewingLeave] = useState<LeaveRequest | null>(null);
  const [approvingLeave, setApprovingLeave] = useState<LeaveRequest | null>(null);
  const [rejectingLeave, setRejectingLeave] = useState<LeaveRequest | null>(null);
  const [cancellingLeave, setCancellingLeave] = useState<LeaveRequest | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const applyForm = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      leaveType: "Casual Leave",
      startDate: toYMD(new Date()),
      endDate: toYMD(new Date()),
      reason: "",
    },
  });

  const rejectForm = useForm<RejectFormValues>({
    resolver: zodResolver(rejectLeaveSchema),
    defaultValues: {
      reviewRemarks: "",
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

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await leaveService.getLeaves({
        page,
        limit,
        status: statusFilter,
        leaveType: typeFilter,
        employeeId: employeeFilter,
      });
      setLeaves(res.data);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load leave requests");
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, typeFilter, employeeFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const startWatch = applyForm.watch("startDate");
  const endWatch = applyForm.watch("endDate");
  const estimatedDays = React.useMemo(() => {
    if (!startWatch || !endWatch) return 0;
    const s = new Date(startWatch);
    const e = new Date(endWatch);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) return 0;
    return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }, [startWatch, endWatch]);

  const onApplySubmit = async (values: LeaveFormValues) => {
    setActionLoadingId("apply");
    try {
      await leaveService.applyLeave(values);
      toast.success("Leave request submitted");
      setApplyOpen(false);
      applyForm.reset();
      fetchLeaves();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit leave request");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleApprove = async (leave: LeaveRequest) => {
    setActionLoadingId(leave._id);
    try {
      await leaveService.approveLeave(leave._id, "Approved by HR Admin");
      toast.success(`Approved ${leave.leaveType} for ${leave.employee?.fullName}`);
      fetchLeaves();
      refreshUser();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to approve leave");
    } finally {
      setActionLoadingId(null);
    }
  };

  const onRejectSubmit = async (values: RejectFormValues) => {
    if (!rejectingLeave) return;
    setActionLoadingId(rejectingLeave._id);
    try {
      await leaveService.rejectLeave(rejectingLeave._id, values.reviewRemarks);
      toast.success("Leave request rejected");
      setRejectingLeave(null);
      rejectForm.reset();
      fetchLeaves();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reject leave");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancel = async () => {
    if (!cancellingLeave) return;
    setActionLoadingId(cancellingLeave._id);
    try {
      await leaveService.cancelLeave(cancellingLeave._id);
      toast.success("Leave request cancelled");
      setCancellingLeave(null);
      fetchLeaves();
      refreshUser();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel leave");
    } finally {
      setActionLoadingId(null);
    }
  };

  const ownBalance = user?.employee?.leaveBalance;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-semibold tracking-tight">Leave Management</h2>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Review, approve, or reject employee leave requests and track balances."
              : "Apply for leave, track approval status, and monitor your leave balance."}
          </p>
        </div>
        {user?.employee && (
          <Button
            size="sm"
            onClick={() => {
              applyForm.reset({
                leaveType: "Casual Leave",
                startDate: toYMD(new Date()),
                endDate: toYMD(new Date()),
                reason: "",
              });
              setApplyOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Apply for Leave
          </Button>
        )}
      </div>

      {/* Personal Leave Balance Cards */}
      {ownBalance && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card size="sm" className="gap-1.5">
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">Casual Leave Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{ownBalance.casual} days</p>
            </CardContent>
          </Card>
          <Card size="sm" className="gap-1.5">
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">Sick Leave Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{ownBalance.sick} days</p>
            </CardContent>
          </Card>
          <Card size="sm" className="gap-1.5">
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">Earned Leave Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{ownBalance.earned} days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card size="sm">
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Status">
                  {statusFilter === "all" ? "All Status" : statusFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={typeFilter}
              onValueChange={(v) => {
                setTypeFilter(v ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Leave Types">
                  {typeFilter === "all" ? "All Leave Types" : typeFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Leave Types</SelectItem>
                <SelectItem value="Casual Leave">Casual Leave</SelectItem>
                <SelectItem value="Sick Leave">Sick Leave</SelectItem>
                <SelectItem value="Earned Leave">Earned Leave</SelectItem>
              </SelectContent>
            </Select>

            {isAdmin && (
              <Select
                value={employeeFilter}
                onValueChange={(v) => {
                  setEmployeeFilter(v ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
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

      {/* Leave Requests Table */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarOff className="h-4 w-4" />
            Leave Requests ({meta.total})
          </CardTitle>
          <CardDescription>
            {isAdmin ? "Organization-wide leave applications" : "Your submitted leave applications"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: Math.min(limit, 8) }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : leaves.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              No leave requests match the selected filters.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="rounded-md border border-border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">S.No.</TableHead>
                      {isAdmin && <TableHead>Employee</TableHead>}
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Days</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaves.map((leave, idx) => {
                      const isOwn =
                        user?.employee?._id && leave.employee?._id === user.employee._id;
                      const canCancel =
                        (isOwn || isAdmin) &&
                        (leave.status === "Pending" || leave.status === "Approved");
                      const isBusy = actionLoadingId === leave._id;

                      return (
                        <TableRow key={leave._id}>
                          <TableCell className="text-xs text-muted-foreground tabular-nums">
                            {(page - 1) * limit + idx + 1}
                          </TableCell>
                          {isAdmin && (
                            <TableCell>
                              <p className="text-sm font-medium">{leave.employee?.fullName}</p>
                              <p className="text-xs text-muted-foreground">
                                {leave.employee?.department}
                              </p>
                            </TableCell>
                          )}
                          <TableCell className="font-medium text-sm">{leave.leaveType}</TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDateIST(leave.startDate)} – {formatDateIST(leave.endDate)}
                          </TableCell>
                          <TableCell>{leave.duration}</TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                            {leave.reason}
                          </TableCell>
                          <TableCell>
                            <Badge variant={leave.status === "Approved" ? "default" : "outline"}>
                              {leave.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setViewingLeave(leave)}
                                aria-label="View leave details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              {isAdmin && leave.status === "Pending" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled={isBusy}
                                    onClick={() => setApprovingLeave(leave)}
                                    aria-label="Approve leave"
                                  >
                                    {isBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Check className="h-3.5 w-3.5" />
                                    )}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled={isBusy}
                                    onClick={() => {
                                      rejectForm.reset({ reviewRemarks: "" });
                                      setRejectingLeave(leave);
                                    }}
                                    aria-label="Reject leave"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                </>
                              )}

                              {canCancel && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  disabled={isBusy}
                                  onClick={() => setCancellingLeave(leave)}
                                  aria-label="Cancel leave"
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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

      {/* Apply Leave Dialog */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
            <DialogDescription>
              Submit a new leave request for administrator approval.
            </DialogDescription>
          </DialogHeader>

          <Form {...applyForm}>
            <form onSubmit={applyForm.handleSubmit(onApplySubmit)} className="space-y-4">
              <FormField
                control={applyForm.control}
                name="leaveType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Leave Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select leave type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Casual Leave">
                          Casual Leave ({ownBalance?.casual ?? 0} available)
                        </SelectItem>
                        <SelectItem value="Sick Leave">
                          Sick Leave ({ownBalance?.sick ?? 0} available)
                        </SelectItem>
                        <SelectItem value="Earned Leave">
                          Earned Leave ({ownBalance?.earned ?? 0} available)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={applyForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <DatePickerField value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={applyForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <DatePickerField value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                Estimated duration:{" "}
                <span className="font-semibold text-foreground">{estimatedDays} day(s)</span>
              </div>

              <FormField
                control={applyForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Provide a brief reason for your leave request..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setApplyOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={actionLoadingId === "apply"}>
                  {actionLoadingId === "apply" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Request
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Reject Leave Dialog */}
      <Dialog
        open={Boolean(rejectingLeave)}
        onOpenChange={(open) => !open && setRejectingLeave(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject Leave Request</DialogTitle>
            <DialogDescription>
              Provide remarks for rejecting {rejectingLeave?.employee?.fullName}&apos;s{" "}
              {rejectingLeave?.leaveType}.
            </DialogDescription>
          </DialogHeader>
          <Form {...rejectForm}>
            <form onSubmit={rejectForm.handleSubmit(onRejectSubmit)} className="space-y-4">
              <FormField
                control={rejectForm.control}
                name="reviewRemarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rejection Remarks</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Reason for rejection..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setRejectingLeave(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={actionLoadingId === rejectingLeave?._id}>
                  {actionLoadingId === rejectingLeave?._id && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Confirm Rejection
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* View Leave Details Dialog */}
      <Dialog
        open={Boolean(viewingLeave)}
        onOpenChange={(open) => !open && setViewingLeave(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <DialogTitle>{viewingLeave?.leaveType}</DialogTitle>
              <Badge variant={viewingLeave?.status === "Approved" ? "default" : "outline"}>
                {viewingLeave?.status}
              </Badge>
            </div>
            <DialogDescription>
              {viewingLeave?.employee?.fullName} ({viewingLeave?.employee?.employeeId})
            </DialogDescription>
          </DialogHeader>
          {viewingLeave && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Start Date</p>
                  <p className="font-medium">{formatDateIST(viewingLeave.startDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">End Date</p>
                  <p className="font-medium">{formatDateIST(viewingLeave.endDate)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="font-medium">{viewingLeave.duration} day(s)</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reason</p>
                <p className="mt-0.5 rounded-md border border-border p-2.5 text-xs">
                  {viewingLeave.reason}
                </p>
              </div>
              {viewingLeave.reviewRemarks && (
                <div>
                  <p className="text-xs text-muted-foreground">Review Remarks</p>
                  <p className="mt-0.5 rounded-md border border-border p-2.5 text-xs">
                    {viewingLeave.reviewRemarks}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewingLeave(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Leave Confirmation */}
      <AlertDialog
        open={Boolean(approvingLeave)}
        onOpenChange={(open) => !open && setApprovingLeave(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Leave Request</AlertDialogTitle>
            <AlertDialogDescription>
              Approve {approvingLeave?.duration}-day {approvingLeave?.leaveType} for{" "}
              <span className="font-semibold text-foreground">
                {approvingLeave?.employee?.fullName}
              </span>
              ? This will deduct {approvingLeave?.duration} day(s) from their leave balance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (approvingLeave) {
                  handleApprove(approvingLeave);
                  setApprovingLeave(null);
                }
              }}
            >
              Confirm Approval
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cancel Leave Confirmation */}
      <AlertDialog
        open={Boolean(cancellingLeave)}
        onOpenChange={(open) => !open && setCancellingLeave(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Leave Request</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this {cancellingLeave?.duration}-day{" "}
              {cancellingLeave?.leaveType} request?
              {cancellingLeave?.status === "Approved" &&
                " Your deducted leave balance will be restored."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Request</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel}>Confirm Cancel</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
