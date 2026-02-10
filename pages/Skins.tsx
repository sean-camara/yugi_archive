import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { MockApi } from '../services/mockApi';
import { Skin } from '../types';
import { Card, Button, Badge } from '../components/Components';
import { useStore } from '../store/useStore';

export const Skins = () => {
  const navigate = useNavigate();
  const { user, refreshCart } = useStore();
  const [skins, setSkins] = useState<Skin[]>([]);
  const [ownedIds, setOwnedIds] = useState<string[]>([]);
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sort, setSort] = useState<'newest'|'price_asc'|'price_desc'|'rated'>('newest');
  
  useEffect(() => {
    const init = async () => {
      const data = await MockApi.getSkins();
      setSkins(data.filter(s => s.status === 'published'));
      if (user) {
        const orders = await MockApi.getOrders(user.id);
        const owned = orders.flatMap(o => o.items.map(i => i.skinId));
        setOwnedIds(owned);
      }
    };
    init();
  }, [user]);

  const allCategories = useMemo(() => {
    const cats = new Set<string>(['All']);
    skins.forEach(s => s.categories.forEach(c => cats.add(c)));
    return Array.from(cats);
  }, [skins]);

  const filteredSkins = useMemo(() => {
    let result = skins.filter(s => 
      s.title.toLowerCase().includes(search.toLowerCase()) &&
      (selectedCategory === 'All' || s.categories.includes(selectedCategory))
    );

    switch(sort) {
      case 'newest': result.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break;
      case 'price_asc': result.sort((a,b) => a.price - b.price); break;
      case 'price_desc': result.sort((a,b) => b.price - a.price); break;
      case 'rated': result.sort((a,b) => b.rating - a.rating); break;
    }
    return result;
  }, [skins, search, selectedCategory, sort]);

  const handleAddToCart = async (e: React.MouseEvent, skinId: string) => {
    e.stopPropagation();
    if (!user) return navigate('/auth');
    await MockApi.addToCart(user.id, skinId);
    await refreshCart(user.id);
    alert('Added to cart!');
  };

  return (
    <div>
      <div className="mb-8 space-y-6">
        <div className="flex flex-col md:flex-row gap-6 justify-between items-end border-b-2 border-black dark:border-white pb-6">
          <div>
            <h1 className="text-4xl font-bold pixel-font uppercase mb-1">Database_Query</h1>
            <p className="text-xs font-mono text-gray-500">SEARCHING {skins.length} ENTRIES...</p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-1 w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                type="text" 
                placeholder="KEYWORDS..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-black border-2 border-gray-300 dark:border-gray-700 rounded-none focus:border-primary-500 outline-none font-mono text-sm uppercase placeholder:text-gray-500"
                />
            </div>
            <div className="w-full md:w-40">
                <select value={sort} onChange={(e:any) => setSort(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-black border-2 border-gray-300 dark:border-gray-700 rounded-none cursor-pointer hover:border-primary-500 transition-colors font-mono text-sm uppercase">
                    <option value="newest">SORT: Newest</option>
                    <option value="price_asc">SORT: $ Low-High</option>
                    <option value="price_desc">SORT: $ High-Low</option>
                    <option value="rated">SORT: Top Rated</option>
                </select>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {allCategories.map(cat => (
             <button
               key={cat}
               onClick={() => setSelectedCategory(cat)}
               className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all border ${selectedCategory === cat ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white' : 'bg-transparent text-gray-500 border-gray-300 dark:border-gray-700 hover:border-primary-500 hover:text-primary-500'}`}
             >
               {cat}
             </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredSkins.map(skin => {
          const isOwned = ownedIds.includes(skin.id);
          return (
            <div key={skin.id} className="group cursor-pointer bg-white dark:bg-dark-card border-2 border-transparent hover:border-primary-500 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all duration-200" onClick={() => navigate(`/skins/${skin.id}`)}>
               <div className="bg-gray-100 dark:bg-gray-800 relative overflow-hidden h-48 border-b-2 border-gray-100 dark:border-gray-800">
                 <img src={skin.thumbnailBase64} alt={skin.title} className="w-full h-full object-cover rendering-pixelated group-hover:scale-110 transition-transform duration-500 ease-out" />
                 <div className="absolute top-2 right-2 flex flex-col gap-1">
                   {skin.categories.slice(0, 1).map(c => <span key={c} className="bg-black text-white text-[9px] px-1 py-0.5 font-bold uppercase">{c}</span>)}
                 </div>
                 {isOwned && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold uppercase tracking-widest border-4 border-double border-white/20 m-2">Acquired</div>}
               </div>
               
               <div className="p-3">
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-sm uppercase truncate pr-2 group-hover:text-primary-500 transition-colors">{skin.title}</h3>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-gray-500">
                      <span>★</span> {skin.rating.toFixed(1)}
                    </div>
                 </div>
                 
                 <div className="flex items-center justify-between mt-4">
                   <span className="font-bold text-lg font-mono">${skin.price.toFixed(2)}</span>
                   {isOwned ? (
                     <span className="text-[10px] uppercase font-bold text-green-500">In_Library</span>
                   ) : (
                     <button className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-bold uppercase px-3 py-1 hover:opacity-80 transition-opacity" onClick={(e) => handleAddToCart(e, skin.id)}>
                       Add +
                     </button>
                   )}
                 </div>
               </div>
            </div>
          );
        })}
      </div>
      
      {filteredSkins.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-500 font-mono text-sm uppercase">No_Data_Found matching parameters.</p>
          <Button variant="ghost" onClick={() => { setSearch(''); setSelectedCategory('All'); }} className="mt-4 text-xs">Reset_Filters</Button>
        </div>
      )}
    </div>
  );
};
