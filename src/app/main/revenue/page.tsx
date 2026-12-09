"use client";

import { useEffect, useState } from "react";
import { ChartNoAxesColumnIncreasing, ReceiptText, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GetRevenue, RevenuePeriod, RevenueSummary } from "@/services/orderService";
import { cn } from "@/lib/utils";

const periods = [
  { value: "day", label: "วันนี้" },
  { value: "week", label: "สัปดาห์นี้" },
  { value: "month", label: "เดือนนี้" },
  { value: "year", label: "ปีนี้" },
  { value: "all", label: "ทั้งหมด" },
] as const;

const baht = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const pointFormats: Record<RevenuePeriod, Intl.DateTimeFormatOptions> = {
  day: { hour: "2-digit", minute: "2-digit", hourCycle: "h23" },
  week: { day: "numeric", month: "short" },
  month: { day: "numeric", month: "short" },
  year: { month: "short" },
  all: { year: "numeric" },
};

function pointLabel(start: string, period: RevenuePeriod) {
  return new Intl.DateTimeFormat("th-TH", {
    ...pointFormats[period],
    timeZone: "Asia/Bangkok",
  }).format(new Date(`${start}+07:00`));
}

export default function RevenuePage() {
  const [period, setPeriod] = useState<RevenuePeriod>("day");
  const [summary, setSummary] = useState<RevenueSummary | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void GetRevenue(period).then(
      (result) => { if (active) setSummary(result); },
      () => {
        if (!active) return;
        setFailed(true);
        toast.error("โหลดสรุปรายได้ไม่สำเร็จ", { id: "revenue-load" });
      },
    );
    return () => { active = false; };
  }, [period, attempt]);

  function selectPeriod(nextPeriod: RevenuePeriod) {
    if (period === nextPeriod && !failed) return;
    toast.dismiss("revenue-load");
    setPeriod(nextPeriod);
    setFailed(false);
    setSummary(null);
    setSelectedBucket(null);
    setAttempt((current) => current + 1);
  }

  const points = summary?.points ?? [];
  const selectedPoint = points.find((point) => point.start === selectedBucket);
  const largest = Math.max(1, ...points.map((point) => point.total));
  const average = summary?.count ? summary.total / summary.count : 0;

  return (
    <section className="min-w-0 space-y-5" aria-labelledby="revenue-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="revenue-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">สรุปรายได้</h1>
          <p className="mt-1 text-sm text-muted-foreground">นับเฉพาะบิลที่รับเงินแล้ว · เวลาไทย</p>
        </div>
        <div className="flex min-w-0 max-w-full flex-wrap gap-1 rounded-xl border bg-card p-1" role="group" aria-label="ช่วงเวลารายได้">
          {periods.map(({ value, label }) => (
            <Button key={value} size="sm" variant={period === value ? "default" : "ghost"} aria-pressed={period === value} onClick={() => selectPeriod(value)}>
              {label}
            </Button>
          ))}
        </div>
      </div>

      {failed ? (
        <div className="grid min-h-48 place-content-center rounded-2xl border border-dashed bg-card p-4">
          <Button variant="outline" onClick={() => selectPeriod(period)}>ลองอีกครั้ง</Button>
        </div>
      ) : (
        <div className="space-y-5" aria-busy={!summary} aria-label={!summary ? "กำลังโหลดสรุปรายได้" : undefined}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="min-w-0 rounded-2xl bg-linear-to-br from-[#1d352c] to-[#37634f] p-5 text-white shadow-sm sm:col-span-2 xl:col-span-1">
              <div className="flex items-center gap-2 text-sm font-medium text-white/90"><Wallet className="size-4" aria-hidden="true" /> รายได้รวม</div>
              {summary
                ? <p className="mt-3 wrap-break-word text-3xl font-semibold tabular-nums">{baht.format(summary.total)}</p>
                : <Skeleton className="mt-3 h-9 w-32 bg-white/25" />}
            </div>
            <div className="min-w-0 rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><ReceiptText className="size-4" aria-hidden="true" /> บิลที่รับเงินแล้ว</div>
              {summary
                ? <p className="mt-3 text-3xl font-semibold tabular-nums">{summary.count.toLocaleString("th-TH")} <span className="text-sm font-medium text-muted-foreground">บิล</span></p>
                : <Skeleton className="mt-3 h-9 w-20" />}
            </div>
            <div className="min-w-0 rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><ChartNoAxesColumnIncreasing className="size-4" aria-hidden="true" /> เฉลี่ยต่อบิล</div>
              {summary
                ? <p className="mt-3 wrap-break-word text-3xl font-semibold tabular-nums">{baht.format(average)}</p>
                : <Skeleton className="mt-3 h-9 w-28" />}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border bg-card">
            <div className="flex min-h-18 flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
              <h2 className="text-lg font-semibold">รายได้แต่ละช่วง</h2>
              {selectedPoint && (
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {pointLabel(selectedPoint.start, period)} · <strong className="text-primary">{baht.format(selectedPoint.total)}</strong> · {selectedPoint.count.toLocaleString("th-TH")} บิล
                </p>
              )}
            </div>
            {!summary ? (
              <div className="flex h-56 items-end gap-3 px-4 py-4 sm:px-6" aria-hidden="true">
                {[35, 60, 45, 75, 55, 85, 65, 90].map((height) => (
                  <Skeleton key={height} className="min-w-0 flex-1 rounded-b-none" style={{ height: `${height}%` }} />
                ))}
              </div>
            ) : summary.count ? (
              <div className="max-w-full overflow-x-auto overscroll-x-contain px-3 py-4 sm:px-5" role="group" aria-label="กราฟรายได้ กดแท่งกราฟเพื่อดูยอดและจำนวนบิล">
                <div className="flex h-48 gap-1 sm:gap-2" style={{ minWidth: Math.max(0, points.length * 42) }}>
                  {points.map((point) => {
                    const label = pointLabel(point.start, period);
                    const active = point.start === selectedBucket;
                    return (
                      <button
                        key={point.start}
                        type="button"
                        aria-label={`${label} รายได้ ${baht.format(point.total)} จำนวน ${point.count} บิล`}
                        aria-pressed={active}
                        onClick={() => setSelectedBucket(point.start)}
                        className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-2 rounded-md px-1 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span className="flex w-full flex-1 items-end justify-center border-b">
                          <span className={cn("w-full max-w-14 rounded-t-md transition-colors", active ? "bg-primary" : "bg-[#93baa5] group-hover:bg-primary/70")} style={{ height: `max(2px, ${point.total / largest * 100}%)` }} />
                        </span>
                        <span className="w-full truncate text-center text-xs text-muted-foreground" title={label}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="grid min-h-44 place-content-center px-4 text-center text-sm text-muted-foreground">ยังไม่มีบิลที่รับเงินแล้วในช่วงนี้</p>
            )}
          </div>
          {!!summary?.legacyCount && <p className="text-sm text-muted-foreground">บิลเก่า {summary.legacyCount.toLocaleString("th-TH")} บิลที่ไม่มีเวลารับเงิน ใช้เวลาเปิดบิลแทน</p>}
        </div>
      )}
    </section>
  );
}
