"use client";
import { getProductSaleStatus, ProductSaleStatusBadge } from "@/components/product-sale-status";
import { ProductDialog } from "@/components/dialog/dialog-product";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GetOneProduct,
  getProductDataTable,
} from "@/services/productService";
import { getProductTypeDropdown } from "@/services/productTypeService";
import {
  DialogType,
  ProductDataType,
  ProductCategory,
} from "@/types/productType";
import { EditIcon, EyeIcon, Package, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";


const Productpage = () => {
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [typeDialog, setTypeDialog] = useState<DialogType | null>(null);
  const [dataTable, setDataTable] = useState<ProductDataType[]>([]);
  const [dataGetOne, setDataGetOne] = useState<ProductDataType | null>(null);
  const [loadingGetOne, setLoadingGetOne] = useState<boolean>(false);
  const [loadingMain, setLoadingMain] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [ProductTypeOption, setProductTypeOption] = useState<
    ProductCategory[]
  >([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  const handleOpenDialog = (type: DialogType, id?: number) => {
    if (id && type !== "create") {
      fetchGetOne(id);
    }
    setOpenDialog(true);
    setTypeDialog(type);
  };

  const handlePageChange = (p: number) => {
    if (p < 1 || p > totalPages) return;
    setLoadingMain(true);
    setLoadError(false);
    toast.dismiss("products-load");
    setPage(p);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setTypeDialog(null);
    setDataGetOne(null);
  };

  const refreshProducts = () => {
    setLoadingMain(true);
    setLoadError(false);
    toast.dismiss("products-load");
    setRefreshCount((count) => count + 1);
  };

  const handleSearch = () => {
    setAppliedQuery(searchQuery.trim());
    setPage(1);
    refreshProducts();
  };

  const fetchGetOne = async (id: number) => {
    try {
      setLoadingGetOne(true);
      const res = await GetOneProduct(id);
      setDataGetOne(res?.data);
    } catch {
      handleClose();
      toast.error("โหลดข้อมูลสินค้าไม่สำเร็จ");
    } finally {
      setLoadingGetOne(false);
    }
  };

  useEffect(() => {
    let current = true;
    void getProductDataTable(page, 10, appliedQuery).then(
      (res) => {
        if (!current) return;
        setDataTable(res?.data?.items ?? []);
        setTotalPages(res?.data?.pagination?.totalPages ?? 1);
        setLoadingMain(false);
      },
      () => {
        if (!current) return;
        setLoadError(true);
        toast.error("โหลดสินค้าไม่สำเร็จ", { id: "products-load" });
        setLoadingMain(false);
      },
    );
    return () => { current = false; };
  }, [page, appliedQuery, refreshCount]);

  useEffect(() => {
    void getProductTypeDropdown().then(
      (res) => setProductTypeOption(res?.data ?? []),
      () => toast.error("โหลดหมวดหมู่สินค้าไม่สำเร็จ", { id: "product-types-load" }),
    );
  }, []);
  return (
    <>
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">จัดการสินค้า</h1>
        <Button className="h-11" onClick={() => handleOpenDialog("create")}><Plus aria-hidden="true" /> เพิ่มสินค้า</Button>
      </div>
      <form className="flex min-w-0 gap-2 sm:max-w-md" onSubmit={(event) => { event.preventDefault(); handleSearch(); }}>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" aria-label="ค้นหาสินค้า" placeholder="ค้นหาสินค้า…" className="h-11 bg-card pl-9" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
        </div>
        <Button variant="outline" type="submit" className="h-11">ค้นหา</Button>
      </form>
      <div className="w-full min-w-0 overflow-hidden rounded-2xl border bg-card shadow-sm">
        <Table noWrapper className="max-xl:block xl:table-fixed">
          <TableHeader className="hidden xl:table-header-group">
            <TableRow className="bg-muted hover:bg-muted">
              <TableHead className="w-28 px-4">จัดการ</TableHead>
              <TableHead className="w-20">ภาพสินค้า</TableHead>
              <TableHead>ชื่อสินค้า</TableHead>
              <TableHead>หมวดหมู่</TableHead>
              <TableHead className="w-24">ราคา</TableHead>
              <TableHead className="w-28">สถานะ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="max-xl:block" aria-busy={loadingMain} aria-label={loadingMain ? "กำลังโหลดสินค้า" : undefined}>
            {loadingMain ? (
              Array.from({ length: Math.min(dataTable.length || 5, 10) }, (_, index) => (
                <TableRow key={index} aria-hidden="true" className="max-xl:grid max-xl:grid-cols-[auto_minmax(0,1fr)_auto] max-xl:items-center max-xl:gap-x-2 max-xl:p-3">
                  <TableCell className="px-4 max-xl:col-start-3 max-xl:row-span-2 max-xl:row-start-1 max-xl:px-0"><Skeleton className="h-9 w-16" /></TableCell>
                  <TableCell className="max-xl:col-start-1 max-xl:row-span-2 max-xl:row-start-1 max-xl:p-0"><Skeleton className="size-12 rounded-lg sm:size-16" /></TableCell>
                  <TableCell className="max-xl:col-start-2 max-xl:row-start-1 max-xl:self-end max-xl:p-0"><Skeleton className="h-4 w-3/4" /></TableCell>
                  <TableCell className="max-xl:col-start-2 max-xl:row-start-2 max-xl:self-start max-xl:p-0"><Skeleton className="mt-1 h-3 w-1/2" /></TableCell>
                  <TableCell className="max-xl:col-start-2 max-xl:row-start-3 max-xl:p-0"><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell className="max-xl:col-start-3 max-xl:row-start-3 max-xl:p-0"><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                </TableRow>
              ))
            ) : loadError ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center max-xl:grid max-xl:place-items-center">
                  <div className="grid justify-items-center gap-2">
                    <Button variant="outline" onClick={refreshProducts}>ลองอีกครั้ง</Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : dataTable.length > 0 ? (
              dataTable.map((x) => (
                <TableRow key={x.id} className="max-xl:grid max-xl:grid-cols-[auto_minmax(0,1fr)_auto] max-xl:items-center max-xl:gap-x-2 max-xl:p-3">
                  <TableCell className="px-4 max-xl:col-start-3 max-xl:row-span-2 max-xl:row-start-1 max-xl:px-0">
                    <div className="flex items-center gap-1 max-sm:flex-col">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        aria-label={`ดู ${x.name}`}
                        onClick={() => handleOpenDialog("view", x.id)}
                      >
                        <EyeIcon size={18} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        aria-label={`แก้ไข ${x.name}`}
                        onClick={() => handleOpenDialog("edit", x.id)}
                      >
                        <EditIcon size={18} />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="max-xl:col-start-1 max-xl:row-span-2 max-xl:row-start-1 max-xl:p-0">
                    <div className="relative grid size-12 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground sm:size-16">
                      {x.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={x.image} className={`size-full object-cover ${x.soldOutDate ? "grayscale opacity-65" : ""}`} alt="" loading="lazy" />
                      ) : <Package className="size-5" aria-hidden="true" />}
                      {x.soldOutDate && (
                        <span className="absolute inset-0 grid place-items-center bg-black/20">
                          <span className="rounded bg-neutral-900/90 px-1.5 py-0.5 text-xs font-semibold text-white">หมด</span>
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium whitespace-normal wrap-anywhere max-xl:col-start-2 max-xl:row-start-1 max-xl:self-end max-xl:p-0">{x.name}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-normal wrap-anywhere max-xl:col-start-2 max-xl:row-start-2 max-xl:self-start max-xl:p-0">{x.productType?.name || "—"}</TableCell>
                  <TableCell className="font-medium tabular-nums text-primary max-xl:col-start-2 max-xl:row-start-3 max-xl:p-0">฿{(x.price ?? 0).toLocaleString("th-TH")}</TableCell>
                  <TableCell className="max-xl:col-start-3 max-xl:row-start-3 max-xl:p-0">
                    <ProductSaleStatusBadge status={getProductSaleStatus(x.isActive, Boolean(x.soldOutDate))} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center max-xl:grid max-xl:place-items-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    ไม่พบข้อมูลสินค้า
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div>
        <Pagination>
          <PaginationContent className="flex-wrap justify-center">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageChange(page - 1);
                }}
                className={
                  page <= 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNumber) => {
                const isEdgePage =
                  pageNumber === 1 || pageNumber === totalPages;
                const isNearCurrent = Math.abs(pageNumber - page) <= 1;
                const showPage = totalPages <= 7 || isEdgePage || isNearCurrent;
                const showEllipsisStart =
                  pageNumber === 2 && page > 4 && totalPages > 7;
                const showEllipsisEnd =
                  pageNumber === totalPages - 1 &&
                  page < totalPages - 3 &&
                  totalPages > 7;

                if (showEllipsisStart || showEllipsisEnd) {
                  return (
                    <PaginationItem key={`ellipsis-${pageNumber}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }

                if (showPage) {
                  return (
                    <PaginationItem key={pageNumber}>
                      <PaginationLink
                        href="#"
                        isActive={page === pageNumber}
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(pageNumber);
                        }}
                        className="cursor-pointer"
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }

                return null;
              },
            )}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageChange(page + 1);
                }}
                className={
                  page >= totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
      {openDialog && <ProductDialog
        key={dataGetOne?.id ?? typeDialog}
        isOpen={openDialog}
        onClose={handleClose}
        loading={loadingGetOne}
        dialogType={typeDialog}
        ProductTypeOption={ProductTypeOption}
        data={dataGetOne || undefined}
        fetchData={refreshProducts}
      />}
    </div>
    </>
  );
};

export default Productpage;
