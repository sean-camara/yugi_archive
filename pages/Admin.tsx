import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { LayoutDashboard, ShoppingBag, Users, Shield, Plus, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { MockApi } from '../services/mockApi';
import { Order, User, Skin } from '../types';
import { Card, Button, Input, Modal, Badge } from '../components/Components';

export const Admin = () => {
  const { user } = useStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data
  const [stats, setStats] = useState({ revenue: 0, orders: 0, topSkins: [] as Skin[] });
  const [users, setUsers] = useState<User[]>([]);
  const [skins, setSkins] = useState<Skin[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isSkinModalOpen, setIsSkinModalOpen] = useState(false);
  
  // Forms
  const [editingSkin, setEditingSkin] = useState<Partial<Skin>>({});

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
      navigate('/');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    const allUsers = await MockApi.getAllUsers();
    const allSkins = await MockApi.getSkins();
    const allOrders = await MockApi.getOrders();
    
    setUsers(allUsers);
    setSkins(allSkins);
    setOrders(allOrders);

    const revenue = allOrders.reduce((sum, o) => sum + o.total, 0);
    const sortedSkins = [...allSkins].sort((a,b) => b.stats.purchasesCount - a.stats.purchasesCount).slice(0, 5);
    setStats({ revenue, orders: allOrders.length, topSkins: sortedSkins });
  };

  const handleSaveSkin = async () => {
    const newSkin: Skin = {
      id: editingSkin.id || `skin-${Date.now()}`,
      title: editingSkin.title || 'New Skin',
      description: editingSkin.description || '',
      price: Number(editingSkin.price) || 0,
      categories: editingSkin.categories || [],
      thumbnailBase64: editingSkin.thumbnailBase64 || 'https://picsum.photos/300',
      imagesBase64: editingSkin.imagesBase64 || ['https://picsum.photos/300'],
      status: editingSkin.status || 'draft',
      createdAt: editingSkin.createdAt || new Date().toISOString(),
      stats: editingSkin.stats || { likesCount: 0, purchasesCount: 0 },
      rating: editingSkin.rating || 0
    };
    await MockApi.saveSkin(newSkin);
    setIsSkinModalOpen(false);
    fetchData();
  };

  const toggleBan = async (u: User) => {
    await MockApi.updateUserStatus(u.id, { banned: !u.banned });
    fetchData();
  };

  const chartData = skins.map(s => ({ name: s.title.substring(0, 10), sales: s.stats.purchasesCount }));

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-screen">
      {/* Sidebar */}
      <Card className="w-full lg:w-64 h-fit p-4 space-y-2">
        <h2 className="font-bold text-xl px-2 mb-4">Admin Panel</h2>
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'skins', label: 'Skins', icon: ShoppingBag },
          { id: 'users', label: 'Users', icon: Users },
          ...(user?.role === 'super_admin' ? [{ id: 'admins', label: 'Admins', icon: Shield }] : [])
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <item.icon size={18} /> {item.label}
          </button>
        ))}
      </Card>

      {/* Content */}
      <div className="flex-1">
        {activeTab === 'overview' && (
          <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-primary-50 dark:bg-primary-900/10 border-primary-100">
                  <h3 className="text-gray-500 text-sm font-bold">Total Revenue</h3>
                  <p className="text-3xl font-bold text-primary-600">${stats.revenue.toFixed(2)}</p>
                </Card>
                <Card>
                  <h3 className="text-gray-500 text-sm font-bold">Total Orders</h3>
                  <p className="text-3xl font-bold">{stats.orders}</p>
                </Card>
                <Card>
                   <h3 className="text-gray-500 text-sm font-bold">Active Skins</h3>
                   <p className="text-3xl font-bold">{skins.length}</p>
                </Card>
             </div>
             
             <Card>
               <h3 className="font-bold mb-4">Sales by Skin</h3>
               <div className="h-64 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={chartData}>
                     <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                     <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                     <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
                     <Bar dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} />
                   </BarChart>
                 </ResponsiveContainer>
               </div>
             </Card>
          </div>
        )}

        {activeTab === 'skins' && (
          <Card>
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-lg">Manage Skins</h3>
               <Button onClick={() => { setEditingSkin({}); setIsSkinModalOpen(true); }} className="text-sm"><Plus size={14} className="mr-1"/> New Skin</Button>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-gray-100 dark:bg-gray-800 text-xs uppercase">
                   <tr>
                     <th className="px-4 py-3">Title</th>
                     <th className="px-4 py-3">Price</th>
                     <th className="px-4 py-3">Status</th>
                     <th className="px-4 py-3">Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {skins.map(s => (
                     <tr key={s.id} className="border-b dark:border-gray-700">
                       <td className="px-4 py-3 font-medium">{s.title}</td>
                       <td className="px-4 py-3">${s.price}</td>
                       <td className="px-4 py-3"><Badge variant={s.status === 'published' ? 'success' : 'default'}>{s.status}</Badge></td>
                       <td className="px-4 py-3">
                         <button onClick={() => { setEditingSkin(s); setIsSkinModalOpen(true); }} className="text-primary-500 hover:underline mr-2">Edit</button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          </Card>
        )}

        {activeTab === 'users' && (
          <Card>
             <h3 className="font-bold text-lg mb-4">User Management</h3>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-gray-100 dark:bg-gray-800 text-xs uppercase">
                   <tr>
                     <th className="px-4 py-3">User</th>
                     <th className="px-4 py-3">Role</th>
                     <th className="px-4 py-3">Status</th>
                     <th className="px-4 py-3">Action</th>
                   </tr>
                 </thead>
                 <tbody>
                   {users.map(u => (
                     <tr key={u.id} className="border-b dark:border-gray-700">
                       <td className="px-4 py-3">
                         <div className="font-bold">{u.fullName}</div>
                         <div className="text-xs text-gray-500">{u.email}</div>
                       </td>
                       <td className="px-4 py-3 capitalize">{u.role}</td>
                       <td className="px-4 py-3">
                         {u.banned && <Badge variant="warning">Banned</Badge>}
                         {!u.banned && <Badge variant="success">Active</Badge>}
                       </td>
                       <td className="px-4 py-3">
                         {u.role === 'customer' && (
                           <Button variant={u.banned ? 'primary' : 'danger'} className="text-xs py-1 px-2" onClick={() => toggleBan(u)}>
                             {u.banned ? 'Unban' : 'Ban'}
                           </Button>
                         )}
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </Card>
        )}
      </div>

      {/* Skin Modal */}
      <Modal isOpen={isSkinModalOpen} onClose={() => setIsSkinModalOpen(false)} title="Edit Skin">
        <div className="space-y-4">
          <Input label="Title" value={editingSkin.title || ''} onChange={e => setEditingSkin({...editingSkin, title: e.target.value})} />
          <Input label="Description" value={editingSkin.description || ''} onChange={e => setEditingSkin({...editingSkin, description: e.target.value})} />
          <Input label="Price" type="number" value={editingSkin.price || ''} onChange={e => setEditingSkin({...editingSkin, price: parseFloat(e.target.value)})} />
          <Input label="Categories (comma sep)" value={editingSkin.categories?.join(', ') || ''} onChange={e => setEditingSkin({...editingSkin, categories: e.target.value.split(',').map(s => s.trim())})} />
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select 
              value={editingSkin.status || 'draft'} 
              onChange={e => setEditingSkin({...editingSkin, status: e.target.value as any})}
              className="w-full p-2 border dark:border-gray-600 bg-white dark:bg-dark-card"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <Button onClick={handleSaveSkin} className="w-full">Save Skin</Button>
        </div>
      </Modal>
    </div>
  );
};