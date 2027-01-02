import React from "react"
import Logo from "@/components/brand/Logo"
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
  type LucideIcon,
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
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { isDemoMode } from "@/demo/demoMode"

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

/**
 * Cor do ícone em repouso (fora de hover/ativo). Antes só existia como
 * `colors.hover`, então a sidebar inteira ficava monocromática (cinza) até o
 * ponteiro passar por cima — lia como "sem graça", especialmente pro público
 * adolescente. Mantém o rótulo em texto neutro, só o ícone carrega a cor.
 */
const iconRestClasses: Record<keyof typeof colorClasses, string> = {
  blue: "text-blue-400/80",
  purple: "text-purple-400/80",
  green: "text-green-400/80",
  orange: "text-orange-400/80",
  sky: "text-sky-400/80",
  amber: "text-amber-400/80",
  gray: "text-muted-foreground",
  teal: "text-teal-400/80",
}

type MenuColor = keyof typeof colorClasses

interface MenuItem {
  href: string
  label: string
  icon: LucideIcon
  color: MenuColor
  premium?: boolean
}

/**
 * `color` tipado contra `MenuColor` (não `string`) de propósito: um valor
 * fora de `colorClasses`/`iconRestClasses` agora é erro de compilação, em
 * vez de um `as` cast silencioso que quebraria em runtime (`colors.active`
 * undefined) só na tela, sem aviso do TypeScript.
 */
const menuGroups: { items: MenuItem[] }[] = [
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
  const { setOpenMobile } = useSidebar()

  // No celular, fecha a gaveta assim que uma área é escolhida.
  const closeMobileMenu = () => setOpenMobile(false)

  return (
    <Sidebar>
      <SidebarHeader>
        <Link to="/dashboard" className="flex items-center px-2 py-1" aria-label="Ir para o painel">
          <Logo className="h-9" />
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        {menuGroups.map((group, groupIndex) => (
          <React.Fragment key={groupIndex}>
            {groupIndex > 0 && <SidebarSeparator className="my-2" />}
            <SidebarMenu>
              {group.items.map((item) => {
                const isActive = location.pathname === item.href
                const colors = colorClasses[item.color]
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "h-11 border-l-2 border-transparent md:h-8",
                        "transition-colors",
                         isActive ? colors.active : `${colors.hover} text-muted-foreground hover:text-white`
                      )}
                    >
                      <Link to={item.href} onClick={closeMobileMenu}>
                        <item.icon className={cn(!isActive && iconRestClasses[item.color])} />
                        <span>{item.label}</span>
                        {item.premium && (
                          <Badge className="ml-auto bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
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
      {/* Na demo, a faixa fixa do rodapé cobriria o botão Sair. */}
      <SidebarFooter className={cn(isDemoMode && "pb-12")}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} tooltip="Sair" className="h-11 md:h-8">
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
