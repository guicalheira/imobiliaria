import "./globals.css";
import Sidebar from "@/components/Sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Imobiliária · Protótipo MongoDB",
  description: "Protótipo CRUD para o projeto de Banco de Dados II",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-8 overflow-x-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
