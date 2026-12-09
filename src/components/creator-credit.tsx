import { cn } from "@/lib/utils";

export function CreatorCredit({ className }: { className?: string }) {
  return (
    <p className={cn("text-center text-[10px] font-medium tracking-widest text-muted-foreground", className)}>
      MADE BY MARUSLAMDEVZ
    </p>
  );
}
