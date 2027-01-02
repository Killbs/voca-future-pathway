import { Link } from "react-router-dom"
import { Menu } from "lucide-react"
import Logo from "@/components/brand/Logo"
import { Button } from "@/components/ui/button"
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar"
import DashboardSidebar from "./DashboardSidebar"

/** No celular a sidebar vira gaveta — sem esta barra não há como abri-la. */
const MobileTopBar = () => {
  const { setOpenMobile } = useSidebar()

  return (
    <header className="print:hidden sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/95 px-2 backdrop-blur-sm md:hidden">
      <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Abrir menu" onClick={() => setOpenMobile(true)}>
        <Menu className="h-6 w-6" />
      </Button>
      <Link to="/dashboard" aria-label="Ir para o painel">
        <Logo className="h-8" />
      </Link>
    </header>
  )
}

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <div className="dashboard-shell flex min-h-screen w-full bg-background">
        <DashboardSidebar />
        <div className="flex min-w-0 flex-1 flex-col transition-all duration-300 ease-in-out md:pl-14 print:!pl-0 group-data-[state=expanded]/sidebar-wrapper:md:pl-64">
          <MobileTopBar />
          <main className="flex-1 p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashboardLayout
