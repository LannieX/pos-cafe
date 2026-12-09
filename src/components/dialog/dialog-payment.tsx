import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PaymentStatus } from "@/components/payment-status";
import { OrderType } from "@/types/orderType";
import { CartItemType } from "@/types/productType";
import { PromptPayQr } from "../promptpay-qr";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";

export type PaymentDraft = {
  items: CartItemType[];
  promptPayTarget: string;
  requestId: string;
  queueNumber: string;
};

export function DialogPayment({
  order,
  draft,
  loadingPayment,
  handleConfirm,
  handleSaveDraft,
  handleClose,
}: {
  order: OrderType | null;
  draft?: PaymentDraft | null;
  loadingPayment: boolean;
  handleConfirm: (id: number) => void;
  handleSaveDraft?: (paid: boolean) => void;
  handleClose: () => void;
}) {
  const paid = order?.isPay ?? false;
  const lines = order
    ? order.items.map((item) => ({ id: item.id, name: item.productName ?? item.product.name, quantity: item.quantity, price: item.price, sweetness: item.sweetness }))
    : (draft?.items ?? []).map((item) => ({ id: item.lineId, name: item.name, quantity: item.quantity, price: item.price, sweetness: item.sweetness }));
  const total = order?.totalPrice ?? lines.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const target = order?.promptPayTarget ?? draft?.promptPayTarget;
  const queueNumber = order?.queueNumber ?? draft?.queueNumber;
  const open = Boolean(order || draft);
  const paidAt = order?.paidAt ? new Date(order.paidAt).toLocaleString("th-TH", {
    timeZone: "Asia/Bangkok",
    dateStyle: "medium",
    timeStyle: "short",
  }) : null;

  return (
    <Dialog open={open} onOpenChange={(open) => { if (!open && !loadingPayment) handleClose(); }}>
      {open && (
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-h-[calc(100dvh-3rem)] sm:max-w-[min(48rem,calc(100%-3rem))] lg:max-h-[calc(100dvh-4rem)] lg:max-w-4xl [&>[data-slot=dialog-close]]:grid [&>[data-slot=dialog-close]]:size-9 [&>[data-slot=dialog-close]]:place-items-center" showCloseButton={!loadingPayment}>
          <DialogHeader className="shrink-0 border-b px-4 py-4 pr-14 text-left sm:px-7 sm:py-6 sm:pr-16">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <DialogTitle className="min-w-0 wrap-anywhere text-2xl sm:text-3xl">{order ? `บิล ${queueNumber}` : `ชำระเงิน · คิว ${queueNumber}`}</DialogTitle>
              {order && <PaymentStatus paid={paid} className="px-3 py-1.5" />}
              {draft && <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">ยังไม่บันทึกบิล</span>}
            </div>
            <DialogDescription>
              {paid
                ? [order?.paymentMethod, paidAt].filter(Boolean).join(" · ") || "บิลนี้บันทึกการรับเงินแล้ว"
                : "ตรวจสอบยอดโอนก่อนกดยืนยันรับเงิน"}
            </DialogDescription>
          </DialogHeader>
          <div className={`grid min-h-0 min-w-0 grid-cols-1 gap-4 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4 sm:gap-5 sm:px-7 sm:py-6 ${paid || !target ? "" : "sm:grid-cols-[minmax(0,1fr)_minmax(13rem,0.7fr)]"}`}>
            <div className="min-w-0 self-start rounded-xl border bg-background p-4 sm:p-5">
              <ul className="max-h-[clamp(6rem,26dvh,14rem)] divide-y overflow-y-auto pr-2 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:outline-ring sm:max-h-[clamp(8rem,40dvh,22rem)]" tabIndex={0} aria-label="รายการออเดอร์">
                {lines.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 py-3 text-sm sm:text-base">
                    <span className="min-w-0 wrap-anywhere">
                      {item.name} × {item.quantity}
                      {item.sweetness && <span className="block text-xs text-muted-foreground">หวาน {item.sweetness}</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">฿{(item.price * item.quantity).toLocaleString("th-TH")}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-t pt-4 font-semibold">
                <span>{paid ? "ยอดที่รับแล้ว" : "ยอดที่ต้องรับ"}</span>
                <span className="text-xl tabular-nums text-primary sm:text-3xl">฿{total.toLocaleString("th-TH")}</span>
              </div>
            </div>
            {!paid && target && <PromptPayQr amount={total} target={target} />}
          </div>
          <div className={`grid shrink-0 gap-2 border-t bg-card px-4 py-3 sm:gap-3 sm:px-7 sm:py-4 ${paid ? "justify-end" : "grid-cols-2"}`}>
            {draft && (
              <Button type="button" variant="ghost" className="col-span-2 justify-self-start px-2" disabled={loadingPayment} onClick={handleClose}>
                กลับไปแก้รายการ
              </Button>
            )}
            <Button
              variant="outline"
              disabled={loadingPayment}
              className="h-auto min-h-12 min-w-0 whitespace-normal px-2 text-sm sm:text-base"
              onClick={draft ? () => handleSaveDraft?.(false) : handleClose}
            >
              {draft ? "บันทึกไว้รับเงินทีหลัง" : "ปิด"}
            </Button>
            {!paid && (
              <Button
                disabled={loadingPayment}
                className="h-auto min-h-12 min-w-0 whitespace-normal px-2 text-sm sm:text-base"
                onClick={() => order ? handleConfirm(order.id) : handleSaveDraft?.(true)}
              >
                {loadingPayment ? <><Spinner /> กำลังบันทึก…</> : "ยืนยันรับเงิน"}
              </Button>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
