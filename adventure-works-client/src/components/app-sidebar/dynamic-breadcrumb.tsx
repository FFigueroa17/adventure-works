"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
  HelpCircle,
} from "lucide-react";
import { usePathname } from "next/navigation";

const routeMap = {
  "/pos": {
    title: "Dashboard",
    icon: LayoutDashboard,
  },
  "/pos/inventory": {
    title: "Inventario",
    icon: Package,
  },
  "/pos/products": {
    title: "Productos",
    icon: ShoppingBag,
  },
  "/pos/sales": {
    title: "Ventas",
    icon: TrendingUp,
  },
  "/pos/users": {
    title: "Usuarios",
    icon: Users,
  },
  "/pos/help": {
    title: "Ayuda",
    icon: HelpCircle,
  },
} as const;

export function DynamicBreadcrumb() {
  const pathname = usePathname();

  const currentRoute = routeMap[pathname as keyof typeof routeMap];

  if (!currentRoute) {
    return null;
  }

  const IconComponent = currentRoute.icon;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className="hidden md:block">
          <BreadcrumbLink href="#">
            <IconComponent size={20} aria-hidden="true" />
            <span className="sr-only">{currentRoute.title}</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="hidden md:block" />
        <BreadcrumbItem>
          <BreadcrumbPage>{currentRoute.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
