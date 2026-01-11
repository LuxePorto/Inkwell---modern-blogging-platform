import React, { useState } from 'react';
import { motion as motionTyped } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { GoogleIcon, Loader2Icon } from '../components/icons';
import { useToast } from '../hooks/useToast';

const motion = motionTyped as any;

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 },
};

const SignUpPage: React.FC = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { signup, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const handleEmailSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }
        setIsLoading(true);
        try {
            await signup(email, password);
            navigate('/verify-email');
        } catch (error: any) {
            toast.error(error.message);
            setIsLoading(false);
        }
    };
    
    const handleGoogleSignIn = async () => {
        setIsLoading(true);
        try {
            // This logic is identical to the login page's Google sign-in.
            await loginWithGoogle('elena@example.com');
            toast.success("Signed in with Google successfully!");
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || "An unexpected error occurred during Google sign-in.");
            setIsLoading(false);
        }
    };


  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="in"
      exit="out"
      transition={{ duration: 0.5 }}
      className="flex items-center justify-center py-12"
    >
      <div className="w-full max-w-md px-8 py-10 bg-white dark:bg-zinc-800 rounded-2xl shadow-xl">
        <div className="text-center">
            <h1 className="text-3xl font-bold font-serif text-slate-900 dark:text-white">
                Create an Account
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                Enter your details to get started.
            </p>
        </div>
        
        <form onSubmit={handleEmailSignUp} className="mt-8 space-y-6">
            <div className="space-y-4 rounded-md shadow-sm">
                <div>
                    <label htmlFor="email-address" className="sr-only">Email address</label>
                    <input id="email-address" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 placeholder-slate-500 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm" placeholder="Email address"/>
                </div>
                 <div>
                    <label htmlFor="password" className="sr-only">Password</label>
                    <input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 placeholder-slate-500 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm" placeholder="Password"/>
                </div>
                 <div>
                    <label htmlFor="confirm-password" className="sr-only">Confirm Password</label>
                    <input id="confirm-password" name="confirm-password" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 placeholder-slate-500 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm" placeholder="Confirm Password"/>
                </div>
            </div>
            <div>
                 <button type="submit" disabled={isLoading} className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-400">
                    {isLoading ? <Loader2Icon className="animate-spin w-5 h-5"/> : 'Create Account'}
                </button>
            </div>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-zinc-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-zinc-800 text-slate-500">Or sign up with</span>
            </div>
          </div>
          <div className="mt-6">
             <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="group relative w-full flex items-center justify-center py-3 px-4 border border-slate-300 dark:border-zinc-600 text-sm font-medium rounded-md text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-colors"
            >
                <GoogleIcon className="h-5 w-5 mr-3" />
                Sign up with Google
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm">
            <span className="text-zinc-500 dark:text-zinc-400">Already have an account? </span>
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300">
                Sign in
            </Link>
        </p>
      </div>
    </motion.div>
  );
};

export default SignUpPage;