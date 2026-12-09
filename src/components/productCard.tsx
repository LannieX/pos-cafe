import { Coffee, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ProductDataType } from "@/types/productType";

interface ProductCardProps {
  product: ProductDataType;
  onClick: (product: ProductDataType) => void;
  compact: boolean;
  disabled?: boolean;
  quantity: number;
}

export default function ProductCard({ product, onClick, compact, disabled, quantity }: ProductCardProps) {
  const soldOut = Boolean(product.soldOutDate);

  return (
    <button
      type="button"
      disabled={disabled || soldOut}
      onClick={() => onClick(product)}
      aria-label={soldOut ? `${product.name} หมด` : `เพิ่ม ${product.name} ลงตะกร้า`}
      className={cn(
        "group relative flex min-w-0 overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring enabled:cursor-pointer enabled:hover:border-primary enabled:active:bg-accent disabled:cursor-not-allowed",
        compact ? "min-h-16 items-center gap-3 p-2" : "flex-col",
        quantity > 0 && "border-primary/60",
      )}
    >
      <span className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden bg-muted text-primary",
        compact ? "size-12 rounded-lg" : "aspect-[5/3] w-full",
      )}>
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt="" loading="lazy" className={cn("absolute inset-0 size-full object-cover", soldOut ? "grayscale opacity-65" : "motion-safe:transition-transform motion-safe:group-hover:scale-105")} />
        ) : (
          <span className={cn("grid place-items-center rounded-full border border-primary/20 bg-accent", compact ? "size-8" : "size-14")}>
            <Coffee className={compact ? "size-4" : "size-6"} aria-hidden="true" />
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-0 grid place-items-center bg-black/20">
            <span className={cn("rounded-md bg-neutral-900/90 px-2 py-1 text-sm font-semibold text-white", compact && "px-1.5 text-xs")}>หมด</span>
          </span>
        )}
        {!compact && !soldOut && quantity > 0 && (
          <span className="absolute right-2 top-2 rounded-md bg-sidebar px-2 py-1 text-xs font-medium tabular-nums text-sidebar-foreground" aria-hidden="true">×{quantity}</span>
        )}
      </span>
      <span className={cn("min-w-0 flex-1", compact ? "flex items-center justify-between gap-2 pr-1" : "flex w-full flex-col gap-0.5 p-3")}>
        <span className="grid min-w-0 gap-0.5">
          <span className="truncate text-xs text-muted-foreground">{product.productType?.name || "สินค้า"}</span>
          <span className="line-clamp-2 font-medium leading-tight">{product.name}</span>
        </span>
        <span className={cn("flex items-center justify-between gap-2", compact ? "shrink-0" : "mt-auto pt-2")}>
          <span className="text-sm font-semibold tabular-nums text-primary sm:text-base">฿{product.price.toLocaleString("th-TH")}</span>
          {!soldOut && (
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-md text-sm font-medium tabular-nums transition-colors group-hover:bg-primary group-hover:text-primary-foreground", quantity > 0 ? "bg-primary text-primary-foreground" : "bg-accent text-primary")}>
              {compact && quantity > 0 ? quantity : <Plus className="size-4" aria-hidden="true" />}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export function ProductCardSkeleton({ compact }: { compact: boolean }) {
  return (
    <div aria-hidden="true" className={cn(
      "flex min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm",
      compact ? "min-h-16 items-center gap-3 p-2" : "flex-col",
    )}>
      <Skeleton className={compact ? "size-12 shrink-0 rounded-lg" : "aspect-[5/3] w-full rounded-none"} />
      <div className={cn("min-w-0 flex-1 space-y-2", compact ? "pr-1" : "p-3")}>
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        {!compact && <Skeleton className="mt-3 h-5 w-1/3" />}
      </div>
      {compact && <Skeleton className="mr-1 size-8 shrink-0" />}
    </div>
  );
}
