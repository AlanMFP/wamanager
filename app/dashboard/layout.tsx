'use client'

import { useState } from 'react'
import Link from 'next/link'  // ← ADICIONE ESTA LINHA
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  MessageCircle
} from 'lucide-react'

const menuItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/conversations', icon: MessageSquare, label: 'Conversas' },
  { href: '/dashboard/contacts', icon: Users, label: 'Contatos' },
  { href: '/dashboard/settings', icon: Settings, label: 'Configurações' },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-[#e0e5ec] dark:bg-[#1a1a2e] transition-colors duration-300">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-72 p-4
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div
          className="
            h-full rounded-3xl p-6 flex flex-col
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[8px_8px_24px_#bec3c9,-8px_-8px_24px_#ffffff]
            dark:shadow-[8px_8px_24px_#13131f,-8px_-8px_24px_#21213d]
          "
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div
              className="
                flex h-12 w-12 items-center justify-center rounded-xl
                bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg
              "
            >
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-700 dark:text-gray-100">WhatsApp</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Manager</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-auto lg:hidden text-gray-500"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href))

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl
                    transition-all duration-200 group
                    ${isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg'
                      : `
                        text-gray-600 dark:text-gray-300
                        hover:bg-[#e0e5ec] dark:hover:bg-[#1a1a2e]
                        hover:shadow-[4px_4px_12px_#bec3c9,-4px_-4px_12px_#ffffff]
                        dark:hover:shadow-[4px_4px_12px_#13131f,-4px_-4px_12px_#21213d]
                      `
                    }
                  `}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? '' : 'text-gray-400'}`} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <ChevronRight className="ml-auto h-4 w-4" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="
              flex items-center gap-3 px-4 py-3 rounded-xl
              text-gray-600 dark:text-gray-300
              transition-all duration-200
              hover:bg-red-50 dark:hover:bg-red-900/20
              hover:text-red-600 dark:hover:text-red-400
              shadow-[4px_4px_12px_#bec3c9,-4px_-4px_12px_#ffffff]
              dark:shadow-[4px_4px_12px_#13131f,-4px_-4px_12px_#21213d]
            "
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 p-4">
          <div
            className="
              flex items-center justify-between p-4 rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[6px_6px_16px_#bec3c9,-6px_-6px_16px_#ffffff]
              dark:shadow-[6px_6px_16px_#13131f,-6px_-6px_16px_#21213d]
            "
          >
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-300"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-gray-700 dark:text-gray-100">WhatsApp Manager</span>
            </div>
            <div className="w-10" />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  )
}