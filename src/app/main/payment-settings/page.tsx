"use client";

import { useEffect, useState, type FormEvent } from "react";
import { QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, ApiServices } from "@/services/api.service";

export default function PaymentSettingsPage() {
  const [savedTarget, setSavedTarget] = useState<string | null>(null);
  const [target, setTarget] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void ApiServices("GET", "/payment-settings").then(
      ({ data }) => {
        if (!active) return;
        setSavedTarget(data.promptPayTarget);
        setTarget(data.promptPayTarget);
      },
      () => {
        if (!active) return;
        setFailed(true);
        toast.error("โหลดการตั้งค่าพร้อมเพย์ไม่สำเร็จ", { id: "payment-settings" });
      },
    );
    return () => { active = false; };
  }, [attempt]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || target === savedTarget) return;
    if (!/^0[689]\d{8}$/.test(target)) {
      toast.warning("กรุณากรอกเบอร์มือถือพร้อมเพย์ 10 หลัก");
      return;
    }

    setSaving(true);
    try {
      const { data } = await ApiServices("PATCH", "/payment-settings", { promptPayTarget: target });
      setSavedTarget(data.promptPayTarget);
      setTarget(data.promptPayTarget);
      toast.success("บันทึกเบอร์พร้อมเพย์แล้ว");
    } catch (error) {
      toast.error(error instanceof ApiError && error.status === 403
        ? "เฉพาะผู้ดูแลระบบเท่านั้นที่เปลี่ยนเบอร์รับเงินได้"
        : "บันทึกเบอร์พร้อมเพย์ไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="min-w-0 space-y-5" aria-labelledby="payment-settings-heading">
      <h1 id="payment-settings-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">ตั้งค่าการรับเงิน</h1>
      <div className="w-full max-w-lg rounded-2xl border bg-card">
        <div className="flex items-center gap-3 border-b p-4 sm:p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary"><QrCode aria-hidden="true" /></span>
          <h2 className="text-xl font-semibold">พร้อมเพย์</h2>
        </div>
        {failed ? (
          <div className="p-4 sm:p-5">
            <Button type="button" variant="outline" onClick={() => {
              toast.dismiss("payment-settings");
              setFailed(false);
              setAttempt((value) => value + 1);
            }}>ลองอีกครั้ง</Button>
          </div>
        ) : savedTarget === null ? (
          <div className="space-y-3 p-4 sm:p-5" aria-busy="true" aria-label="กำลังโหลดการตั้งค่า">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <form noValidate className="space-y-4 p-4 sm:p-5" onSubmit={save}>
            <div className="space-y-2">
              <Label htmlFor="promptpay-target">เบอร์มือถือรับเงิน</Label>
              <Input id="promptpay-target" type="tel" inputMode="numeric" autoComplete="off" value={target} disabled={saving} onChange={(event) => setTarget(event.target.value.replace(/\D/g, "").slice(0, 10))} className="h-11 bg-background tabular-nums" />
              <p className="text-sm text-muted-foreground">เบอร์นี้จะใช้กับ QR ของบิลใหม่</p>
            </div>
            <Button type="submit" disabled={saving || target === savedTarget}>{saving ? "กำลังบันทึก…" : "บันทึกเบอร์พร้อมเพย์"}</Button>
          </form>
        )}
      </div>
    </section>
  );
}
