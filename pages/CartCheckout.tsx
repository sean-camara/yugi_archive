import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ArrowRight, CheckCircle, CreditCard, Wallet } from 'lucide-react';
import { useStore } from '../store/useStore';
import { MockApi } from '../services/mockApi';
import { Skin } from '../types';
import { Button, Card } from '../components/Components';

export const Cart = () => {
  const { user, refreshCart } = useStore();
  const navigate = useNavigate();
  const [items, setItems] = useState<Skin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    MockApi.getCart(user.id).then(res => {
       setItems(res);
       setLoading(false);
    });
  }, [user, navigate]);

  const removeItem = async (skinId: string) => {
    if(!user) return;
    await MockApi.removeFromCart(user.id, skinId);
    setItems(items.filter(i => i.id !== skinId));
    refreshCart(user.id);
  };

  const total = items.reduce((sum, i) => sum + i.price, 0);

  if(loading) return <div className="p-10 text-center">Loading cart...</div>;

  return (
    <div className="max-w-4xl mx-auto">
       <h1 className="text-2xl font-bold mb-6 pixel-font">Your Cart ({items.length})</h1>
       
       {items.length === 0 ? (
         <div className="text-center py-20 bg-gray-50 dark:bg-gray-800 rounded-lg">
           <p className="text-gray-500 mb-4">Your cart is empty.</p>
           <Button onClick={() => navigate('/skins')}>Browse Skins</Button>
         </div>
       ) : (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 p-4 bg-white dark:bg-dark-card border dark:border-gray-700 rounded-lg items-center">
                   <img src={item.thumbnailBase64} className="w-16 h-16 object-cover rounded bg-gray-200" alt={item.title}/>
                   <div className="flex-1">
                     <h3 className="font-bold">{item.title}</h3>
                     <p className="text-sm text-gray-500">Digital Item</p>
                   </div>
                   <div className="text-right">
                     <div className="font-bold mb-2">${item.price.toFixed(2)}</div>
                     <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-600">
                       <Trash2 className="w-4 h-4" />
                     </button>
                   </div>
                </div>
              ))}
            </div>
            
            <div className="h-fit">
              <Card>
                <h3 className="font-bold text-lg mb-4">Summary</h3>
                <div className="flex justify-between mb-2">
                   <span>Subtotal</span>
                   <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-4 pb-4 border-b dark:border-gray-700 font-bold text-xl">
                   <span>Total</span>
                   <span>${total.toFixed(2)}</span>
                </div>
                <Button className="w-full py-3" onClick={() => navigate('/checkout')}>
                  Proceed to Checkout
                </Button>
              </Card>
            </div>
         </div>
       )}
    </div>
  );
};

export const Checkout = () => {
  const { user, refreshCart } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Review, 2: Pay, 3: Success
  const [items, setItems] = useState<Skin[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    MockApi.getCart(user.id).then(setItems);
  }, [user, navigate]);

  const total = items.reduce((sum, i) => sum + i.price, 0);

  const handlePay = async () => {
    if(!user) return;
    setProcessing(true);
    // Simulate delay
    setTimeout(async () => {
       await MockApi.createOrder(
         user.id,
         items.map(i => ({ skinId: i.id, price: i.price, title: i.title, thumbnail: i.thumbnailBase64 }))
       );
       await refreshCart(user.id);
       setStep(3);
       setProcessing(false);
    }, 2000);
  };

  if(step === 3) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
         <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
         </div>
         <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
         <p className="text-gray-500 mb-8">Thank you for your purchase. Your skins are now available in your library.</p>
         <Button onClick={() => navigate('/library')} className="w-full">Go to Library</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
       <div className="flex justify-between items-center mb-8 relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 -z-10" />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary-500 text-white' : 'bg-gray-200'}`}>1</div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>2</div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>3</div>
       </div>

       {step === 1 && (
         <Card>
            <h2 className="text-xl font-bold mb-4">Review Order</h2>
            <div className="space-y-4 mb-6">
              {items.map(item => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <img src={item.thumbnailBase64} className="w-10 h-10 rounded" alt="" />
                    <span>{item.title}</span>
                  </div>
                  <span>${item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-xl border-t dark:border-gray-700 pt-4 mb-6">
               <span>Total</span>
               <span>${total.toFixed(2)}</span>
            </div>
            <Button className="w-full" onClick={() => setStep(2)}>Continue to Payment</Button>
         </Card>
       )}

       {step === 2 && (
         <Card>
           <h2 className="text-xl font-bold mb-4">Payment Method (Mock)</h2>
           <div className="space-y-3 mb-6">
             <div className="p-4 border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/20 rounded cursor-pointer flex items-center gap-3">
               <CreditCard className="text-primary-500" />
               <div className="font-bold">Credit Card (Stripe Mock)</div>
             </div>
             <div className="p-4 border border-gray-200 dark:border-gray-700 rounded cursor-pointer flex items-center gap-3 opacity-60">
               <Wallet />
               <div>GCash / E-Wallet</div>
             </div>
           </div>
           
           <div className="mb-6">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Card Number</label>
              <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded font-mono">4242 4242 4242 4242</div>
           </div>

           <Button className="w-full" onClick={handlePay} isLoading={processing}>
             Pay ${total.toFixed(2)}
           </Button>
           <button onClick={() => setStep(1)} className="w-full text-center mt-4 text-sm text-gray-500 underline">Back</button>
         </Card>
       )}
    </div>
  );
};
