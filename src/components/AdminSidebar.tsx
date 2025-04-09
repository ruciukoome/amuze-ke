
import React from 'react';
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  FileEdit,
  Settings,
  Images,
  Bell,
  LogOut,
  UserCircle,
  FileText,
  Image,
  UsersRound,
  Calendar
} from "lucide-react";

interface AdminSidebarProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  username: string;
  isSuperAdmin: boolean;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  children,
  activeTab,
  onTabChange,
  onLogout,
  username,
  isSuperAdmin,
}) => {
  const isMobile = useIsMobile();

  // Define sidebar menu items
  const menuItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      id: "dashboard",
    },
    {
      title: "Programs",
      icon: FileEdit,
      id: "programs",
    },
    {
      title: "Event Calendar",
      icon: Calendar,
      id: "events",
    },
    {
      title: "Registrations",
      icon: Users,
      id: "registrations",
    },
    {
      title: "Announcements",
      icon: Bell,
      id: "announcements",
    },
    {
      title: "Team",
      icon: UsersRound,
      id: "team",
    },
    // Only show Admins to superadmins
    ...(isSuperAdmin ? [{
      title: "Admin Users",
      icon: UserCircle,
      id: "admins",
    }] : []),
    {
      title: "Features",
      icon: Settings,
      id: "features",
    },
    {
      title: "Gallery",
      icon: Images,
      id: "gallery",
    },
    // Add new content management option for superadmins
    ...(isSuperAdmin ? [{
      title: "Content",
      icon: FileText,
      id: "content",
    }] : []),
    // Add media library for superadmins
    ...(isSuperAdmin ? [{
      title: "Media Library",
      icon: Image,
      id: "media",
    }] : []),
  ];

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <div className="flex min-h-screen w-full bg-slate-50">
        <Sidebar variant="sidebar" className="border-r border-border">
          <SidebarHeader className="h-14 flex items-center px-4 border-b">
            <div className="flex items-center justify-center w-full font-bold text-lg">
              Admin Panel
            </div>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map(({ id, title, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={activeTab === id}
                    tooltip={title}
                    onClick={() => onTabChange(id)}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          
          <SidebarFooter className="border-t mt-auto">
            <div className="px-3 py-2">
              <div className="text-xs text-muted-foreground">
                Logged in as
              </div>
              <div className="font-medium truncate">{username}</div>
              {isSuperAdmin && (
                <span className="text-xs text-amber-600">Super Admin</span>
              )}
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={onLogout}
                  tooltip="Logout"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 min-w-0">
          <div className="h-14 border-b flex items-center px-4 lg:px-6 gap-4">
            <SidebarTrigger />
            <div className="flex items-center">
              <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            </div>
          </div>
          
          <div className="p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AdminSidebar;
