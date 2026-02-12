import {
  LayoutDashboard,
  Users,
  DollarSign,
  Package,
  Truck,
  BookOpen,
  Settings,
  Banknote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const menuItems = [
  { icon: LayoutDashboard, label: "Tablero", href: "#" },
  { icon: Users, label: "Clientes", href: "#" },
  { icon: DollarSign, label: "Tesorería", href: "/", active: true },
  { icon: Truck, label: "Proveedores", href: "#" },
  { icon: Package, label: "Inventario", href: "#" },
  { icon: BookOpen, label: "Contabilidad", href: "#" },
  { icon: Settings, label: "Configuración", href: "#" },
  { icon: Banknote, label: "Sueldos", href: "#" },
];

export function Sidebar() {
  return (
    <aside className="w-24 bg-white border-r border-gray-200 flex flex-col items-center py-4 gap-2 shrink-0 h-[calc(100vh-3.5rem)] overflow-y-auto">
      {menuItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={cn(
            "flex flex-col items-center justify-center w-20 h-20 rounded-lg transition-all duration-200 group gap-1",
            item.active
              ? "bg-purple-50 text-[#6633cc]"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700",
          )}
        >
          <div
            className={cn(
              "p-2 rounded-lg transition-colors",
              item.active
                ? "bg-[#6633cc] text-white"
                : "group-hover:text-[#6633cc]",
            )}
          >
            <item.icon className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-medium text-center leading-tight">
            {item.label}
          </span>
        </Link>
      ))}
    </aside>
  );
}
