import { CircleCheck, EyeOff, PackageX } from "lucide-react";
import { cn } from "@/lib/utils";

export const productSaleStatuses = {
  available: {
    label: "พร้อมขาย",
    description: "แสดงในหน้าขายและเพิ่มลงบิลได้",
    icon: CircleCheck,
    badge: "border-[#b8d5c4] bg-[#e3f2e9] text-[#195a3b]",
    selected: "border-[#91bca5] bg-[#f1f8f3]",
  },
  soldOut: {
    label: "หมดชั่วคราว",
    description: "ยังแสดงในหน้าขาย แต่เพิ่มลงบิลไม่ได้",
    icon: PackageX,
    badge: "border-[#e5c58a] bg-[#fff0cf] text-[#754906]",
    selected: "border-[#d9b980] bg-[#fff8ea]",
  },
  hidden: {
    label: "ปิดขาย",
    description: "ซ่อนสินค้าจากหน้าขาย",
    icon: EyeOff,
    badge: "border-border bg-muted text-muted-foreground",
    selected: "border-input bg-muted",
  },
} as const;

export type ProductSaleStatus = keyof typeof productSaleStatuses;

export function getProductSaleStatus(active: boolean, soldOut: boolean): ProductSaleStatus {
  if (!active) return "hidden";
  return soldOut ? "soldOut" : "available";
}

export function ProductSaleStatusBadge({ status }: { status: ProductSaleStatus }) {
  const { badge, icon: Icon, label } = productSaleStatuses[status];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-1 text-xs font-medium", badge)}>
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
