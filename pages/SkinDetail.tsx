import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockApi } from '../services/mockApi';
import { Skin, Review } from '../types';
import { Button, Card } from '../components/Components';
import { useStore } from '../store/useStore';
import { Star } from 'lucide-react';

export const SkinDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCart } = useStore();
  const [skin, setSkin] = useState<Skin | undefined>();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isOwned, setIsOwned] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  
  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const s = await MockApi.getSkinById(id);
      if (!s) return navigate('/skins');
      setSkin(s);
      
      const r = await MockApi.getReviews(id);
      setReviews(r);

      if (user) {
        const owned = await MockApi.hasPurchased(user.id, id);
        setIsOwned(owned);
      }
    };
    load();
  }, [id, user, navigate]);

  const handleBuy = async () => {
    if (!user) return navigate('/auth');
    if (!skin) return;
    await MockApi.addToCart(user.id, skin.id);
    await refreshCart(user.id);
    alert('Added to cart!');
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !skin) return;
    
    await MockApi.addReview({
      id: `rev-${Date.now()}`,
      skinId: skin.id,
      userId: user.id,
      userFullName: user.fullName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      hidden: false
    });
    
    // Reload reviews
    const r = await MockApi.getReviews(skin.id);
    setReviews(r);
    setComment('');
  };

  if (!skin) return <div>Loading...</div>;

  const images = [skin.thumbnailBase64, ...skin.imagesBase64];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Left: Gallery */}
      <div className="space-y-4">
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
           <img src={images[activeImage]} className="w-full h-full object-contain rendering-pixelated" alt="Main" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
           {images.map((img, i) => (
             <div 
               key={i} 
               onClick={() => setActiveImage(i)}
               className={`w-20 h-20 flex-shrink-0 cursor-pointer border-2 rounded-md overflow-hidden ${activeImage === i ? 'border-primary-500' : 'border-transparent'}`}
             >
               <img src={img} className="w-full h-full object-cover rendering-pixelated" alt="Thumb" />
             </div>
           ))}
        </div>
      </div>

      {/* Right: Info */}
      <div className="space-y-6">
         <div>
            <h1 className="text-3xl font-bold mb-2 pixel-font">{skin.title}</h1>
            <div className="flex items-center gap-2 mb-4">
               <span className="text-yellow-500 font-bold flex items-center">
                 <Star className="w-4 h-4 fill-current mr-1"/> {skin.rating.toFixed(1)}
               </span>
               <span className="text-gray-400">|</span>
               <span className="text-gray-500 text-sm">{skin.stats.purchasesCount} bought</span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{skin.description}</p>
         </div>

         <div className="flex flex-wrap gap-2">
           {skin.categories.map(c => <span key={c} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-xs rounded-full">{c}</span>)}
         </div>

         <div className="py-6 border-t border-b dark:border-gray-700 flex items-center justify-between">
            <span className="text-3xl font-bold text-primary-500">${skin.price.toFixed(2)}</span>
            {isOwned ? (
               <Button onClick={() => navigate('/library')} variant="secondary" className="bg-green-600 hover:bg-green-700 border-green-700">Owned - Go to Library</Button>
            ) : (
               <Button onClick={handleBuy} className="px-8 py-3 text-lg">Add to Cart</Button>
            )}
         </div>

         {/* Reviews */}
         <div>
            <h3 className="font-bold text-lg mb-4">Reviews ({reviews.length})</h3>
            
            {isOwned && (
              <form onSubmit={submitReview} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded border dark:border-gray-700">
                 <h4 className="font-bold text-sm mb-2">Write a Review</h4>
                 <div className="flex gap-1 mb-2">
                   {[1,2,3,4,5].map(star => (
                     <Star 
                       key={star} 
                       className={`w-5 h-5 cursor-pointer ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                       onClick={() => setRating(star)}
                     />
                   ))}
                 </div>
                 <textarea 
                   className="w-full p-2 text-sm border dark:border-gray-600 rounded bg-white dark:bg-dark-bg"
                   rows={3}
                   value={comment}
                   onChange={e => setComment(e.target.value)}
                   placeholder="How do you like this skin?"
                 />
                 <Button type="submit" variant="primary" className="mt-2 text-xs">Submit Review</Button>
              </form>
            )}

            <div className="space-y-4">
               {reviews.map(rev => (
                 <div key={rev.id} className="border-b dark:border-gray-700 pb-4">
                    <div className="flex justify-between mb-1">
                      <span className="font-bold text-sm">{rev.userFullName}</span>
                      <div className="flex text-yellow-500 text-xs">{[...Array(rev.rating)].map((_,i) => <span key={i}>★</span>)}</div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{rev.comment}</p>
                 </div>
               ))}
               {reviews.length === 0 && <p className="text-gray-500 italic">No reviews yet.</p>}
            </div>
         </div>
      </div>
    </div>
  );
};
