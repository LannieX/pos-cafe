import { ReceiptText, Wallet } from "lucide-react";
import { PaymentStatus } from "@/components/payment-status";
import { OrderType } from "@/types/orderType";

export default function OrderCard({ order, onSelect, disabled }: { order: OrderType; onSelect: () => void; disabled?: boolean }) {
  const date = new Date(order.createdAt);
  const ActionIcon = order.isPay ? ReceiptText : Wallet;

  return (
    <button type="button" disabled={disabled} onClick={onSelect} className="group min-w-0 space-y-4 enabled:cursor-pointer disabled:cursor-wait rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="min-w-0 wrap-anywhere text-xl font-semibold">{order.queueNumber}</h2>
        <PaymentStatus paid={order.isPay} />
      </div>
      <p className="line-clamp-2 min-h-10 wrap-anywhere text-sm text-muted-foreground">
        {order.items.map((item) => `${item.productName ?? item.product?.name ?? "สินค้า"} × ${item.quantity}`).join(" · ")}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div>
          <p className="font-semibold tabular-nums text-primary">฿{order.totalPrice.toLocaleString("th-TH")}</p>
          <time dateTime={order.createdAt} className="text-xs text-muted-foreground">{date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" })}</time>
        </div>
        <span className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
          order.isPay
            ? "bg-accent text-primary group-hover:bg-primary group-hover:text-primary-foreground"
            : "bg-[#fff0cf] text-[#754906] group-hover:bg-[#f8deb0]"
        }`}>
          <ActionIcon className="size-4" aria-hidden="true" />
          {order.isPay ? "ดูบิล" : "รับเงิน"}
        </span>
      </div>
    </button>
  );
}
