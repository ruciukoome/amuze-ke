
import React from 'react';
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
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
  TrendingUp,
  Settings,
  FileText,
  DollarSign,
  Calendar,
  Target,
  UserCheck,
  Mail,
  BarChart3,
  BookOpen,
  Building,
  CreditCard,
  Briefcase,
  LogOut,
  Shield
} from "lucide-react";
import { ROLES } from '@/services/roleService';

interface PortalSidebarProps {
  children: React.ReactNode;
  userRole: string;
  activeTab: string;
  onTabChange: (tab: string) => void;
  username: string;
  department: string;
}

const PortalSidebar: React.FC<PortalSidebarProps> = ({
  children,
  userRole,
  activeTab,
  onTabChange,
  username,
  department,
}) => {
  const isMobile = useIsMobile();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Define role-specific menu items
  const getMenuItems = () => {
    switch (userRole) {
      case ROLES.CEO:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "Analytics", icon: BarChart3, id: "analytics" },
          { title: "Department Reports", icon: FileText, id: "reports" },
          { title: "Strategic Planning", icon: Target, id: "planning" },
          { title: "Approvals", icon: Shield, id: "approvals" },
          { title: "Company Settings", icon: Building, id: "settings" },
        ];
      case ROLES.MARKETING:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "Customer Management", icon: Users, id: "customers" },
          { title: "Campaigns", icon: Mail, id: "campaigns" },
          { title: "Lead Generation", icon: Target, id: "leads" },
          { title: "Analytics", icon: TrendingUp, id: "analytics" },
          { title: "Reports", icon: FileText, id: "reports" },
        ];
      case ROLES.HR:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "Employee Management", icon: Users, id: "employees" },
          { title: "Recruitment", icon: UserCheck, id: "recruitment" },
          { title: "Performance", icon: TrendingUp, id: "performance" },
          { title: "Attendance", icon: Calendar, id: "attendance" },
          { title: "Reports", icon: FileText, id: "reports" },
        ];
      case ROLES.ACCOUNTS:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "Invoices", icon: FileText, id: "invoices" },
          { title: "Payments", icon: CreditCard, id: "payments" },
          { title: "Budget Planning", icon: DollarSign, id: "budget" },
          { title: "Expenses", icon: Briefcase, id: "expenses" },
          { title: "Reports", icon: BarChart3, id: "reports" },
        ];
      case ROLES.COACH:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "Programs", icon: BookOpen, id: "programs" },
          { title: "Schedule", icon: Calendar, id: "schedule" },
          { title: "Students", icon: Users, id: "students" },
          { title: "Resources", icon: FileText, id: "resources" },
          { title: "Reports", icon: BarChart3, id: "reports" },
        ];
      case ROLES.ADMIN:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
          { title: "User Management", icon: Users, id: "users" },
          { title: "System Settings", icon: Settings, id: "settings" },
          { title: "Audit Logs", icon: FileText, id: "audit" },
          { title: "Company Config", icon: Building, id: "company" },
          { title: "Security", icon: Shield, id: "security" },
        ];
      default:
        return [
          { title: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
        ];
    }
  };

  const menuItems = getMenuItems();

  const getRoleDisplayName = (role: string) => {
    const roleNames = {
      CEO: 'Chief Executive Officer',
      ADMIN: 'Administrator',
      HR: 'Human Resources',
      MARKETING: 'Marketing & CRM',
      ACCOUNTS: 'Accounts & Finance',
      COACH: 'Coach'
    };
    return roleNames[role as keyof typeof roleNames] || role;
  };

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <div className="flex min-h-screen w-full bg-slate-50">
        <Sidebar variant="sidebar" className="border-r border-gray-200 bg-white shadow-sm">
          <SidebarHeader className="h-16 flex items-center px-4 border-b bg-white">
            <div className="flex items-center justify-center w-full">
              <div className="text-center">
                <div className="font-bold text-lg text-gray-800">
                  {getRoleDisplayName(userRole)}
                </div>
                <div className="text-xs text-gray-500">Portal</div>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="bg-white">
            <SidebarMenu>
              {menuItems.map(({ id, title, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={activeTab === id}
                    tooltip={title}
                    onClick={() => onTabChange(id)}
                    className={cn(
                      "hover:bg-gray-100 transition-colors duration-200",
                      activeTab === id ? "bg-blue-50 text-blue-700 font-medium border-r-2 border-blue-700" : "text-gray-700"
                    )}
                  >
                    <Icon className={cn(
                      "h-5 w-5",
                      activeTab === id ? "text-blue-700" : "text-gray-500"
                    )} />
                    <span>{title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          
          <SidebarFooter className="border-t mt-auto bg-white">
            <div className="px-4 py-3 bg-gray-50">
              <div className="text-xs text-gray-500">Logged in as</div>
              <div className="font-medium text-gray-900 truncate">{username}</div>
              <div className="text-xs text-gray-500">{department}</div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleLogout}
                  tooltip="Logout"
                  className="text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 min-w-0">
          <div className="h-16 border-b flex items-center px-4 lg:px-6 gap-4 bg-white shadow-sm">
            <SidebarTrigger />
            <div className="flex items-center">
              <h1 className="text-lg font-semibold text-gray-900">
                {menuItems.find(item => item.id === activeTab)?.title || 'Dashboard'}
              </h1>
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

export default PortalSidebar;
