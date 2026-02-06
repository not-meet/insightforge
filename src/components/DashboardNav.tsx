import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, BarChart3, Percent, MessageSquare, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { path: '/dashboard/products', label: 'Products', icon: Package },
  { path: '/dashboard/charts', label: 'Charts', icon: BarChart3 },
  { path: '/dashboard/discounts', label: 'Discounts', icon: Percent },
  { path: '/dashboard/insights', label: 'AI Insights', icon: Lightbulb },
  { path: '/dashboard/chat', label: 'Chat', icon: MessageSquare },
];

export function DashboardNav() {
  const location = useLocation();

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-hide">
          {navItems.map((item) => {
            const isActive = item.end 
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
