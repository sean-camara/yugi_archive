import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { MockApi } from '../services/mockApi';
import { useStore } from '../store/useStore';
import { Button, Input, Card } from '../components/Components';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name too short'),
  email: z.string().email(),
  password: z.string().min(8, 'Min 8 chars')
    .regex(/[A-Z]/, 'Need uppercase')
    .regex(/[0-9]/, 'Need number')
    .regex(/[^A-Za-z0-9]/, 'Need symbol'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const { login: setSession } = useStore();
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState('');

  // Forms
  const loginForm = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const regForm = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) });

  const onLogin = async (data: z.infer<typeof loginSchema>) => {
    try {
      setServerError('');
      const user = await MockApi.login(data.email, data.password);
      setSession(user);
      navigate('/');
    } catch (e: any) {
      setServerError(e.message);
    }
  };

  const onRegister = async (data: z.infer<typeof registerSchema>) => {
    try {
      setServerError('');
      const user = await MockApi.register(data.fullName, data.email, data.password);
      setSession(user);
      navigate('/');
    } catch (e: any) {
      setServerError(e.message);
    }
  };

  const fillAdminCredentials = () => {
    setIsLogin(true);
    loginForm.setValue('email', 'camara.sean13@gmail.com');
    loginForm.setValue('password', 'Admin123');
  };

  const passwordWatch = regForm.watch('password') || '';
  const strength = [
    passwordWatch.length >= 8,
    /[A-Z]/.test(passwordWatch),
    /[0-9]/.test(passwordWatch),
    /[^A-Za-z0-9]/.test(passwordWatch)
  ].filter(Boolean).length;

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <Card className="w-full max-w-md p-8 border-2 border-black/10 dark:border-white/10 shadow-[8px_8px_0px_0px_rgba(16,185,129,0.3)]">
        <h1 className="text-3xl font-bold text-center mb-2 pixel-font tracking-wide">
          {isLogin ? 'WELCOME BACK' : 'JOIN THE ARCHIVE'}
        </h1>
        
        <div className="flex justify-center mb-6">
           <button 
             type="button"
             onClick={fillAdminCredentials}
             className="flex items-center gap-1 text-[10px] font-mono uppercase bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-1 rounded border border-red-200 dark:border-red-800 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
           >
             <ShieldAlert size={10} /> Auto-Fill Admin
           </button>
        </div>

        <div className="flex mb-6 border-b dark:border-gray-700">
          <button className={`flex-1 pb-2 font-bold uppercase text-xs tracking-wider ${isLogin ? 'text-primary-500 border-b-2 border-primary-500' : 'text-gray-400'}`} onClick={() => setIsLogin(true)}>Login</button>
          <button className={`flex-1 pb-2 font-bold uppercase text-xs tracking-wider ${!isLogin ? 'text-primary-500 border-b-2 border-primary-500' : 'text-gray-400'}`} onClick={() => setIsLogin(false)}>Sign Up</button>
        </div>

        {serverError && <div className="bg-red-100 text-red-700 p-3 text-sm mb-4 border border-red-200 font-mono">{serverError}</div>}

        {isLogin ? (
          <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
            <Input label="Email" {...loginForm.register('email')} error={loginForm.formState.errors.email?.message} />
            <div className="relative">
              <Input type={showPass ? 'text' : 'password'} label="Password" {...loginForm.register('password')} error={loginForm.formState.errors.password?.message} />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-8 text-gray-500 hover:text-primary-500">
                {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
            <Button type="submit" className="w-full py-3 mt-2" isLoading={loginForm.formState.isSubmitting}>Log In</Button>
          </form>
        ) : (
          <form onSubmit={regForm.handleSubmit(onRegister)} className="space-y-4">
            <Input label="Full Name" {...regForm.register('fullName')} error={regForm.formState.errors.fullName?.message} />
            <Input label="Email" {...regForm.register('email')} error={regForm.formState.errors.email?.message} />
            
            <div className="relative">
              <Input type={showPass ? 'text' : 'password'} label="Password" {...regForm.register('password')} error={regForm.formState.errors.password?.message} />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-8 text-gray-500 hover:text-primary-500">
                {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
            
            {/* Password Strength */}
            <div className="flex gap-1 h-1 mt-1">
              {[1,2,3,4].map(i => (
                <div key={i} className={`flex-1 transition-colors ${i <= strength ? (strength < 3 ? 'bg-yellow-400' : 'bg-green-500') : 'bg-gray-200 dark:bg-gray-700'}`} />
              ))}
            </div>
            <p className="text-xs text-right text-gray-500 font-mono">{['WEAK', 'FAIR', 'GOOD', 'STRONG'][Math.max(0, strength - 1)]}</p>

            <Input type="password" label="Confirm Password" {...regForm.register('confirmPassword')} error={regForm.formState.errors.confirmPassword?.message} />
            
            <Button type="submit" className="w-full py-3 mt-2" isLoading={regForm.formState.isSubmitting}>Create Account</Button>
          </form>
        )}
      </Card>
    </div>
  );
};