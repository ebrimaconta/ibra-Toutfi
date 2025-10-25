import { Home, Grid3x3, ShoppingCart, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  onCategoriesClick?: () => void;
  onCartClick?: () => void;
}

export const BottomNav = ({ onCategoriesClick, onCartClick }: BottomNavProps) => {
  const location = useLocation();
  const { items } = useCart();
  const itemCount = items.length;

  const navItems = [
    { icon: Home, label: 'Home', path: '/', onClick: undefined },
    { icon: Grid3x3, label: 'Categories', path: null, onClick: onCategoriesClick },
    { icon: ShoppingCart, label: 'Cart', path: null, badge: itemCount, onClick: onCartClick },
    { icon: User, label: 'Account', path: '/profile', onClick: undefined },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = item.path && location.pathname === item.path;
          const Icon = item.icon;
          
          const content = (
            <div className="flex flex-col items-center justify-center gap-1 min-w-[60px]">
              <div className="relative">
                <Icon className={cn(
                  "h-6 w-6 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )} />
                {item.badge !== undefined && item.badge > 0 && (
                  <Badge 
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    variant="destructive"
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </Badge>
                )}
              </div>
              <span className={cn(
                "text-xs font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </div>
          );

          if (item.onClick) {
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className="flex-1 touch-manipulation active:scale-95 transition-transform"
              >
                {content}
              </button>
            );
          }

          if (item.path) {
            return (
              <Link
                key={item.label}
                to={item.path}
                className="flex-1 touch-manipulation active:scale-95 transition-transform"
              >
                {content}
              </Link>
            );
          }

          return null;
        })}
      </div>
    </nav>
  );
};
