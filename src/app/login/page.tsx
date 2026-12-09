import { BrandMark } from "@/components/brand-mark";
import { CreatorCredit } from "@/components/creator-credit";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <div className="relative hidden overflow-hidden bg-[#182f28] lg:block" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/bg/counter-coffee-green.webp"
          alt=""
          className="absolute inset-0 size-full object-cover object-[72%_50%]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#10221b] via-[#10221b]/25 to-[#10221b]/10" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-[#fff8ec] xl:p-16">
          <p className="font-serif text-5xl tracking-tight xl:text-7xl">Café POS</p>
          <p className="mt-4 text-lg text-[#fff8ec]/90">ระบบขายหน้าร้านสำหรับคาเฟ่</p>
        </div>
      </div>
      <div className="flex min-w-0 items-center justify-center p-4 sm:p-8 xl:p-10">
        <div className="w-full max-w-md rounded-[1.75rem] border bg-card p-5 shadow-sm sm:p-9">
          <div className="mb-7 flex items-center gap-3 font-medium text-primary">
            <BrandMark className="size-11" />
            Café POS
          </div>
          <LoginForm />
          <CreatorCredit className="mt-6" />
        </div>
      </div>
    </main>
  );
}
