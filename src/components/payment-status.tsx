import { CircleCheck, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

export function PaymentStatus({ paid, className }: { paid: boolean; className?: string }) {
  const Icon = paid ? CircleCheck : Clock3;

  return (
    <span className={cn(
      "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-sm font-medium",
      paid ? "border-[#a9cebb] bg-[#e3f2e9] text-[#195a3b]" : "border-[#e5c58a] bg-[#fff0cf] text-[#754906]",
      className,
    )}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {paid ? "รับเงินแล้ว" : "รอรับเงิน"}
    </span>
  );
}
