import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"看山万物合成", description:"合成生活里的事物，发现有知乎来源的知识联系。" };
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
