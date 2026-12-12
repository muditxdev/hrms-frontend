"use client";

import React from "react";
import { Employee } from "@/types";
import { formatCurrencyINR, formatDateIST } from "@/lib/date";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface EmployeeDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}

export function EmployeeDetailDialog({
  open,
  onOpenChange,
  employee,
}: EmployeeDetailDialogProps) {
  if (!employee) return null;

  const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value || "—"}</p>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle className="text-xl">{employee.fullName}</DialogTitle>
              <DialogDescription>
                {employee.designation} · {employee.department}
              </DialogDescription>
            </div>
            <Badge variant={employee.employmentStatus === "Active" ? "default" : "outline"}>
              {employee.employmentStatus}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Personal Information
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Email" value={employee.email} />
              <InfoRow label="Phone" value={employee.phone} />
              <InfoRow label="Gender" value={employee.gender} />
              <InfoRow label="Date of Birth" value={formatDateIST(employee.dateOfBirth)} />
              <div className="col-span-2">
                <InfoRow label="Address" value={employee.address} />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Employment Details
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Employee ID" value={employee.employeeId} />
              <InfoRow label="Employment Type" value={employee.employmentType} />
              <InfoRow label="Joining Date" value={formatDateIST(employee.joiningDate)} />
              <InfoRow label="Reporting Manager" value={employee.reportingManager} />
              <InfoRow label="Annual Salary" value={formatCurrencyINR(employee.salary)} />
              <InfoRow label="System Role" value={employee.user?.role || "EMPLOYEE"} />
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Leave Balance
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border border-border p-3 text-center">
                <p className="text-xs text-muted-foreground">Casual</p>
                <p className="text-lg font-semibold">{employee.leaveBalance.casual}</p>
              </div>
              <div className="rounded-md border border-border p-3 text-center">
                <p className="text-xs text-muted-foreground">Sick</p>
                <p className="text-lg font-semibold">{employee.leaveBalance.sick}</p>
              </div>
              <div className="rounded-md border border-border p-3 text-center">
                <p className="text-xs text-muted-foreground">Earned</p>
                <p className="text-lg font-semibold">{employee.leaveBalance.earned}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
