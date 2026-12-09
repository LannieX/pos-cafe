import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartItemType, SweetnessLevel, sweetnessLevels } from "@/types/productType";

interface CartItemProps {
  item: CartItemType;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  onSweetnessChange: (sweetness: SweetnessLevel) => void;
}

export default function CartItem({ item, onIncrease, onDecrease, onRemove, onSweetnessChange }: CartItemProps) {
  return (
    <div className="py-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="wrap-break-word font-medium leading-snug">{item.name}</p>
          <p className="text-xs text-muted-foreground">฿{item.price.toLocaleString("th-TH")} / ชิ้น</p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive" aria-label={`ลบ ${item.name}`} onClick={onRemove}>
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <div className="my-2 space-y-1.5">
        <p className="text-sm text-muted-foreground">ความหวาน</p>
        <div className="grid grid-cols-4 gap-1" role="group" aria-label={`ความหวาน ${item.name} (${item.sweetness})`}>
          {sweetnessLevels.map((level) => (
            <Button
              key={level}
              type="button"
              variant={item.sweetness === level ? "default" : "outline"}
              aria-pressed={item.sweetness === level}
              className="h-10 min-w-0 px-0 text-xs tabular-nums"
              onClick={() => onSweetnessChange(level)}
            >
              {level}
            </Button>
          ))}
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 rounded-lg border bg-background p-0.5">
          <Button type="button" variant="ghost" size="icon" className="size-8 rounded-md" aria-label={`ลดจำนวน ${item.name}`} onClick={onDecrease} disabled={item.quantity <= 1}><Minus aria-hidden="true" /></Button>
          <span className="min-w-6 text-center text-sm tabular-nums">{item.quantity}</span>
          <Button type="button" variant="ghost" size="icon" className="size-8 rounded-md" aria-label={`เพิ่มจำนวน ${item.name}`} onClick={onIncrease}><Plus aria-hidden="true" /></Button>
        </div>
        <span className="font-medium tabular-nums text-primary">฿{(item.price * item.quantity).toLocaleString("th-TH")}</span>
      </div>
    </div>
  );
}
