"use client";

import { ChartNoAxesColumnIncreasing, Layers, LogOut, Package, QrCode, ReceiptText, Store } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { CreatorCredit } from "@/components/creator-credit";
import { usePathname } from "next/navigation";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar,
} from "@/components/ui/sidebar";

const navigation = [
  {
    title: "หน้าร้าน",
    items: [{ href: "/main/order", label: "หน้าขาย", icon: Store }],
  },
  {
    title: "ยอดขาย",
    items: [
      { href: "/main/orders", label: "ออเดอร์", icon: ReceiptText },
      { href: "/main/revenue", label: "สรุปรายได้", icon: ChartNoAxesColumnIncreasing },
    ],
  },
  {
    title: "จัดการร้าน",
    items: [
      { href: "/main/product", label: "จัดการสินค้า", icon: Package },
      { href: "/main/categories", label: "จัดการหมวดหมู่", icon: Layers },
      { href: "/main/payment-settings", label: "ตั้งค่าการรับเงิน", icon: QrCode },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  function signOut() {
    document.cookie = "auth_token=; Path=/; Max-Age=0; SameSite=Lax";
    window.location.assign("/login");
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-3 pr-14 lg:pr-3 group-data-[collapsible=icon]:p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="Café POS">
              <Link href="/main/order" onClick={() => setOpenMobile(false)}>
                <BrandMark className="size-8" />
                <span className="truncate text-base font-medium">Café POS</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="p-3 group-data-[collapsible=icon]:p-2">
        {navigation.map(({ title, items }) => (
          <SidebarGroup key={title} className="p-0">
            <SidebarGroupLabel>{title}</SidebarGroupLabel>
            <SidebarMenu>
              {items.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton asChild isActive={pathname === href} tooltip={label} className="h-11 rounded-lg data-[active=true]:text-sidebar-primary">
                    <Link href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpenMobile(false)}>
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} tooltip="ออกจากระบบ" className="h-11 rounded-lg">
              <LogOut aria-hidden="true" />
              <span>ออกจากระบบ</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <CreatorCredit className="group-data-[collapsible=icon]:hidden" />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
