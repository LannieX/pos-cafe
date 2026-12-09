import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return <Image src="/brand-mark.svg" width={64} height={64} alt="" className={cn("size-9 shrink-0", className)} />;
}
