"use client";

import React, { useMemo } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useTheme } from "next-themes";

interface AttendancePoint {
  date: string;
  label: string;
  present: number;
  absent: number;
  halfDay: number;
  leave: number;
}

interface DepartmentPoint {
  department: string;
  count: number;
}

function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return useMemo(
    () => ({
      isDark,
      textColor: isDark ? "#a1a1aa" : "#52525b",
      titleColor: isDark ? "#fafafa" : "#09090b",
      gridColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
      tooltipBg: isDark ? "#18181b" : "#ffffff",
      tooltipBorder: isDark ? "#27272a" : "#e4e4e7",
      tooltipText: isDark ? "#fafafa" : "#09090b",
      primarySeries: isDark ? "#60a5fa" : "#3b82f6",
      secondarySeries: isDark ? "#fbbf24" : "#f59e0b",
      tertiarySeries: isDark ? "#f87171" : "#ef4444",
      quaternarySeries: isDark ? "#a78bfa" : "#8b5cf6",
    }),
    [isDark]
  );
}

export function AttendanceOverviewChart({ data }: { data: AttendancePoint[] }) {
  const theme = useChartTheme();

  const options = useMemo<Highcharts.Options>(
    () => ({
      chart: {
        type: "column",
        backgroundColor: "transparent",
        height: 280,
        style: {
          fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
        },
      },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        categories: data.map((d) => d.label),
        lineColor: theme.gridColor,
        tickColor: "transparent",
        labels: {
          style: { color: theme.textColor, fontSize: "11px" },
        },
      },
      yAxis: {
        min: 0,
        allowDecimals: false,
        title: { text: undefined },
        gridLineColor: theme.gridColor,
        gridLineDashStyle: "Dash",
        labels: {
          style: { color: theme.textColor, fontSize: "11px" },
        },
      },
      legend: {
        align: "right",
        verticalAlign: "top",
        itemStyle: {
          color: theme.textColor,
          fontSize: "11px",
          fontWeight: "500",
        },
        itemHoverStyle: {
          color: theme.titleColor,
        },
      },
      tooltip: {
        shared: true,
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderRadius: 8,
        shadow: false,
        style: { color: theme.tooltipText, fontSize: "12px" },
      },
      plotOptions: {
        column: {
          borderWidth: 0,
          borderRadius: 3,
          groupPadding: 0.16,
          pointPadding: 0.06,
        },
      },
      series: [
        {
          type: "column",
          name: "Present",
          data: data.map((d) => d.present),
          color: theme.primarySeries,
        },
        {
          type: "column",
          name: "Half Day",
          data: data.map((d) => d.halfDay),
          color: theme.secondarySeries,
        },
        {
          type: "column",
          name: "Absent",
          data: data.map((d) => d.absent),
          color: theme.tertiarySeries,
        },
      ],
    }),
    [data, theme]
  );

  return <HighchartsReact highcharts={Highcharts} options={options} />;
}

export function DepartmentDistributionChart({ data }: { data: DepartmentPoint[] }) {
  const theme = useChartTheme();

  const options = useMemo<Highcharts.Options>(
    () => ({
      chart: {
        type: "bar",
        backgroundColor: "transparent",
        height: 280,
        style: {
          fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
        },
      },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        categories: data.map((d) => d.department),
        lineColor: theme.gridColor,
        tickColor: "transparent",
        labels: {
          style: { color: theme.textColor, fontSize: "11px" },
        },
      },
      yAxis: {
        min: 0,
        allowDecimals: false,
        title: { text: undefined },
        gridLineColor: theme.gridColor,
        gridLineDashStyle: "Dash",
        labels: {
          style: { color: theme.textColor, fontSize: "11px" },
        },
      },
      legend: { enabled: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderRadius: 8,
        shadow: false,
        style: { color: theme.tooltipText, fontSize: "12px" },
        pointFormat: "<b>{point.y}</b> employee(s)",
      },
      plotOptions: {
        bar: {
          borderWidth: 0,
          borderRadius: 3,
          pointWidth: 16,
          dataLabels: {
            enabled: true,
            style: {
              color: theme.textColor,
              fontSize: "11px",
              fontWeight: "500",
              textOutline: "none",
            },
          },
        },
      },
      series: [
        {
          type: "bar",
          name: "Employees",
          data: data.map((d) => d.count),
          color: theme.primarySeries,
        },
      ],
    }),
    [data, theme]
  );

  return <HighchartsReact highcharts={Highcharts} options={options} />;
}

export function EmployeeAttendanceDonutChart({
  present,
  absent,
  leave,
}: {
  present: number;
  absent: number;
  leave: number;
}) {
  const theme = useChartTheme();

  const options = useMemo<Highcharts.Options>(
    () => ({
      chart: {
        type: "pie",
        backgroundColor: "transparent",
        height: 240,
        style: {
          fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
        },
      },
      title: { text: undefined },
      credits: { enabled: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderRadius: 8,
        shadow: false,
        style: { color: theme.tooltipText, fontSize: "12px" },
        pointFormat: "<b>{point.y}</b> day(s) ({point.percentage:.0f}%)",
      },
      legend: {
        align: "center",
        verticalAlign: "bottom",
        itemStyle: {
          color: theme.textColor,
          fontSize: "11px",
          fontWeight: "500",
        },
        itemHoverStyle: {
          color: theme.titleColor,
        },
      },
      plotOptions: {
        pie: {
          innerSize: "62%",
          borderWidth: 2,
          borderColor: theme.isDark ? "#18181b" : "#ffffff",
          dataLabels: { enabled: false },
          showInLegend: true,
        },
      },
      series: [
        {
          type: "pie",
          name: "Days",
          data: [
            { name: "Present", y: present, color: theme.primarySeries },
            { name: "Leave", y: leave, color: theme.quaternarySeries },
            { name: "Absent", y: absent, color: theme.tertiarySeries },
          ],
        },
      ],
    }),
    [present, absent, leave, theme]
  );

  return <HighchartsReact highcharts={Highcharts} options={options} />;
}
