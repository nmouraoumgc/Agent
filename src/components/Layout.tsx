import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, Sword, Trophy, Shield, MapPin, AlertTriangle,
  Globe, UserPlus, ClipboardList, Megaphone, Camera, FileText, Settings,
  Menu, X, Zap, ChevronRight
} from 'lucide-react';
import { useApp } from '@/store/appStore';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/members', label: 'Members', icon: Users },
  { path: '/events', label: 'Events', icon: Calendar },
  { path: '/desert-storm', label: 'Desert Storm', icon: Sword },
  { path: '/alliance-duel', label: 'Alliance Duel', icon: Trophy },
  { path: '/war-readiness', label: 'War Readiness', icon: Zap },
  { path: '/shield-risk', label: 'Shield Risk', icon: Shield },
  { path: '/relocation', label: 'Relocation', icon: MapPin },
  { path: '/incidents', label: 'Incidents', icon: AlertTriangle },
  { path: '/diplomacy', label: 'Diplomacy', icon: Globe },
  { path: '/recruitment', label: 'Recruitment', icon: UserPlus },
  { path: '/r4-tasks', label: 'R4 Tasks', icon: ClipboardList },
  { path: '/announcements', label: 'Announcements', icon: Megaphone },
  { path: '/screenshots', label: 'Screenshots', icon: Camera },
  { path: '/reports', label: 'Reports', icon: FileText },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { state } = useApp();

  const openIncidents = state.incidents.filter(i => i.status === 'Open' || i.status.startsWith('Escalated') || i.status === 'Waiting for proof' || i.status === 'Waiting for offender response').length;
  const openTasks = state.tasks.filter(t => t.status !== 'Done').length;
  const atRiskMembers = state.members.filter(m => m.status === 'At Risk' || m.status === 'Inactive').length;

  return (
    <div className="flex h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))] overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[hsl(var(--sidebar-background))] border-r border-[hsl(var(--sidebar-border))] flex flex-col transition-transform duration-200",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-4 border-b border-[hsl(var(--sidebar-border))]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/20">
              R5
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-sm font-bold tracking-wide truncate">Command Center</h1>
              <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{state.settings.allianceTag} · {state.settings.serverId}</p>
            </div>
            <button className="lg:hidden text-[hsl(var(--sidebar-foreground))]" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[hsl(var(--sidebar-primary))]/20 text-[hsl(var(--sidebar-primary))]"
                    : "text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-accent-foreground))]"
                )}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>
                {item.path === '/incidents' && openIncidents > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{openIncidents}</span>
                )}
                {item.path === '/r4-tasks' && openTasks > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{openTasks}</span>
                )}
                {item.path === '/members' && atRiskMembers > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{atRiskMembers}</span>
                )}
                <ChevronRight size={14} className="opacity-50" />
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[hsl(var(--sidebar-border))]">
          <div className="bg-[hsl(var(--card))] rounded-md p-3 border border-[hsl(var(--border))]">
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Alliance Health</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '72%' }} />
              </div>
              <span className="text-xs font-bold text-blue-400">72%</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-[hsl(var(--foreground))]" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h2 className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">{state.settings.allianceName}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              R5 Online
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {state.settings.r5Name?.slice(0, 2).toUpperCase() || 'R5'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
