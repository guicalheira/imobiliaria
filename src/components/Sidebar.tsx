"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: "■" },
  { href: "/clientes", label: "Clientes", icon: "◆" },
  { href: "/vendedores", label: "Vendedores", icon: "◇" },
  { href: "/empreendimentos", label: "Empreendimentos", icon: "▲" },
  { href: "/vendas", label: "Vendas", icon: "●" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 bg-primary-900 text-white min-h-screen p-5 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold leading-tight">Imobiliária</h1>
        <p className="text-xs text-primary-100 mt-1">Protótipo MongoDB</p>
        <div className="h-1 w-12 bg-accent-400 mt-3 rounded-full" />
      </div>

      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const active =
            link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-primary-700 text-white"
                  : "text-primary-100 hover:bg-primary-700/60"
              }`}
            >
              <span className="text-accent-400">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto text-xs text-primary-100/70 pt-6">
        IFBA · Banco de Dados II
        <br />
        Projeto Imobiliária
      </div>
    </aside>
  );
}
