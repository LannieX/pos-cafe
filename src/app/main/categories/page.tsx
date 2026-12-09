"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Layers, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/services/api.service";
import { getProductTypeDropdown, saveProductCategory } from "@/services/productTypeService";
import { ProductCategory } from "@/types/productType";

type CategoryDraft = { id?: number; name: string; desc: string; isActive: boolean };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<CategoryDraft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void getProductTypeDropdown().then(
      ({ data }) => { if (active) setCategories(data); },
      () => {
        if (!active) return;
        setFailed(true);
        toast.error("โหลดหมวดหมู่ไม่สำเร็จ", { id: "categories-load" });
      },
    ).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  function reload() {
    toast.dismiss("categories-load");
    setFailed(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || saving) return;
    const name = draft.name.trim();
    if (!name) {
      toast.warning("กรุณากรอกชื่อหมวดหมู่");
      event.currentTarget.querySelector<HTMLInputElement>("#category-name")?.focus();
      return;
    }

    setSaving(true);
    try {
      const { data: saved } = await saveProductCategory({ name, desc: draft.desc.trim(), isActive: draft.isActive }, draft.id);
      setCategories((current) => draft.id === undefined
        ? [...current, saved].sort((first, second) => first.id - second.id)
        : current.map((category) => category.id === saved.id ? saved : category),
      );
      setDraft(null);
      toast.success(draft.id === undefined ? "เพิ่มหมวดหมู่แล้ว" : "บันทึกหมวดหมู่แล้ว");
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        toast.error("เฉพาะผู้ดูแลระบบเท่านั้นที่จัดการหมวดหมู่ได้");
      } else if (error instanceof ApiError && error.status === 409) {
        toast.error("มีหมวดหมู่ชื่อนี้อยู่แล้ว");
      } else {
        toast.error("บันทึกหมวดหมู่ไม่สำเร็จ กรุณาลองอีกครั้ง");
      }
    } finally {
      setSaving(false);
    }
  }

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleCategories = categories.filter((category) => category.name.toLocaleLowerCase().includes(normalizedQuery));

  return (
    <section className="min-w-0 space-y-5" aria-labelledby="categories-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 id="categories-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">จัดการหมวดหมู่</h1>
        <Button type="button" className="h-11" disabled={loading || failed} onClick={() => setDraft({ name: "", desc: "", isActive: true })}>
          <Plus aria-hidden="true" /> เพิ่มหมวดหมู่
        </Button>
      </div>

      <div className="relative w-full sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input type="search" aria-label="ค้นหาหมวดหมู่" placeholder="ค้นหาหมวดหมู่…" value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 bg-card pl-9" />
      </div>

      {failed ? (
        <div className="grid min-h-40 place-content-center rounded-2xl border border-dashed p-4">
          <Button variant="outline" onClick={reload}>ลองอีกครั้ง</Button>
        </div>
      ) : loading || visibleCategories.length ? (
        <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3 sm:gap-4" aria-busy={loading} aria-label={loading ? "กำลังโหลดหมวดหมู่" : undefined}>
          {loading ? Array.from({ length: 6 }, (_, index) => (
            <div key={index} aria-hidden="true" className="space-y-3 rounded-2xl border bg-card p-4">
              <div className="flex items-center justify-between gap-3"><Skeleton className="size-10" /><Skeleton className="h-6 w-16 rounded-full" /></div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )) : visibleCategories.map((category) => (
            <article key={category.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><Layers className="size-5" aria-hidden="true" /></span>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${category.isActive ? "bg-[#e3f2e9] text-[#195a3b]" : "bg-muted text-muted-foreground"}`}>{category.isActive ? "เปิดขาย" : "ปิดขาย"}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="wrap-anywhere text-lg font-semibold">{category.name}</h2>
                {category.desc && <p className="mt-1 wrap-anywhere text-sm text-muted-foreground">{category.desc}</p>}
              </div>
              <div className="flex justify-end border-t pt-3">
                <Button type="button" variant="outline" size="sm" aria-label={`แก้ไขหมวดหมู่ ${category.name}`} onClick={() => setDraft({ ...category, desc: category.desc ?? "" })}>
                  <Pencil aria-hidden="true" /> แก้ไข
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid min-h-40 place-content-center justify-items-center gap-3 rounded-2xl border border-dashed bg-card px-4 text-center text-muted-foreground">
          <Layers aria-hidden="true" />
          <p>{normalizedQuery ? "ไม่พบหมวดหมู่ที่ค้นหา" : "ยังไม่มีหมวดหมู่สินค้า"}</p>
        </div>
      )}

      <Dialog open={Boolean(draft)} onOpenChange={(open) => { if (!open && !saving) setDraft(null); }}>
        {draft && (
          <DialogContent showCloseButton={!saving} className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-h-[calc(100dvh-3rem)]">
            <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12 text-left sm:px-6 sm:pr-14">
              <DialogTitle>{draft.id === undefined ? "เพิ่มหมวดหมู่" : "แก้ไขหมวดหมู่"}</DialogTitle>
              <DialogDescription>กำหนดชื่อหมวดและการแสดงสินค้าในหน้าขาย</DialogDescription>
            </DialogHeader>
            <form noValidate onSubmit={saveCategory} className="flex min-h-0 flex-col">
              <div className="space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
                <div className="space-y-2">
                  <Label htmlFor="category-name">ชื่อหมวดหมู่</Label>
                  <Input id="category-name" autoFocus required maxLength={100} disabled={saving} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="เช่น กาแฟ" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category-description">คำอธิบาย (ไม่บังคับ)</Label>
                  <Input id="category-description" maxLength={255} disabled={saving} value={draft.desc} onChange={(event) => setDraft({ ...draft, desc: event.target.value })} />
                </div>
                <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
                  <div className="min-w-0 flex-1">
                    <Label htmlFor="category-active">เปิดขายหมวดนี้</Label>
                    <p id="category-active-description" className="mt-1 text-xs text-muted-foreground">เมื่อปิดขาย สินค้าในหมวดจะถูกซ่อนจากหน้าขาย</p>
                  </div>
                  <Switch id="category-active" aria-describedby="category-active-description" checked={draft.isActive} disabled={saving} onCheckedChange={(isActive) => setDraft({ ...draft, isActive })} />
                </div>
              </div>
              <DialogFooter className="shrink-0 border-t px-4 py-3 sm:px-6">
                <Button type="button" variant="outline" disabled={saving} onClick={() => setDraft(null)}>ยกเลิก</Button>
                <Button type="submit" disabled={saving}>{saving && <Spinner />} {saving ? "กำลังบันทึก…" : "บันทึก"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
