
import { Link, useLocation } from "react-router-dom"
import {
  Home,
  User,
  GraduationCap,
  LogOut,
  Users,
  Briefcase,
  FileText,
  Settings,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"

const DashboardSidebar = () => {
  const { logout } = useAuth()
  const location = useLocation()

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/dashboard/perfil", label: "Minha Persona", icon: User },
    { href: "/dashboard/trilhas", label: "Trilhas de Desenvolvimento", icon: GraduationCap },
    { href: "/dashboard/mentorias", label: "Mentorias & Comunidade", icon: Users },
    { href: "/dashboard/vagas", label: "Vagas & Oportunidades", icon: Briefcase },
    { href: "/dashboard/relatorios", label: "Relatórios (Premium)", icon: FileText },
    { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings },
  ]

  return (
    <Sidebar>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold">Voca Future Pathway</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton
                asChild
                isActive={location.pathname === item.href}
                tooltip={item.label}
              >
                <Link to={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} tooltip="Sair">
              <LogOut />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

export default DashboardSidebar
