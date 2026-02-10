import React, { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Shirt, Library, ShoppingCart, User as UserIcon, LogOut, Settings, LayoutDashboard, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button } from './Components';

const DesktopNav = () => {
  const { user, logout, cartCount } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/auth');
    }
  };

  return (
    <nav className="hidden md:flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-md sticky top-0 z-40 border-b-2 border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-3 cursor-pointer group select-none" onClick={() => navigate('/')}>
        <div className="relative">
           <div className="absolute -inset-1 bg-primary-500 rounded-sm blur opacity-20 group-hover:opacity-100 transition duration-200 animate-pulse"></div>
           <div className="relative w-10 h-10 bg-black flex items-center justify-center border-2 border-primary-500 shadow-[2px_2px_0px_0px_rgba(16,185,129,1)]">
             <Zap size={20} className="text-white fill-primary-500" />
           </div>
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-2xl font-bold pixel-font uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 dark:from-white dark:via-gray-400 dark:to-white group-hover:from-primary-400 group-hover:to-purple-500 transition-all">
            Yugi's
          </span>
          <span className="text-[10px] font-mono tracking-[0.3em] font-bold text-gray-400 dark:text-gray-500 group-hover:text-primary-500 uppercase">
            Archive_Sys.v1
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="flex items-center bg-gray-100 dark:bg-gray-800/50 rounded-full px-1 py-1 border border-gray-200 dark:border-gray-700">
            <NavLink to="/" className={({ isActive }) => `px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-all ${isActive ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Home</NavLink>
            <NavLink to="/skins" className={({ isActive }) => `px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-all ${isActive ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Skins</NavLink>
            {user && <NavLink to="/library" className={({ isActive }) => `px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-all ${isActive ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Library</NavLink>}
        </div>

        <div className="flex items-center gap-6">
            <NavLink to="/cart" className={({ isActive }) => `relative group ${isActive ? 'text-primary-500' : 'text-gray-500 dark:text-gray-400'}`}>
              <ShoppingCart size={20} className="group-hover:scale-110 transition-transform" />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-primary-500 text-black font-bold text-[10px] w-4 h-4 flex items-center justify-center border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">{cartCount}</span>}
            </NavLink>
            
            {user ? (
              <div className="relative group z-50">
                <div className="flex items-center gap-3 cursor-pointer pl-4 border-l dark:border-gray-700">
                  <div className="text-right hidden lg:block">
                     <p className="text-xs font-bold uppercase truncate max-w-[100px]">{user.fullName}</p>
                     <p className="text-[10px] text-primary-500 font-mono">ONLINE</p>
                  </div>
                   {user.avatarBase64 ? (
                     <img src={user.avatarBase64} alt="avatar" className="w-9 h-9 border-2 border-gray-200 dark:border-gray-700 group-hover:border-primary-500 transition-colors" />
                   ) : (
                     <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-sm font-bold border-2 border-primary-500">
                       {user.fullName.substring(0, 1).toUpperCase()}
                     </div>
                   )}
                </div>
                <div className="absolute right-0 mt-4 w-56 bg-white dark:bg-dark-bg border-2 border-gray-200 dark:border-gray-700 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] hidden group-hover:block p-1">
                  <div className="px-4 py-3 border-b-2 border-gray-100 dark:border-gray-800 mb-1">
                    <p className="text-sm font-bold truncate">{user.fullName}</p>
                    <p className="text-xs text-gray-500 truncate font-mono">{user.email}</p>
                  </div>
                  <NavLink to="/profile" className="block px-4 py-2 text-sm font-bold hover:bg-primary-500 hover:text-white transition-colors">PROFILE_SETTINGS</NavLink>
                  {(user.role === 'admin' || user.role === 'super_admin') && (
                    <NavLink to="/admin" className="block px-4 py-2 text-sm font-bold hover:bg-primary-500 hover:text-white transition-colors text-primary-600 dark:text-primary-400">ADMIN_PANEL</NavLink>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm font-bold hover:bg-red-500 hover:text-white transition-colors text-red-500">LOGOUT</button>
                </div>
              </div>
            ) : (
              <NavLink to="/auth">
                <Button variant="primary" className="text-xs font-bold uppercase tracking-wider py-2 px-6">Login_sys</Button>
              </NavLink>
            )}
        </div>
      </div>
    </nav>
  );
};

const MobileNav = () => {
  const { user, cartCount } = useStore();
  const activeClass = "flex flex-col items-center text-primary-500";
  const inactiveClass = "flex flex-col items-center text-gray-400 hover:text-gray-200";

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-card border-t-2 dark:border-gray-700 py-3 px-6 flex justify-between z-50 safe-area-pb shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
      <NavLink to="/" className={({ isActive }) => isActive ? activeClass : inactiveClass}>
        <Home size={22} strokeWidth={2.5} />
      </NavLink>
      <NavLink to="/skins" className={({ isActive }) => isActive ? activeClass : inactiveClass}>
        <Shirt size={22} strokeWidth={2.5} />
      </NavLink>
      {user && (
        <NavLink to="/library" className={({ isActive }) => isActive ? activeClass : inactiveClass}>
          <Library size={22} strokeWidth={2.5} />
        </NavLink>
      )}
      <NavLink to="/cart" className={({ isActive }) => isActive ? activeClass : inactiveClass}>
        <div className="relative">
          <ShoppingCart size={22} strokeWidth={2.5} />
          {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-primary-500 text-black text-[9px] w-4 h-4 font-bold flex items-center justify-center border border-black">{cartCount}</span>}
        </div>
      </NavLink>
      <NavLink to={user ? "/profile" : "/auth"} className={({ isActive }) => isActive ? activeClass : inactiveClass}>
        <UserIcon size={22} strokeWidth={2.5} />
      </NavLink>
    </nav>
  );
};

export const Layout = () => {
  const { theme, user, refreshCart } = useStore();

  useEffect(() => {
    document.documentElement.className = theme;
    if (user) {
      refreshCart(user.id);
    }
  }, [theme, user, refreshCart]);

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-primary-500 selection:text-black">
      <DesktopNav />
      <main className="flex-1 pb-20 md:pb-0 container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  );
};