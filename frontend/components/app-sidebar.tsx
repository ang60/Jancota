import * as React from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/src/contexts/AuthContext"
import { SearchForm } from "@/components/search-form"
import { VersionSwitcher } from "@/components/version-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    permission: "read_order",
    icon: "🏠"
  },
  {
    title: "POS",
    url: "/pos",
    permission: "create_order",
    icon: "🛒"
  },
  {
    title: "Inventory",
    url: "/inventory",
    permission: "read_product",
    icon: "📦"
  },
  {
    title: "Order History",
    url: "/history",
    permission: "read_order",
    icon: "📋"
  },
  {
    title: "Reports",
    url: "/reports",
    permission: "view_sales_reports",
    icon: "📊"
  },
  {
    title: "Users",
    url: "/users",
    permission: "read_user",
    icon: "👥"
  },
  {
    title: "Settings",
    url: "/settings",
    permission: "manage_system_settings",
    icon: "⚙️"
  },
]

const data = {
  versions: ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { user } = useAuth();

  const hasPermission = (permission: string) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.permissions?.includes(permission) || false;
  };

  const filteredNavItems = navItems.filter(item => hasPermission(item.permission));

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <div className="flex items-center space-x-2 px-4 py-2">
          <h1 className="text-lg font-bold text-gray-900">Jancota POS</h1>
        </div>
        <SearchForm />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.url}
                  >
                    <a href={item.url} className="flex items-center space-x-2">
                      <span>{item.icon}</span>
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
