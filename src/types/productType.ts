export interface ProductDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type: DialogType | null;
  data?: ProductDataType;
}

export interface ProductDataType {
  id: number;
  name: string;
  image: string;
  type: number;
  price: number;
  index: number;
  soldOutDate: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  productType: ProductGroupType;
}

export interface FormType {
  image: string;
  name: string;
  type: number;
  price: number;
  isActive: boolean;
  soldOut?: boolean;
}

export interface ProductGroupType {
  id: number;
  name: string;
}

export interface ProductCategory extends ProductGroupType {
  desc: string | null;
  isActive: boolean;
}

export type DialogType = "create" | "edit" | "view";

export const sweetnessLevels = ["0%", "50%", "100%", "150%"] as const;
export type SweetnessLevel = (typeof sweetnessLevels)[number];

export interface CartItemType extends ProductDataType {
  lineId: number;
  quantity: number;
  sweetness: SweetnessLevel;
}
