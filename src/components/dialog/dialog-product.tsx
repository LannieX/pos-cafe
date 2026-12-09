import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  DialogType,
  FormType,
  ProductDataType,
  ProductCategory,
} from "@/types/productType";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/services/api.service";
import { CreateProduct, UpdateProduct } from "@/services/productService";
import { Spinner } from "../ui/spinner";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  getProductSaleStatus, ProductSaleStatus, ProductSaleStatusBadge, productSaleStatuses,
} from "@/components/product-sale-status";

const saleOptions = ["available", "soldOut", "hidden"] as const;

interface ProductDialog {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  dialogType: DialogType | null;
  ProductTypeOption: ProductCategory[];
  data?: ProductDataType;
  fetchData: () => void;
}

export function ProductDialog({
  isOpen,
  onClose,
  loading,
  dialogType,
  ProductTypeOption,
  data,
  fetchData,
}: ProductDialog) {
  const [formData, setFormData] = useState<Omit<FormType, "price" | "soldOut"> & { price: string; soldOut: boolean }>(() => ({
    image: data?.image ?? "",
    name: data?.name ?? "",
    type: data?.type ?? 0,
    price: data ? String(data.price) : "",
    isActive: data?.isActive ?? true,
    soldOut: Boolean(data?.soldOutDate),
  }));
  const [loadingCE, setLoadingCE] = useState<boolean>(false);
  const saleStatus = getProductSaleStatus(formData.isActive, formData.soldOut);

  function selectSaleStatus(status: ProductSaleStatus) {
    setFormData((previous) => ({
      ...previous,
      isActive: status !== "hidden",
      soldOut: status === "soldOut",
    }));
  }

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    if (formData.image.startsWith("blob:")) URL.revokeObjectURL(formData.image);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (formData.image.startsWith("blob:")) URL.revokeObjectURL(formData.image);
    setSelectedFile(file);
    const previewUrl = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      image: previewUrl,
    }));
  };

  const uploadImageToCloudinary = async (file: File) => {
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("upload_preset", "pos_product_preset");

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: uploadData },
    );


    const data = await response.json();
    if (!response.ok) throw new Error("Upload failed");
    return data.secure_url;
  };

  const handleCreate = async () => {
    setLoadingCE(true);

    try {
      let finalImageUrl = formData?.image || "";

      if (selectedFile) {
        try {
          finalImageUrl = await uploadImageToCloudinary(selectedFile);
        } catch {
          toast.error("อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่");
          setLoadingCE(false);
          return;
        }
      }
      const body = {
        image: finalImageUrl,
        name: formData?.name || "",
        type: formData.type,
        price: Number(formData.price),
        isActive: formData.isActive,
        ...(formData.soldOut !== Boolean(data?.soldOutDate) && { soldOut: formData.soldOut }),
      };

      if (!body.name || !body.type || !Number.isInteger(body.price) || body.price <= 0) {
        toast.error("กรุณากรอกข้อมูลให้ครบและระบุราคาเป็นจำนวนเต็มบาท");
        setLoadingCE(false);
        return;
      }

      let res;

      if (dialogType === "create") {
        res = await CreateProduct(body);
      } else {
        if (!data?.id) {
          toast.error("ไม่พบรหัสสินค้า (ID)");
          setLoadingCE(false);
          return;
        }
        res = await UpdateProduct(data.id, body);
      }

      if (res?.success) {
        fetchData();
        handleClose();
        toast.success(
          dialogType === "create"
            ? "เพิ่มข้อมูลสินค้าสำเร็จ!"
            : "แก้ไขข้อมูลสินค้าสำเร็จ!",
        );
      } else {
        toast.error(res?.message || "ทำรายการไม่สำเร็จ");
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof ApiError && error.status === 403
        ? "เฉพาะผู้ดูแลระบบเท่านั้นที่จัดการสินค้าได้"
        : "บันทึกสินค้าไม่สำเร็จ");
    } finally {
      setLoadingCE(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !loadingCE) handleClose(); }}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-h-[calc(100dvh-3rem)] sm:max-w-[min(36rem,calc(100%-3rem))]">
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12 text-left sm:px-6 sm:pr-14">
          <DialogTitle>
            {dialogType === "create"
              ? "เพิ่มข้อมูลสินค้า"
              : dialogType === "edit"
                ? "แก้ไขข้อมูลสินค้า"
                : "รายละเอียดข้อมูลสินค้า"}
          </DialogTitle>
          <DialogDescription>
            {dialogType === "view"
              ? "รายละเอียดสินค้าทั้งหมด"
              : "กรอกข้อมูลสินค้าให้ครบถ้วนแล้วกดบันทึก"}
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="grid min-h-0 gap-5 overflow-y-auto px-4 py-4 sm:px-6" aria-busy="true" aria-label="กำลังโหลดข้อมูลสินค้า">
            <Skeleton className="mx-auto size-40 shrink-0 rounded-lg" />
            <div className="grid gap-4" aria-hidden="true">
              {[0, 1, 2].map((field) => (
                <div key={field} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ))}
              <Skeleton className="h-44 w-full rounded-2xl" />
            </div>
          </div>
        ) : (

            <div className="grid min-h-0 min-w-0 grid-cols-1 gap-5 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
              <div className="flex flex-col items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
                {formData?.image ? (
                  <div className="relative w-40 h-40 border rounded-lg overflow-hidden group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData?.image}
                      alt="Product"
                      className="w-full h-full object-cover"
                    />
                    {dialogType !== "view" && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, image: "" }));
                          if (formData.image.startsWith("blob:")) URL.revokeObjectURL(formData.image);
                          setSelectedFile(null);
                          if (fileInputRef.current)
                            fileInputRef.current.value = "";
                        }}
                        className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-destructive text-white"
                        aria-label="ลบรูปภาพ"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ) : dialogType !== "view" ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex size-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:size-40"
                  >
                    <ImagePlus size={32} />
                    <span className="text-xs">เลือกรูปภาพ</span>
                  </button>
                ) : (
                  <div className="w-40 h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-gray-300 bg-gray-50">
                    <span className="text-xs">ไม่มีรูปภาพ</span>
                  </div>
                )}
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-4">
                <div className="grid min-w-0 grid-cols-1 gap-2">
                  <Label htmlFor="name">
                    <p>
                      ชื่อสินค้า<span className="text-red-500">*</span>
                    </p>
                  </Label>
                  <Input
                    id="name"
                    value={formData?.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    disabled={dialogType === "view"}
                    placeholder="เช่น ลาเต้เย็น"
                  />
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-2">
                  <Label htmlFor="category">
                    <p>
                      หมวดหมู่สินค้า<span className="text-red-500">*</span>
                    </p>
                  </Label>
                  <Select
                    disabled={dialogType === "view"}
                    value={formData?.type ? String(formData.type) : undefined}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        type: Number(value),
                      }))
                    }
                  >
                    <SelectTrigger id="category" className="w-full min-w-0 max-w-full [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:truncate">
                      <SelectValue placeholder="เลือกหมวดหมู่" />
                    </SelectTrigger>
                    <SelectContent position="popper" align="start" collisionPadding={16} className="w-(--radix-select-trigger-width) min-w-0 max-w-[calc(100vw-2rem)]">
                      {ProductTypeOption.filter((category) => category.isActive !== false || category.id === formData.type).map((x) => (
                        <SelectItem key={x.id} value={String(x.id)} className="min-w-0 wrap-anywhere whitespace-normal">
                          {x.name}{x.isActive === false ? " (ปิดขาย)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-2">
                  <Label htmlFor="price">
                    <p>
                      ราคา (บาท)<span className="text-red-500">*</span>
                    </p>
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    disabled={dialogType === "view"}
                    placeholder="0"
                  />
                </div>
                <fieldset disabled={loadingCE} className="min-w-0 rounded-2xl border bg-background/70 px-3 pb-3 pt-2 sm:px-4">
                  <legend className="px-1 text-sm font-semibold">สถานะการขาย</legend>
                  {dialogType === "view" ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-1">
                      <ProductSaleStatusBadge status={saleStatus} />
                      <p className="text-sm text-muted-foreground">{productSaleStatuses[saleStatus].description}</p>
                    </div>
                  ) : (
                    <div className="grid min-w-0 grid-cols-1 gap-2">
                      {saleOptions.map((status) => {
                        const { label, description, icon: Icon, badge, selected } = productSaleStatuses[status];
                        const checked = saleStatus === status;
                        return (
                          <label key={status} className="relative cursor-pointer">
                            <input
                              type="radio"
                              name="product-sale-status"
                              value={status}
                              checked={checked}
                              onChange={() => selectSaleStatus(status)}
                              aria-label={label}
                              aria-describedby={`sale-status-${status}`}
                              className="peer sr-only"
                            />
                            <span className={cn(
                              "flex min-h-16 items-center gap-3 rounded-xl border p-2.5 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:opacity-60",
                              checked ? selected : "bg-card hover:border-primary/35",
                            )}>
                              <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg border", badge)}>
                                <Icon className="size-4" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold">{label}</span>
                                <span id={`sale-status-${status}`} className="block text-xs leading-5 text-muted-foreground">{description}</span>
                              </span>
                              <span className={cn("grid size-4 shrink-0 place-items-center rounded-full border", checked ? "border-primary text-primary" : "border-input")} aria-hidden="true">
                                {checked && <span className="size-2 rounded-full bg-current" />}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </fieldset>
              </div>
            </div>
        )}

        {dialogType !== "view" && (
          <DialogFooter className="shrink-0 border-t bg-card px-4 py-3 sm:px-6">
            <Button variant="outline" onClick={handleClose} disabled={loadingCE}>
              ยกเลิก
            </Button>

            <Button
              type="submit"
              className="min-w-[85px]"
              onClick={handleCreate}
              disabled={loading || loadingCE}
            >
              {loadingCE ? (
                <Spinner />
              ) : (
                <>{dialogType === "create" ? "เพิ่มสินค้า" : "บันทึกแก้ไข"}</>
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
