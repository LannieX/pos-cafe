"use client";

import { DialogPayment } from "@/components/dialog/dialog-payment";
import { Skeleton } from "@/components/ui/skeleton";
import OrderCard from "@/components/orderCard";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { checkoutErrorMessage, ConfirmOrderPayment, GetCheckoutStatus, GetOrdersForDate } from "@/services/orderService";
import { OrderType } from "@/types/orderType";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ReceiptText } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { th } from "date-fns/locale";

const paymentFilters = [
  { value: "all", label: "ทั้งหมด" },
  { value: "unpaid", label: "รอรับเงิน" },
  { value: "paid", label: "รับเงินแล้ว" },
] as const;

const bangkokDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Bangkok",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dateLabel = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  dateStyle: "long",
});

const monthLabels = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("th-TH", { month: "long" }).format(new Date(2000, month, 1)),
);

function calendarDate(date: string) {
  if (!date) return undefined;
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date();
  result.setFullYear(year, month - 1, day);
  result.setHours(0, 0, 0, 0);
  return result;
}

function formatCalendarDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function subscribeToBangkokDate(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function getBangkokDate() {
  return bangkokDate.format(new Date());
}

export default function OrdersPage() {
  const today = useSyncExternalStore(subscribeToBangkokDate, getBangkokDate, () => "");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>();
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const selectedDate = dateOverride ?? today;
  const [loadedDate, setLoadedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof paymentFilters)[number]["value"]>("all");

  useEffect(() => {
    if (!selectedDate) return;
    let current = true;
    void GetOrdersForDate(selectedDate).then(
      (result) => {
        if (!current) return;
        setOrders(result.data);
        setLoadError(false);
        setLoadedDate(selectedDate);
        setLoading(false);
      },
      () => {
        if (!current) return;
        setLoadError(true);
        setLoadedDate(selectedDate);
        toast.error("โหลดออเดอร์ไม่สำเร็จ", { id: "orders-load" });
        setLoading(false);
      },
    );
    return () => { current = false; };
  }, [selectedDate, loadAttempt]);

  function reloadOrders() {
    setLoading(true);
    setLoadError(false);
    toast.dismiss("orders-load");
    setLoadAttempt((attempt) => attempt + 1);
  }

  function changeDate(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today || date === selectedDate) return;
    setOrders([]);
    setDateOverride(date === today ? null : date);
    reloadOrders();
  }

  async function confirmPayment(id: number) {
    if (loadingPayment) return;
    setLoadingPayment(true);
    try {
      await GetCheckoutStatus();
    } catch (error) {
      toast.error(checkoutErrorMessage(error));
      setLoadingPayment(false);
      return;
    }
    try {
      const { data: updated } = await ConfirmOrderPayment(id);
      setOrders((items) => items.map((order) => order.id === updated.id ? updated : order));
      setSelectedOrder(updated);
      toast.success(`รับเงินแล้ว · คิว ${updated.queueNumber}`);
    } catch {
      toast.error("บันทึกการรับเงินไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setLoadingPayment(false);
    }
  }

  const calendarToday = calendarDate(today);
  const calendarSelection = calendarDate(selectedDate);
  const displayedMonth = calendarMonth ?? calendarSelection;
  const calendarYear = displayedMonth?.getFullYear();
  const todayYear = calendarToday?.getFullYear();
  const lastMonth = calendarYear === todayYear ? calendarToday?.getMonth() ?? 11 : 11;
  const selectedDateLabel = selectedDate ? dateLabel.format(new Date(`${selectedDate}T00:00:00+07:00`)) : "เลือกวันที่";
  const isLoading = loading || loadedDate !== selectedDate;
  const queueQuery = query.trim().toLowerCase();
  const visibleOrders = (loadedDate === selectedDate ? orders : []).filter((order) =>
    (filter === "all" || order.isPay === (filter === "paid")) &&
    order.queueNumber.toLowerCase().includes(queueQuery),
  );

  return (
    <section className="space-y-6" aria-labelledby="orders-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 id="orders-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">ออเดอร์</h1>
        <Button variant="outline" onClick={reloadOrders} disabled={isLoading || loadingPayment}>รีเฟรช</Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2" role="group" aria-label="เลือกวันของออเดอร์">
          <Button type="button" variant="outline" size="icon" aria-label="วันก่อนหน้า" disabled={selectedDate <= "0001-01-01"} onClick={() => changeDate(shiftDate(selectedDate, -1))}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Popover open={calendarOpen} onOpenChange={(open) => {
            if (open) setCalendarMonth(calendarSelection);
            setCalendarOpen(open);
          }}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                disabled={!calendarToday}
                aria-label={`วันที่ออเดอร์ ${selectedDateLabel}`}
                className="h-10 min-w-0 max-w-full justify-start bg-background font-normal"
              >
                <CalendarDays aria-hidden="true" />
                <span className="truncate">{selectedDateLabel}</span>
                <ChevronDown className="text-muted-foreground" aria-hidden="true" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              collisionPadding={12}
              className="w-auto max-w-[calc(100vw-1.5rem)] max-h-(--radix-popover-content-available-height) overflow-y-auto p-0"
              aria-label="ปฏิทินออเดอร์"
            >
              {displayedMonth && calendarYear !== undefined && todayYear !== undefined && (
                <div className="flex gap-2 border-b p-3">
                  <Select value={String(displayedMonth.getMonth())} onValueChange={(value) => {
                    const month = new Date(displayedMonth);
                    month.setMonth(Number(value), 1);
                    setCalendarMonth(month);
                  }}>
                    <SelectTrigger aria-label="เดือน" className="min-w-0 flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper" collisionPadding={12}>
                      {monthLabels.slice(0, lastMonth + 1).map((label, month) => (
                        <SelectItem key={month} value={String(month)}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={String(calendarYear)} onValueChange={(value) => {
                    const year = Number(value);
                    const month = new Date(displayedMonth);
                    const last = year === todayYear ? calendarToday?.getMonth() ?? 11 : 11;
                    month.setFullYear(year, Math.min(displayedMonth.getMonth(), last), 1);
                    setCalendarMonth(month);
                  }}>
                    <SelectTrigger aria-label="ปี" className="w-22">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper" collisionPadding={12}>
                      {Array.from({ length: 1 + Math.max(99, todayYear - calendarYear) }, (_, offset) => {
                        const year = todayYear - offset;
                        return <SelectItem key={year} value={String(year)}>{year + 543}</SelectItem>;
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Calendar
                mode="single"
                hideNavigation
                classNames={{ month_caption: "sr-only" }}
                required
                autoFocus
                locale={th}
                today={calendarToday}
                month={displayedMonth}
                onMonthChange={setCalendarMonth}
                selected={calendarSelection}
                endMonth={calendarToday}
                disabled={calendarToday ? { after: calendarToday } : undefined}
                onSelect={(date) => {
                  if (!date) return;
                  changeDate(formatCalendarDate(date));
                  setCalendarOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          <Button type="button" variant="outline" size="icon" aria-label="วันถัดไป" disabled={selectedDate >= today} onClick={() => changeDate(shiftDate(selectedDate, 1))}>
            <ChevronRight aria-hidden="true" />
          </Button>
          <Button type="button" variant="ghost" onClick={() => changeDate(today)} disabled={selectedDate === today}>วันนี้</Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3">
        <div className="flex flex-wrap gap-1" role="group" aria-label="สถานะชำระเงิน">
          {paymentFilters.map(({ value, label }) => (
            <Button key={value} variant={filter === value ? "default" : "ghost"} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</Button>
          ))}
        </div>
        <Input type="search" aria-label="ค้นหาเลขคิว" placeholder="ค้นหาเลขคิว เช่น Q-001" value={query} onChange={(event) => setQuery(event.target.value)} className="h-10 w-full bg-background sm:w-56" />
      </div>
      {loadError && loadedDate === selectedDate ? (
        <div className="grid min-h-44 place-content-center justify-items-center gap-3 rounded-2xl border border-dashed p-4 text-center">
          <Button variant="outline" onClick={reloadOrders}>ลองอีกครั้ง</Button>
        </div>
      ) : isLoading || visibleOrders.length ? (
        <div className="space-y-4" aria-busy={isLoading} aria-label={isLoading ? "กำลังโหลดออเดอร์" : undefined}>
          {visibleOrders.length
            ? <p className="text-sm text-muted-foreground">{visibleOrders.length} จาก {orders.length} ออเดอร์</p>
            : <Skeleton className="h-5 w-28" />}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
            {visibleOrders.length ? visibleOrders.map((order) => (
              <OrderCard key={order.id} order={order} disabled={isLoading} onSelect={() => setSelectedOrder(order)} />
            )) : Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5" aria-hidden="true">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>
                <div className="min-h-10 space-y-2">
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <div className="space-y-2"><Skeleton className="h-4 w-16" /><Skeleton className="h-3 w-10" /></div>
                  <Skeleton className="h-9 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid min-h-52 place-content-center justify-items-center gap-3 rounded-2xl border border-dashed bg-card text-muted-foreground">
          <ReceiptText aria-hidden="true" />
          {orders.length ? "ไม่พบบิลที่ตรงกับตัวกรอง" : "ไม่มีออเดอร์ในวันที่เลือก"}
        </div>
      )}

      <DialogPayment order={selectedOrder} loadingPayment={loadingPayment} handleClose={() => setSelectedOrder(null)} handleConfirm={confirmPayment} />
    </section>
  );
}
