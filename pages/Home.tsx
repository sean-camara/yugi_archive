import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle, Share2, Send, Flame, TrendingUp, Sparkles, ArrowRight, ChevronRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { MockApi } from '../services/mockApi';
import { Skin, FeedComment } from '../types';
import { Button, Input, Card } from '../components/Components';
import { formatDistanceToNow } from 'date-fns';

const FeedItem: React.FC<{ skin: Skin }> = ({ skin }) => {
  const { user } = useStore();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(skin.stats.likesCount);
  const [comments, setComments] = useState<FeedComment[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const fetchMeta = async () => {
      if (user) {
        const likes = await MockApi.getLikes();
        setLiked(likes.some(l => l.skinId === skin.id && l.userId === user.id));
      }
      const comms = await MockApi.getFeedComments(skin.id);
      setComments(comms);
    };
    fetchMeta();
  }, [skin.id, user]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return navigate('/auth');
    const isNowLiked = await MockApi.toggleLike(skin.id, user.id);
    setLiked(isNowLiked);
    setLikesCount(prev => isNowLiked ? prev + 1 : prev - 1);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/auth');
    if (!newComment.trim()) return;

    const comm: FeedComment = {
      id: `c-${Date.now()}`,
      skinId: skin.id,
      userId: user.id,
      userFullName: user.fullName,
      comment: newComment,
      createdAt: new Date().toISOString(),
      hidden: false
    };

    await MockApi.addFeedComment(comm);
    setComments([...comments, comm]);
    setNewComment('');
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/#/skins/${skin.id}`);
    alert('Link copied to clipboard!');
  };

  return (
    <Card className="mb-6 !p-0 overflow-hidden border-2 border-gray-100 dark:border-gray-800 rounded-none shadow-sm hover:border-primary-500 dark:hover:border-primary-500 transition-colors group">
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-black">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black dark:bg-white border border-gray-200 flex items-center justify-center">
                <span className="text-white dark:text-black font-bold text-xs">YA</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xs uppercase tracking-wider">Yugi's Archive</span>
              <span className="text-[10px] text-gray-500 font-mono uppercase">{formatDistanceToNow(new Date(skin.createdAt))} ago • SYSTEM_POST</span>
            </div>
        </div>
        <div className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-[10px] font-mono rounded-sm text-gray-500">
           ID: {skin.id}
        </div>
      </div>
      
      {/* Image - reduced height to 16:9 ratio instead of square */}
      <div className="cursor-pointer bg-gray-100 dark:bg-gray-900 relative overflow-hidden aspect-video border-b border-gray-100 dark:border-gray-800" onClick={() => navigate(`/skins/${skin.id}`)}>
         <img src={skin.thumbnailBase64} alt={skin.title} className="w-full h-full object-cover rendering-pixelated group-hover:scale-105 transition-transform duration-700 ease-in-out" />
         
         {/* Overlay UI */}
         <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md text-white px-3 py-1 text-sm font-bold font-mono border border-white/20 shadow-lg">
           ${skin.price.toFixed(2)}
         </div>
         
         <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white text-xs font-mono">CLICK TO VIEW DETAILS_</p>
         </div>
      </div>

      {/* Content */}
      <div className="p-4 bg-white dark:bg-dark-card relative">
        <div className="flex justify-between items-start mb-2">
            <div>
                 <h4 className="font-bold text-lg leading-tight uppercase tracking-tight">{skin.title}</h4>
                 <div className="flex gap-2 mt-1">
                    {skin.categories.slice(0, 3).map(c => (
                        <span key={c} className="text-[10px] font-bold text-gray-400 uppercase">#{c}</span>
                    ))}
                 </div>
            </div>
            <div className="flex items-center gap-4">
                <button 
                onClick={handleLike}
                className={`flex items-center gap-1.5 text-xs font-bold uppercase transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded-sm ${liked ? 'text-red-500' : 'text-gray-500'}`}
                >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                {likesCount}
                </button>
                <button 
                onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
                className="flex items-center gap-1.5 text-xs font-bold uppercase text-gray-500 hover:text-blue-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded-sm"
                >
                <MessageCircle className="w-4 h-4" />
                {comments.length}
                </button>
                <button onClick={handleShare} className="text-gray-400 hover:text-primary-500 hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded-sm">
                <Share2 className="w-4 h-4" />
                </button>
            </div>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 font-medium mb-4">{skin.description}</p>

        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-black/20 -mx-4 px-4 pb-2">
            <div className="space-y-3 mb-4 max-h-40 overflow-y-auto pt-2 custom-scrollbar">
              {comments.length === 0 ? <p className="text-xs text-gray-400 font-mono">No comments yet.</p> : comments.map(c => (
                <div key={c.id} className="text-sm flex gap-2">
                  <span className="font-bold text-primary-600 dark:text-primary-400 text-xs uppercase min-w-fit">{c.userFullName}:</span>
                  <span className="text-gray-700 dark:text-gray-300">{c.comment}</span>
                </div>
              ))}
            </div>
            {user && (
              <form onSubmit={handleComment} className="flex gap-2 items-center border border-gray-200 dark:border-gray-700 p-1 bg-white dark:bg-black">
                <input 
                  type="text" 
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Add a comment..." 
                  className="flex-1 bg-transparent border-none outline-none text-sm px-2 text-gray-900 dark:text-white"
                />
                <button type="submit" className="text-white bg-black dark:bg-white dark:text-black p-1.5 hover:opacity-80 disabled:opacity-50" disabled={!newComment}>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <div className="relative overflow-hidden bg-black text-white mb-10 border-2 border-primary-500 shadow-[8px_8px_0px_0px_rgba(16,185,129,0.3)]">
      {/* Abstract Grid Background */}
      <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/90 to-transparent z-0"></div>
      
      <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 text-center md:text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-500/10 border border-primary-500 text-primary-400 text-[10px] font-bold uppercase tracking-widest mb-2">
            <span className="w-2 h-2 bg-primary-500 animate-pulse"></span>
            System Status: Online
          </div>
          <h1 className="text-5xl md:text-7xl font-bold pixel-font leading-none uppercase tracking-tighter">
            Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">Soul</span><br/>
            Container
          </h1>
          <p className="text-gray-400 max-w-lg text-lg font-light leading-relaxed">
            Acquire premium aesthetic modifications for your digital avatar. <br/>
            <span className="font-mono text-xs text-primary-500">v.2.0.4 LOADED_</span>
          </p>
          <div className="flex gap-4 justify-center md:justify-start pt-4">
            <Button onClick={() => navigate('/skins')} variant="primary" className="px-8 py-4 text-sm font-bold shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] text-black">
              INITIATE_BROWSE
            </Button>
            <Button onClick={() => navigate('/auth')} variant="ghost" className="text-white hover:bg-white/10 border border-white/20 font-mono text-xs">
              [ LOGIN_USER ]
            </Button>
          </div>
        </div>
        
        {/* Visual Decoration */}
        <div className="flex-1 hidden md:flex justify-center relative">
           <div className="w-64 h-64 border-2 border-primary-500 relative animate-pulse">
              <div className="absolute top-0 left-0 w-2 h-2 bg-primary-500"></div>
              <div className="absolute top-0 right-0 w-2 h-2 bg-primary-500"></div>
              <div className="absolute bottom-0 left-0 w-2 h-2 bg-primary-500"></div>
              <div className="absolute bottom-0 right-0 w-2 h-2 bg-primary-500"></div>
              <div className="absolute inset-4 border border-dashed border-gray-700 flex items-center justify-center">
                 <Zap size={64} className="text-primary-500" strokeWidth={1} />
              </div>
           </div>
           <div className="absolute -bottom-4 -right-4 w-32 h-12 bg-black border border-gray-800 flex items-center justify-center font-mono text-xs text-primary-500">
             Rendering...
           </div>
        </div>
      </div>
    </div>
  );
};

const TrendingSidebar = ({ skins }: { skins: Skin[] }) => {
  const navigate = useNavigate();
  const topSkins = [...skins].sort((a,b) => b.stats.likesCount - a.stats.likesCount).slice(0, 5);

  return (
    <div className="space-y-8 sticky top-24">
      <div>
        <div className="flex items-center justify-between mb-4 border-b-2 border-black dark:border-white pb-1">
          <h3 className="font-bold text-lg pixel-font uppercase">Top_Charts</h3>
          <TrendingUp size={16} />
        </div>
        <div className="space-y-1">
          {topSkins.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 group cursor-pointer hover:bg-white dark:hover:bg-gray-800 p-2 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700" onClick={() => navigate(`/skins/${s.id}`)}>
              <div className="font-mono font-bold text-xl text-gray-300 dark:text-gray-700 w-6 group-hover:text-primary-500">0{i+1}</div>
              <img src={s.thumbnailBase64} alt={s.title} className="w-10 h-10 bg-gray-200 object-cover rendering-pixelated grayscale group-hover:grayscale-0 transition-all" />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs uppercase truncate">{s.title}</h4>
                <div className="flex items-center text-[10px] text-gray-500 gap-3 font-mono">
                  <span>${s.price}</span>
                  <span className="flex items-center gap-1"><Heart size={8} /> {s.stats.likesCount}</span>
                </div>
              </div>
              <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-primary-500" />
            </div>
          ))}
        </div>
        <Button variant="ghost" className="w-full mt-4 text-[10px] uppercase font-bold border border-dashed border-gray-300 dark:border-gray-700" onClick={() => navigate('/skins')}>View Full Index</Button>
      </div>

      <div className="bg-primary-500 p-1">
        <div className="border border-black p-4 bg-primary-500 text-black">
            <div className="flex items-center gap-2 mb-2 font-bold uppercase text-xs">
            <Flame size={14} /> Flash_Sale_Active
            </div>
            <h4 className="font-bold text-2xl mb-1 pixel-font">50% OFF</h4>
            <p className="text-xs mb-4 font-mono leading-tight">Cyber_Punk collection prices slashed for limited time.</p>
            <Button className="w-full bg-black text-white border-none hover:bg-gray-900 shadow-none text-xs" onClick={() => navigate('/skins')}>ACCESS_DEAL</Button>
        </div>
      </div>
    </div>
  );
};

export const Home = () => {
  const [skins, setSkins] = useState<Skin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MockApi.initialize();
    MockApi.getSkins().then(data => {
      setSkins(data.filter(s => s.status === 'published').reverse()); // Newest first
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Main Content Area */}
      <div className="lg:col-span-8 xl:col-span-8">
        <HeroSection />
        
        <div className="flex items-center justify-between mb-8 border-b-4 border-gray-200 dark:border-gray-800 pb-2">
          <h2 className="text-2xl font-bold pixel-font flex items-center gap-2 uppercase">
            <span className="w-3 h-3 bg-primary-500"></span>
            Global_Feed
          </h2>
          <div className="flex gap-4 text-xs font-bold uppercase tracking-wide">
             <span className="text-primary-500 cursor-pointer underline decoration-2 decoration-primary-500 underline-offset-4">All_Posts</span>
             <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer">Followed</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {skins.slice(0, 10).map(skin => (
            <FeedItem key={skin.id} skin={skin} />
          ))}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block lg:col-span-4 xl:col-span-4 pl-4 border-l dark:border-gray-800">
        <TrendingSidebar skins={skins} />
      </div>
    </div>
  );
};
