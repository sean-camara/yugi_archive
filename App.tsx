import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Skins } from './pages/Skins';
import { SkinDetail } from './pages/SkinDetail';
import { Auth } from './pages/Auth';
import { Cart, Checkout } from './pages/CartCheckout';
import { Library, Profile } from './pages/LibraryProfile';
import { Admin } from './pages/Admin';
import { useStore } from './store/useStore';

const PrivateRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user } = useStore();
  return user ? <>{children}</> : <Navigate to="/auth" />;
};

const AdminRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user } = useStore();
  if (user && (user.role === 'admin' || user.role === 'super_admin')) {
    return <>{children}</>;
  }
  return <Navigate to="/" />;
};

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="skins" element={<Skins />} />
          <Route path="skins/:id" element={<SkinDetail />} />
          <Route path="auth" element={<Auth />} />
          
          <Route path="cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="library" element={<PrivateRoute><Library /></PrivateRoute>} />
          <Route path="profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          
          <Route path="admin" element={<AdminRoute><Admin /></AdminRoute>} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;