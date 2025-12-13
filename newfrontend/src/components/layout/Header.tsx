import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingCart, User, Plus } from 'lucide-react';
import { useAuth, UserButton } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/store/cartStore';
import { useSearch } from '@/hooks/useSearch';
import { cn } from '@/lib/utils';
import api from '@/services/api';

const leftNavItems = [
  { label: 'HOME', href: '/' },
  { label: 'COURSES', href: '/courses' },
  { label: 'NEWBORN SERVICES', href: '/newborn-services' },
];

const rightNavItems = [
  { label: 'INFAQ & WAQAF', href: '/donate' },
  { label: 'CONTACT', href: '/contact' },
  { label: 'ABOUT US', href: '/about' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { query, results, isOpen, handleSearch, toggleSearch, clearSearch } = useSearch();
  const navigate = useNavigate();
  const itemCount = useCartStore((state) => state.getItemCount());
  const { isSignedIn, user } = useAuth();

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!isSignedIn || !user) {
        console.log('[Admin Check] User not signed in');
        setIsAdmin(false);
        return;
      }

      console.log('[Admin Check] Checking admin status for user:', user.id);

      try {
        const response = await api.get('/api/user/me');

        console.log('[Admin Check] Response:', response.data);
        console.log('[Admin Check] Is admin?', response.data?.role === 'admin');
        setIsAdmin(response.data?.role === 'admin');
      } catch (error) {
        console.error('[Admin Check] Error checking admin status:', error);
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [isSignedIn, user]);

  // Get user's first name for welcome message
  const userName = user?.firstName || user?.username || 'there';

  const handleResultClick = (courseId: string) => {
    clearSearch();
    navigate(`/courses/${courseId}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm">
      <nav className="container-wide">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              type="button"
              className="p-2 text-foreground/70 hover:text-foreground focus-ring rounded-md"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="sr-only">Open menu</span>
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Desktop left navigation */}
          <div className="hidden md:flex md:items-center md:gap-8">
            {leftNavItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="nav-link text-sm tracking-widest"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Centered logo */}
          <div className="flex-1 flex justify-center md:flex-none">
            <Link to="/" className="flex items-center">
              <span className="font-arabic text-3xl md:text-4xl text-primary font-bold tracking-tight">
                مَعْنَى
              </span>
            </Link>
          </div>

          {/* Desktop right navigation */}
          <div className="hidden md:flex md:items-center md:gap-6">
            {rightNavItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="nav-link text-sm tracking-widest"
              >
                {item.label}
              </Link>
            ))}

            {/* Admin Add Course Button */}
            {isSignedIn && isAdmin && (
              <Link to="/admin">
                <Button variant="outline" size="sm" className="tracking-widest gap-2">
                  <Plus className="h-4 w-4" />
                  ADD COURSE
                </Button>
              </Link>
            )}

            {/* Sign In / User Welcome */}
            {!isSignedIn ? (
              <Link to="/sign-in">
                <Button variant="outline" size="sm" className="tracking-widest">
                  SIGN IN
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm text-foreground/70">
                  Welcome back, <span className="font-medium text-foreground">{userName}</span>
                </span>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-8 w-8"
                    }
                  }}
                />
              </div>
            )}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-2 md:gap-4 md:ml-6">
            {/* Search */}
            <div className="relative">
              <button
                type="button"
                className="p-2 text-foreground/70 hover:text-foreground focus-ring rounded-md"
                onClick={toggleSearch}
              >
                <Search className="h-5 w-5" />
              </button>
              
              {/* Search dropdown */}
              {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 md:w-80 bg-card border border-border rounded-lg shadow-lg animate-slide-down z-50">
                  <div className="p-3">
                    <Input
                      type="search"
                      placeholder="Search courses..."
                      value={query}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full"
                      autoFocus
                    />
                  </div>
                  {results.length > 0 && (
                    <div className="border-t border-border">
                      {results.map((course) => (
                        <button
                          key={course.id}
                          className="w-full px-4 py-3 text-left hover:bg-secondary/50 transition-colors"
                          onClick={() => handleResultClick(course.id)}
                        >
                          <p className="text-sm font-medium text-foreground truncate">
                            {course.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {course.shortDescription}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                  {query && results.length === 0 && (
                    <div className="px-4 py-3 text-sm text-muted-foreground border-t border-border">
                      No courses found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link
              to="/cart"
              className="p-2 text-foreground/70 hover:text-foreground focus-ring rounded-md relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Mobile User Icon */}
            {!isSignedIn && (
              <Link
                to="/sign-in"
                className="p-2 text-foreground/70 hover:text-foreground focus-ring rounded-md md:hidden"
              >
                <User className="h-5 w-5" />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          'md:hidden border-t border-border bg-card overflow-hidden transition-all duration-300',
          mobileMenuOpen ? 'max-h-[400px]' : 'max-h-0'
        )}
      >
        <div className="px-4 py-4 space-y-2">
          {leftNavItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="block px-3 py-2 text-sm font-medium tracking-widest text-foreground/80 hover:text-foreground hover:bg-secondary/50 rounded-md"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="border-t border-border my-2" />
          {rightNavItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="block px-3 py-2 text-sm font-medium tracking-widest text-foreground/80 hover:text-foreground hover:bg-secondary/50 rounded-md"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="border-t border-border my-2" />

          {/* Admin Link in Mobile */}
          {isSignedIn && isAdmin && (
            <Link
              to="/admin"
              className="block px-3 py-2 text-sm font-medium tracking-widest text-primary hover:bg-secondary/50 rounded-md"
              onClick={() => setMobileMenuOpen(false)}
            >
              + ADD COURSE
            </Link>
          )}

          {/* Auth Section */}
          {!isSignedIn ? (
            <Link
              to="/sign-in"
              className="block px-3 py-2 text-sm font-medium tracking-widest text-primary hover:bg-secondary/50 rounded-md"
              onClick={() => setMobileMenuOpen(false)}
            >
              SIGN IN
            </Link>
          ) : (
            <div className="px-3 py-2">
              <p className="text-sm text-muted-foreground">
                Welcome back, <span className="font-medium text-foreground">{userName}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
