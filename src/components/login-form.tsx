"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ArrowRight, Eye, EyeOff } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { ApiError, ApiServices } from "@/services/api.service"

const sessionMaxAge = 15 * 24 * 60 * 60

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const username = String(formData.get("username") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    if (!username || !password) {
      toast.warning("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน", { id: "login" })
      form.querySelector<HTMLInputElement>(username ? "#password" : "#username")?.focus()
      return
    }
    setIsLoading(true)

    try {
      const result = await ApiServices("POST", "/auth/login", { username, password })
      const token = result?.data?.accessToken
      if (typeof token !== "string" || !token) {
        throw new Error("Missing access token")
      }

      const secure = window.location.protocol === "https:" ? "; Secure" : ""
      document.cookie = `auth_token=${encodeURIComponent(token)}; Path=/; Max-Age=${sessionMaxAge}; SameSite=Lax${secure}`
      toast.dismiss("login")
      router.replace("/main/order")
      router.refresh()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", { id: "login" })
      } else if (error instanceof ApiError && error.status === 403) {
        toast.error("บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อผู้ดูแลระบบ", { id: "login" })
      } else {
        toast.error("เข้าสู่ระบบไม่ได้ในขณะนี้ กรุณาลองอีกครั้ง", { id: "login" })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form 
      onSubmit={handleLogin}
      noValidate
      className={cn("flex flex-col gap-6", className)} 
      {...props}
    >
      <FieldGroup className="gap-5">
        <h1 className="text-3xl font-semibold tracking-tight">เข้าสู่ระบบ</h1>
        <Field className="gap-2">
          <FieldLabel htmlFor="username">ชื่อผู้ใช้</FieldLabel>
          <Input id="username" name="username" autoComplete="username" className="h-12 bg-background px-4" required />
        </Field>
        <Field className="gap-2">
          <FieldLabel htmlFor="password">รหัสผ่าน</FieldLabel>
          <div className="relative">
            <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="h-12 bg-background px-4 pr-12" required />
            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1 size-10" aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <Eye /> : <EyeOff />}
            </Button>
          </div>
        </Field>
        <Button type="submit" disabled={isLoading} className="h-12 justify-between rounded-xl px-4 text-base">
          {isLoading ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </FieldGroup>
    </form>
  )
}
