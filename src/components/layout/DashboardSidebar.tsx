import React from "react"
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
  Gamepad2,
  Lightbulb,
  BrainCircuit,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const colorClasses = {
  blue: {
    hover: "hover:bg-blue-400/10 hover:text-blue-400",
    active: "bg-blue-400/10 text-blue-400 border-blue-400",
  },
  purple: {
    hover: "hover:bg-purple-400/10 hover:text-purple-400",
    active: "bg-purple-400/10 text-purple-400 border-purple-400",
  },
  green: {
    hover: "hover:bg-green-400/10 hover:text-green-400",
    active: "bg-green-400/10 text-green-400 border-green-400",
  },
  orange: {
    hover: "hover:bg-orange-400/10 hover:text-orange-400",
    active: "bg-orange-400/10 text-orange-400 border-orange-400",
  },
  sky: {
    hover: "hover:bg-sky-400/10 hover:text-sky-400",
    active: "bg-sky-400/10 text-sky-400 border-sky-400",
  },
  amber: {
    hover: "hover:bg-amber-400/10 hover:text-amber-400",
    active: "bg-amber-400/10 text-amber-400 border-amber-400",
  },
  gray: {
    hover: "hover:bg-gray-400/10 hover:text-gray-400",
    active: "bg-gray-400/10 text-gray-400 border-gray-400",
  },
  teal: {
    hover: "hover:bg-teal-400/10 hover:text-teal-400",
    active: "bg-teal-400/10 text-teal-400 border-teal-400",
  },
}

const menuGroups = [
  {
    items: [
      { href: "/dashboard", label: "Dashboard", icon: Home, color: "blue" },
      { href: "/dashboard/perfil", label: "Minha Persona", icon: User, color: "purple" },
      { href: "/dashboard/proposito", label: "O que te motiva?", icon: Lightbulb, color: "amber" },
      { href: "/dashboard/trilhas", label: "Trilhas de Desenvolvimento", icon: GraduationCap, color: "green" },
      { href: "/dashboard/simulador", label: "Simulador de Carreiras", icon: Gamepad2, color: "orange" },
      { href: "/dashboard/futuro", label: "Visão de Futuro", icon: BrainCircuit, color: "teal" },
    ],
  },
  {
    items: [
      { href: "/dashboard/mentorias", label: "Mentorias & Comunidade", icon: Users, color: "orange" },
      { href: "/dashboard/vagas", label: "Vagas & Oportunidades", icon: Briefcase, color: "sky" },
    ],
  },
  {
    items: [
      { href: "/dashboard/relatorios", label: "Relatórios", icon: FileText, color: "amber", premium: true },
      { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings, color: "gray" },
    ],
  },
]

const DashboardSidebar = () => {
  const { logout } = useAuth()
  const location = useLocation()

  return (
    <Sidebar>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
            Seu Futuro
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        {menuGroups.map((group, groupIndex) => (
          <React.Fragment key={groupIndex}>
            {groupIndex > 0 && <SidebarSeparator className="my-2" />}
            <SidebarMenu>
              {group.items.map((item) => {
                const isActive = location.pathname === item.href
                const colors = colorClasses[item.color as keyof typeof colorClasses]
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "border-l-2 border-transparent",
                        "transition-colors",
                         isActive ? colors.active : `${colors.hover} text-muted-foreground hover:text-white`
                      )}
                    >
                      <Link to={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                        {item.premium && (
                          <Badge className="ml-auto bg-amber-400/10 text-amber-400 border-amber-400/20 hover:bg-amber-400/20">
                            Premium
                          </Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </React.Fragment>
        ))}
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
