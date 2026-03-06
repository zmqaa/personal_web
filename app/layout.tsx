import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SidebarLayout from "@/components/SidebarLayout";
import BackgroundLayer from "@/components/widgets/BackgroundLayer";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });
export const metadata: Metadata = {
  title: "violet~ - Dashboard",
  description: "极简黑白风格的个人知识管理系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <Providers>
          <BackgroundLayer />
          <SidebarLayout>
            {children}
          </SidebarLayout>
        </Providers>
      </body>
    </html>
  );
}

