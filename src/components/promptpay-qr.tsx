"use client";

import { toast } from "sonner";

export function PromptPayQr({ amount, target }: { amount: number; target: string }) {
  const qrSource = `https://promptpay.io/${encodeURIComponent(target)}/${amount}.png`;

  return (
    <div className="flex min-w-0 flex-col items-center gap-3 self-start rounded-xl border bg-white p-3 sm:p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/PromptPay.jpg" alt="พร้อมเพย์" className="max-h-10 w-28 object-contain" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qrSource} className="block aspect-square w-full max-w-56 object-contain sm:max-w-64" alt="QR พร้อมเพย์สำหรับยอดรวม" onError={() => toast.error("โหลด QR พร้อมเพย์ไม่สำเร็จ กรุณาเปิดบิลอีกครั้ง", { id: "promptpay-qr" })} />
      <p className="text-sm font-medium tabular-nums text-neutral-800">{target.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3")}</p>
    </div>
  );
}
