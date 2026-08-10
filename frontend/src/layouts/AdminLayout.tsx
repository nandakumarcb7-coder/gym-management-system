import { useEffect, useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CreditCard,
  BarChart3,
  LogOut,
  Bell,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react';
import { Button } from '../components/ui/button';

export function AdminLayout() {
  const { token, logout, user } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/dashboard/notifications');
        if (response.data.success) {
          setNotifications(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch notifications', error);
      }
    };

    if (token) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000); // Refresh every minute
      const handleDataUpdate = () => fetchNotifications();
      window.addEventListener('gym-data-updated', handleDataUpdate);
      return () => {
        clearInterval(interval);
        window.removeEventListener('gym-data-updated', handleDataUpdate);
      };
    }
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Members', path: '/members', icon: Users },
    { name: 'Trainers', path: '/trainers', icon: Dumbbell },
    { name: 'Fees & Dues', path: '/fees', icon: CreditCard },
    // { name: 'Supplements', path: '/supplements', icon: Package },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
  ];

  const renderNotifications = (alignRight: boolean = true) => (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative text-muted-foreground hover:text-foreground hover:bg-muted/60"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <Bell className="h-5 w-5" />
        {notifications.length > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-destructive rounded-full ring-2 ring-background" />
        )}
      </Button>

      <AnimatePresence>
        {showNotifications && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setShowNotifications(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={`absolute ${alignRight ? 'right-0' : 'left-0 sm:right-0 sm:left-auto'} mt-2 w-80 bg-card border border-border/60 rounded-xl shadow-xl z-40 overflow-hidden`}
            >
              <div className="p-4 border-b bg-muted/30">
                <h3 className="font-bold text-sm">Notifications</h3>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-20 text-success" />
                    <p className="text-sm">No new reminders</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="p-4 border-b hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-medium">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">Due: {new Date(notif.dueDate).toLocaleDateString()}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden h-16 border-b bg-[#0F766E] flex items-center justify-between px-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="mr-2 text-white/80 hover:text-white hover:bg-white/10" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="h-6 w-6" />
          </Button>
          <Dumbbell className="h-6 w-6 text-white mr-2" />
          <h1 className="font-bold text-lg text-white tracking-tight">GYM ADMIN</h1>
        </div>
        <div className="text-white">
          {renderNotifications(true)}
        </div>
      </header>

      {/* Mobile Drawer (Sidebar Overlay) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-30 md:hidden"
            />
            {/* Drawer Content */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-[#0F766E] to-[#115E59] flex flex-col z-40 md:hidden shadow-2xl"
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
                <div className="flex items-center">
                  <Dumbbell className="h-6 w-6 text-white mr-2" />
                  <h1 className="font-bold text-lg text-white tracking-tight">GYM ADMIN</h1>
                </div>
                <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10" onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <Link key={item.path} to={item.path} onClick={() => setIsMobileMenuOpen(false)} className="relative block group rounded-lg">
                      {isActive && (
                        <motion.div
                          layoutId="activeNavMobile"
                          className="absolute inset-0 bg-white/15 border border-white/10 rounded-lg"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <motion.div
                        className={`relative z-10 flex items-center px-4 py-3 rounded-lg transition-colors ${isActive
                          ? 'text-white font-semibold'
                          : 'text-white/65 group-hover:text-white group-hover:bg-white/8'
                          }`}
                        whileHover={{ x: 4 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      >
                        <motion.span
                          className="flex items-center mr-3"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        >
                          <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : ''}`} />
                        </motion.span>
                        {item.name}
                      </motion.div>
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/10">
                <div className="mb-4 px-4">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-white/50 truncate">{user?.email}</p>
                </div>
                <Button variant="ghost" className="w-full justify-start border border-white/20 bg-white/10 text-white hover:bg-red-500/20 hover:border-red-400/40 hover:text-white transition-all shadow-none" onClick={() => { logout(); setIsMobileMenuOpen(false); }}>
                  <LogOut className="h-4 w-4 mr-2 text-white" />
                  Logout
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:flex w-64 bg-gradient-to-b from-[#0F766E] to-[#115E59] flex-col flex-shrink-0 z-20 sticky top-0 h-screen shadow-lg">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Dumbbell className="h-6 w-6 text-white mr-2" />
          <h1 className="font-bold text-lg text-white tracking-tight">GYM ADMIN</h1>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path} className="relative block group rounded-lg">
                {isActive && (
                  <motion.div
                    layoutId="activeNavDesktop"
                    className="absolute inset-0 bg-white/15 border border-white/10 rounded-lg"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.div
                  className={`relative z-10 flex items-center px-4 py-3 rounded-lg transition-colors ${isActive
                    ? 'text-white font-semibold'
                    : 'text-white/65 group-hover:text-white group-hover:bg-white/8'
                    }`}
                  whileHover={{ x: 4 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <motion.span
                    className="flex items-center mr-3"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  >
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : ''}`} />
                  </motion.span>
                  {item.name}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="mb-4 px-4">
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-white/50 truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" className="w-full justify-start border border-white/20 bg-white/10 text-white hover:bg-red-500/20 hover:border-red-400/40 hover:text-white transition-all shadow-none" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2 text-white" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Desktop Header */}
        <header className="hidden md:flex h-16 border-b bg-card items-center justify-end px-8 z-10 shadow-sm">
          {renderNotifications(true)}
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-background">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
