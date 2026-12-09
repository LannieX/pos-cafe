"use client";

import { DialogPayment, PaymentDraft } from "@/components/dialog/dialog-payment";
import { PaymentStatus } from "@/components/payment-status";
import ProductCard, { ProductCardSkeleton } from "@/components/productCard";
import CartItem from "@/components/productItem";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { checkoutErrorMessage, ConfirmOrderPayment, CreateOrder, GetCheckoutStatus, GetOrderQuote, ReserveOrderQueue } from "@/services/orderService";
import { getAllProduct } from "@/services/productService";
import { getProductTypeDropdown } from "@/services/productTypeService";
import { ApiError } from "@/services/api.service";
import { OrderType } from "@/types/orderType";
import { CartItemType, ProductDataType, ProductGroupType, SweetnessLevel } from "@/types/productType";
import { ArrowRight, Grid2X2, List, ReceiptText, Search, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type PendingCheckout = { contents: string; id: string; submitted: boolean };
const pendingCheckoutStorageKey = "pos-pending-checkout";

function checkoutLines(cart: CartItemType[]) {
  return cart.map((item) => ({ productId: item.id, quantity: item.quantity, sweetness: item.sweetness }));
}

function storePendingCheckout(checkout: PendingCheckout | null) {
  try {
    if (checkout) sessionStorage.setItem(pendingCheckoutStorageKey, JSON.stringify(checkout));
    else sessionStorage.removeItem(pendingCheckoutStorageKey);
  } catch {
    // The checkout key remains available in the current tab.
  }
}

export default function OrderPage() {
  const { state: sidebarState } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState<"checking" | "ready" | "blocked">("checking");
  const [checkoutAttempt, setCheckoutAttempt] = useState(0);
  const creatingRef = useRef(false);
  const pendingRequest = useRef<PendingCheckout | null>(null);
  const [products, setProducts] = useState<ProductDataType[]>([]);
  const [categories, setCategories] = useState<ProductGroupType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [catalogView, setCatalogView] = useState<"grid" | "list">("grid");
  const searchField = useRef<HTMLInputElement>(null);
  const nextLineId = useRef(0);
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [paymentDraft, setPaymentDraft] = useState<PaymentDraft | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<OrderType | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderType | null>(null);

  useEffect(() => {
    let current = true;
    void Promise.all([getAllProduct(), getProductTypeDropdown()]).then(
      ([menu, types]) => {
        if (!current) return;
        setProducts(menu?.data ?? []);
        const activeCategories = types.data.filter((category) => category.isActive !== false);
        setCategories(activeCategories);
        setSelectedCategory((id) => activeCategories.some((category) => category.id === id) ? id : null);
        setLoading(false);
      },
      () => {
        if (!current) return;
        setLoadError(true);
        toast.error("โหลดเมนูไม่สำเร็จ", { id: "menu-load" });
        setLoading(false);
      },
    );
    return () => { current = false; };
  }, [loadAttempt]);

  useEffect(() => {
    let current = true;
    void GetCheckoutStatus().then(
      () => { if (current) setCheckoutStatus("ready"); },
      (error: unknown) => {
        if (!current) return;
        toast.error(checkoutErrorMessage(error), { id: "checkout-status" });
        setCheckoutStatus("blocked");
      },
    );
    return () => { current = false; };
  }, [checkoutAttempt]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.key !== "/" ||
        event.ctrlKey || event.metaKey || event.altKey ||
        document.querySelector('[role="dialog"][data-state="open"]') ||
        (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable]"))
      ) return;
      event.preventDefault();
      searchField.current?.focus();
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function retryCheckout() {
    setCheckoutStatus("checking");
    toast.dismiss("checkout-status");
    setCheckoutAttempt((attempt) => attempt + 1);
  }

  function retryMenu() {
    setLoading(true);
    setLoadError(false);
    toast.dismiss("menu-load");
    setLoadAttempt((attempt) => attempt + 1);
  }

  const visibleProducts = products.filter((product) =>
    (selectedCategory === null || product.productType?.id === selectedCategory) &&
    product.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const quantities = new Map<number, number>();
  for (const item of cart) quantities.set(item.id, (quantities.get(item.id) ?? 0) + item.quantity);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function matchesLine(line: CartItemType, item: CartItemType) {
    return line.id === item.id && line.sweetness === item.sweetness;
  }

  function changeQuantity(line: CartItemType, delta: number) {
    setCart((items) => items.map((item) =>
      matchesLine(line, item) ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
    ));
  }

  function changeSweetness(line: CartItemType, sweetness: SweetnessLevel) {
    if (line.sweetness === sweetness) return;
    setCart((items) => {
      const current = items.find((item) => matchesLine(line, item));
      if (!current) return items;
      const updated = { ...current, sweetness };
      if (!items.some((item) => matchesLine(updated, item))) {
        return items.map((item) => matchesLine(line, item) ? updated : item);
      }
      return items.filter((item) => !matchesLine(line, item)).map((item) =>
        matchesLine(updated, item) ? { ...item, quantity: item.quantity + current.quantity } : item,
      );
    });
  }

  function addToCart(product: ProductDataType) {
    const line: CartItemType = { ...product, lineId: nextLineId.current++, quantity: 1, sweetness: "100%" };
    setCart((items) => items.some((item) => matchesLine(line, item))
      ? items.map((item) => matchesLine(line, item) ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, line],
    );
  }

  function requestIdFor(cart: CartItemType[]) {
    const contents = JSON.stringify(checkoutLines(cart));
    let known = pendingRequest.current;
    if (!known) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(pendingCheckoutStorageKey) ?? "null");
        if (typeof saved?.id === "string" && typeof saved.contents === "string") {
          known = { id: saved.id, contents: saved.contents, submitted: saved.submitted !== false };
        }
      } catch {
        // A storage failure does not prevent opening checkout.
      }
    }
    const reuse = known && (!known.submitted || known.contents === contents) ? known : null;
    pendingRequest.current = { id: reuse?.id ?? crypto.randomUUID(), contents, submitted: reuse?.submitted ?? false };
    storePendingCheckout(pendingRequest.current);
    return pendingRequest.current.id;
  }

  async function openCheckout() {
    if (checkoutStatus !== "ready" || creatingRef.current || !cart.length) return;
    creatingRef.current = true;
    setCreatingOrder(true);

    try {
      if (cart.length > 100) {
        toast.warning("บิลหนึ่งใบใส่ได้สูงสุด 100 รายการ");
        return;
      }
      const { data: quote } = await GetOrderQuote([...new Set(cart.map((item) => item.id))]);
      const prices = new Map(quote.products.map((product) => [product.id, product]));
      const pricedCart = cart.map((item) => {
        const product = prices.get(item.id);
        if (!product) throw new Error("Missing checkout quote");
        return { ...item, name: product.name, price: product.price };
      });
      const requestId = requestIdFor(pricedCart);
      const { data: { queueNumber } } = await ReserveOrderQueue(requestId);
      setCart(pricedCart);
      setProducts((items) => items.map((item) => ({ ...item, ...prices.get(item.id) })));
      setCartOpen(false);
      setPaymentDraft({ items: pricedCart, promptPayTarget: quote.promptPayTarget, requestId, queueNumber });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        retryMenu();
        toast.error("สินค้าในบิลไม่พร้อมขายแล้ว กรุณาตรวจสอบรายการ");
      } else {
        toast.error(checkoutErrorMessage(error));
      }
    } finally {
      creatingRef.current = false;
      setCreatingOrder(false);
    }
  }

  function closePayment() {
    setPaymentDraft(null);
    setPaymentOrder(null);
  }

  async function saveDraft(markPaid: boolean) {
    if (!paymentDraft || creatingRef.current) return;
    creatingRef.current = true;
    setCreatingOrder(true);

    try {
      const items = checkoutLines(paymentDraft.items);
      pendingRequest.current = { id: paymentDraft.requestId, contents: JSON.stringify(items), submitted: true };
      storePendingCheckout(pendingRequest.current);
      const { data: order } = await CreateOrder({
        requestId: paymentDraft.requestId,
        items,
        expectedTotal: paymentDraft.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        expectedPromptPayTarget: paymentDraft.promptPayTarget,
        markPaid,
        requireReservation: true,
      });
      pendingRequest.current = null;
      storePendingCheckout(null);
      setCart([]);
      setLastOrder(order);
      setCartOpen(false);
      setPaymentDraft(null);
      setPaymentOrder(order.isPay ? order : null);
      toast.success(`${order.isPay ? "รับเงินแล้ว" : "บันทึกบิลแล้ว"} · คิว ${order.queueNumber}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 412) {
        closePayment();
        toast.error("ยอดหรือเบอร์พร้อมเพย์มีการเปลี่ยนแปลง กรุณาตรวจสอบยอดโอนและเปิดหน้าชำระเงินอีกครั้ง");
      } else if (error instanceof ApiError && error.status === 409) {
        closePayment();
        retryMenu();
        toast.error("บันทึกบิลไม่ได้ กรุณาตรวจสอบสินค้าและรายการในบิล");
      } else {
        toast.error("บันทึกบิลไม่สำเร็จ กรุณาลองอีกครั้ง");
      }
    } finally {
      creatingRef.current = false;
      setCreatingOrder(false);
    }
  }

  async function confirmPayment(id: number) {
    if (loadingPayment) return;
    setLoadingPayment(true);
    try {
      const { data: order } = await ConfirmOrderPayment(id);
      setLastOrder(order);
      setPaymentOrder(order);
      toast.success(`รับเงินแล้ว · คิว ${order.queueNumber}`);
    } catch {
      toast.error("บันทึกการรับเงินไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setLoadingPayment(false);
    }
  }

  const cartContents = (
    <>
      <fieldset disabled={creatingOrder} className="min-h-0 min-w-0 flex-1 divide-y divide-dashed overflow-y-auto overscroll-contain px-4 py-2">
        {cart.length ? cart.map((item) => (
          <CartItem
            key={item.lineId}
            item={item}
            onIncrease={() => changeQuantity(item, 1)}
            onDecrease={() => changeQuantity(item, -1)}
            onSweetnessChange={(sweetness) => changeSweetness(item, sweetness)}
            onRemove={() => setCart((items) => items.filter((entry) => !matchesLine(item, entry)))}
          />
        )) : (
          <div className="grid h-full min-h-28 place-content-center justify-items-center gap-2 text-center text-sm text-muted-foreground">
            <span className="grid size-14 place-items-center rounded-full border border-dashed border-primary/35 bg-accent"><ReceiptText className="size-6 text-primary" aria-hidden="true" /></span>
            <strong className="font-medium text-foreground">ยังไม่มีรายการ</strong>
            <span>เลือกเมนูเพื่อเพิ่มลงในบิล</span>
          </div>
        )}
      </fieldset>
      <div className="shrink-0 space-y-3 border-t border-dashed bg-secondary/55 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div aria-live="polite" className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium">ยอดชำระ</span>
          <strong className="text-3xl font-semibold tabular-nums text-primary">฿{total.toLocaleString("th-TH")}</strong>
        </div>
        {checkoutStatus === "blocked" && (
          <Button size="sm" variant="outline" className="w-full" onClick={retryCheckout}>ตรวจระบบชำระเงินอีกครั้ง</Button>
        )}
        <Button
          className="h-12 w-full justify-between rounded-lg px-4 text-base shadow-sm"
          disabled={!itemCount || creatingOrder || checkoutStatus !== "ready"}
          onClick={() => void openCheckout()}
        >
          {creatingOrder ? "กำลังตรวจสอบรายการ…" : "ไปหน้าชำระเงิน"} <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </>
  );

  return (
    <>
      <div className="grid min-w-0 gap-5 pb-24 xl:grid-cols-[minmax(0,1fr)_19rem] xl:pb-0 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 space-y-4" aria-labelledby="menu-heading">
          <div className="counter-banner flex min-h-32 flex-col justify-center rounded-2xl p-5 text-primary-foreground sm:min-h-40 sm:p-7">
            <h1 id="menu-heading" className="text-3xl font-medium tracking-tight sm:text-5xl">เมนูหน้าร้าน</h1>
          </div>

          {lastOrder && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3" aria-live="polite">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">คิว {lastOrder.queueNumber}</p>
                <PaymentStatus paid={lastOrder.isPay} />
              </div>
              <Button type="button" size="sm" variant="outline" disabled={creatingOrder} onClick={() => setPaymentOrder(lastOrder)}>ดูบิล</Button>
            </div>
          )}

          <div className="rounded-xl border bg-card px-3 py-3 sm:px-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input ref={searchField} type="search" aria-label="ค้นหาเมนู" placeholder="ค้นหาเมนู…" value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 border-transparent bg-background pl-9 sm:pr-12" />
              <kbd aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 hidden size-6 -translate-y-1/2 place-items-center rounded border bg-card text-muted-foreground sm:grid">/</kbd>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="หมวดหมู่เมนู">
              {[{ id: null, name: "ทั้งหมด" }, ...categories].map(({ id, name }) => (
                <Button
                  type="button"
                  key={id ?? "all"}
                  size="sm"
                  variant={id === selectedCategory ? "default" : "ghost"}
                  aria-pressed={id === selectedCategory}
                  className="h-auto min-h-9 min-w-0 max-w-full rounded-md px-3 py-1.5 text-left whitespace-normal wrap-anywhere"
                  onClick={() => setSelectedCategory(id)}
                >
                  {name}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex min-h-9 items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="truncate text-lg font-medium">{categories.find((category) => category.id === selectedCategory)?.name ?? "เมนูทั้งหมด"}</h2>
              {!loading && !loadError && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{visibleProducts.length} เมนู</span>}
            </div>
            <div className="flex shrink-0 gap-0.5 rounded-lg border bg-card p-0.5" role="group" aria-label="รูปแบบการแสดงเมนู">
              <Button type="button" variant={catalogView === "grid" ? "secondary" : "ghost"} size="icon" className="size-8 rounded-md" aria-label="แสดงแบบการ์ด" aria-pressed={catalogView === "grid"} onClick={() => setCatalogView("grid")}><Grid2X2 aria-hidden="true" /></Button>
              <Button type="button" variant={catalogView === "list" ? "secondary" : "ghost"} size="icon" className="size-8 rounded-md" aria-label="แสดงแบบรายการ" aria-pressed={catalogView === "list"} onClick={() => setCatalogView("list")}><List aria-hidden="true" /></Button>
            </div>
          </div>

          {loadError ? (
            <div className="grid min-h-44 place-content-center justify-items-center gap-3 rounded-2xl border border-dashed p-4 text-center">
              <Button variant="outline" onClick={retryMenu}>ลองอีกครั้ง</Button>
            </div>
          ) : loading || visibleProducts.length ? (
            <div
              aria-busy={loading}
              aria-label={loading ? "กำลังโหลดเมนู" : undefined}
              className={catalogView === "grid"
                ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] sm:gap-4"
                : "grid gap-2 2xl:grid-cols-2"}
            >
              {visibleProducts.length
                ? visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} disabled={creatingOrder || loading} onClick={addToCart} compact={catalogView === "list"} quantity={quantities.get(product.id) ?? 0} />
                ))
                : Array.from({ length: catalogView === "grid" ? 8 : 6 }, (_, index) => (
                  <ProductCardSkeleton key={index} compact={catalogView === "list"} />
                ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">ไม่พบเมนู</p>
          )}
        </section>

        <aside aria-label="รายการที่เลือก" className="sticky top-20 hidden min-w-0 self-start overflow-hidden rounded-2xl border bg-card shadow-[0_12px_30px_-22px_var(--primary)] xl:flex xl:h-[calc(100dvh-6.5rem)] xl:flex-col">
          <div className="flex shrink-0 items-center gap-3 border-b px-4 py-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><ReceiptText className="size-5" aria-hidden="true" /></span>
            <h2 className="text-xl font-medium">บิลปัจจุบัน</h2>
            <span className="ml-auto rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">{itemCount} ชิ้น</span>
          </div>
          {cartContents}
        </aside>

        <Sheet open={cartOpen} onOpenChange={(open) => { if (!creatingOrder) setCartOpen(open); }}>
          <div className={cn(
            "fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur xl:hidden",
            sidebarState === "expanded" ? "lg:left-(--sidebar-width)" : "lg:left-(--sidebar-width-icon)",
          )}>
            <SheetTrigger asChild>
              <Button className="mx-auto flex h-[3.25rem] w-full max-w-lg justify-between rounded-lg px-4">
                <span className="flex items-center gap-2"><ShoppingBag aria-hidden="true" /> ดูตะกร้า · {itemCount} ชิ้น</span>
                <span className="rounded-md bg-black/15 px-2 py-1 font-medium tabular-nums">฿{total.toLocaleString("th-TH")}</span>
              </Button>
            </SheetTrigger>
          </div>
          <SheetContent side="bottom" aria-describedby={undefined} className="h-dvh gap-0 bg-card">
            <SheetHeader className="shrink-0 border-b"><SheetTitle>บิลปัจจุบัน ({itemCount} ชิ้น)</SheetTitle></SheetHeader>
            {cartContents}
          </SheetContent>
        </Sheet>
      </div>

      <DialogPayment
        order={paymentOrder}
        draft={paymentDraft}
        loadingPayment={loadingPayment || Boolean(paymentDraft && creatingOrder)}
        handleClose={closePayment}
        handleConfirm={confirmPayment}
        handleSaveDraft={(paid) => void saveDraft(paid)}
      />
    </>
  );
}
