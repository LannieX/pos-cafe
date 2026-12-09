import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const kanit = Kanit({
  subsets: ["latin", "thai"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-kanit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Café POS",
  description: "ระบบขายหน้าร้านสำหรับคาเฟ่",
  appleWebApp: { capable: true, title: "Café POS" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${kanit.variable} antialiased`}>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: kanit.className,
            style: {
              fontFamily: kanit.style.fontFamily,
            },
          }}
        />
      </body>
    </html>
  );
}
