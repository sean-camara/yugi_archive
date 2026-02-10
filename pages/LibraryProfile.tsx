import React, { useEffect, useState } from 'react';
import { Download, Search, User as UserIcon, Settings, Shield, Bell, Lock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { MockApi } from '../services/mockApi';
import { Order, User } from '../types';
import { Card, Button, Input } from '../components/Components';
import { format } from 'date-fns';

export const Library = () => {
  const { user } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) MockApi.getOrders(user.id).then(setOrders);
  }, [user]);

  const allItems = orders.flatMap(o => o.items.map(i => ({ ...i, purchasedAt: o.createdAt, orderId: o.id })));
  const filtered = allItems.filter(i => i.title.toLowerCase().includes(search.toLowerCase()));

  const handleDownload = (title: string) => {
    const blob = new Blob(["Mock skin file content"], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 pixel-font">My Library</h1>
      
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded mb-6 flex items-start gap-3">
        <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-full text-blue-600 dark:text-blue-300 font-bold">i</div>
        <div>
          <h4 className="font-bold text-blue-800 dark:text-blue-200">How to use</h4>
          <p className="text-sm text-blue-700 dark:text-blue-300">Download the .png file, then upload it to your Minecraft profile on minecraft.net.</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input 
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search owned skins..." 
          className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-card rounded outline-none focus:border-primary-500"
        />
      </div>

      {filtered.length === 0 ? <p className="text-center py-10 text-gray-500">No skins found.</p> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           {filtered.map((item, idx) => (
             <Card key={`${item.skinId}-${idx}`} className="flex flex-col gap-3">
               <div className="flex items-center gap-3">
                 <img src={item.thumbnail} alt={item.title} className="w-16 h-16 bg-gray-200 object-cover rounded rendering-pixelated"/>
                 <div className="flex-1 min-w-0">
                   <h3 className="font-bold truncate text-sm">{item.title}</h3>
                   <p className="text-xs text-gray-500">Purchased: {format(new Date(item.purchasedAt), 'MMM dd, yyyy')}</p>
                 </div>
               </div>
               <Button variant="secondary" onClick={() => handleDownload(item.title)} className="w-full text-xs py-2 flex items-center justify-center gap-2">
                 <Download size={14} /> Download
               </Button>
             </Card>
           ))}
        </div>
      )}
    </div>
  );
};

export const Profile = () => {
  const { user, toggleTheme, theme, login } = useStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({ fullName: user?.fullName || '', password: '', newPassword: '' });

  if (!user) return null;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await MockApi.updateProfile(user.id, { fullName: formData.fullName });
    login(updated); // Update store
    alert('Profile updated');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const updated = await MockApi.updateProfile(user.id, { avatarBase64: base64 });
        login(updated);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
       <Card className="w-full md:w-64 h-fit p-0 overflow-hidden">
          <div className="bg-gradient-to-br from-primary-500 to-green-700 h-24 relative">
             <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                <div className="w-20 h-20 rounded-full border-4 border-white dark:border-dark-card overflow-hidden bg-gray-200">
                  {user.avatarBase64 ? <img src={user.avatarBase64} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-gray-500">{user.fullName[0]}</div>}
                </div>
             </div>
          </div>
          <div className="pt-12 pb-4 text-center border-b dark:border-gray-700">
             <h2 className="font-bold text-lg">{user.fullName}</h2>
             <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
          <div className="flex flex-col">
            {[{id: 'profile', icon: UserIcon, label: 'Profile'}, {id: 'security', icon: Shield, label: 'Security'}, {id: 'prefs', icon: Settings, label: 'Preferences'}].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${activeTab === tab.id ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 border-l-4 border-primary-500' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </div>
       </Card>

       <div className="flex-1">
          {activeTab === 'profile' && (
             <Card>
               <h3 className="font-bold mb-4">Edit Profile</h3>
               <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <Input label="Full Name" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                  <div>
                    <label className="block text-sm font-medium mb-1">Avatar</label>
                    <input type="file" onChange={handlePhotoUpload} className="text-sm" />
                  </div>
                  <Button type="submit">Save Changes</Button>
               </form>
             </Card>
          )}

          {activeTab === 'security' && (
             <Card>
               <h3 className="font-bold mb-4">Security</h3>
               <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Mock Password Changed'); }}>
                  <Input type="password" label="Current Password" />
                  <Input type="password" label="New Password" />
                  <Input type="password" label="Confirm New Password" />
                  <Button type="submit">Update Password</Button>
               </form>
             </Card>
          )}

          {activeTab === 'prefs' && (
             <Card>
               <h3 className="font-bold mb-4">Preferences</h3>
               <div className="flex items-center justify-between py-2 border-b dark:border-gray-700">
                 <span>Dark Mode</span>
                 <button 
                   onClick={toggleTheme}
                   className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-primary-500' : 'bg-gray-300'}`}
                 >
                   <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${theme === 'dark' ? 'translate-x-6' : ''}`} />
                 </button>
               </div>
               <div className="flex items-center justify-between py-2 border-b dark:border-gray-700">
                 <span>Reduced Motion</span>
                 <input type="checkbox" className="toggle" />
               </div>
             </Card>
          )}
       </div>
    </div>
  );
};
