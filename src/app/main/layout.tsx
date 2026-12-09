import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { BrandMark } from "@/components/brand-mark";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "11.75rem" } as React.CSSProperties}>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur sm:px-7">
          <SidebarTrigger aria-label="เปิดหรือปิดเมนู" className="size-9 rounded-lg border text-foreground" />
          <div className="flex items-center gap-2 border-l pl-3 text-sm font-medium">
            <BrandMark className="size-6" />
            เคาน์เตอร์ร้าน
          </div>
        </header>
        <div className="mx-auto w-full max-w-[108rem] min-w-0 px-3 py-4 sm:px-7 sm:py-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
