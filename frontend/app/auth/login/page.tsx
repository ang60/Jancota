"use client";
import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/contexts/AuthContext';
import { authApi } from '@/src/services/api';

const JancotaLogin = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    console.log('Login attempt:', { username, password: password ? '***' : 'empty' });
    setError('');
    
    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }
    
    try {
      console.log('Calling authApi.login...');
      const data = await authApi.login({ username, password });
      console.log('Login API response:', data);
      
      // Use the AuthContext to login
      if (data.access_token && data.user) {
        console.log('Calling AuthContext login...');
        login(data.access_token, data.user);
        console.log('Login successful, redirecting...');
        
        // Redirect to the main POS page
        router.push('/');
      } else {
        console.error('Invalid response format:', data);
        setError('Invalid response from server');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed');
    }
  };

  const handleSignup = () => {
    // Redirect to register page
    router.push('/auth/register');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image with Jancota branding */}
      <div className="w-1/2 relative">
        {/* Background image - replace this div with actual image */}
        <div 
          className="w-full h-full bg-cover bg-center relative"
          style={{
            backgroundImage: `url('/potato-farming-in-nigeria.jpg')`
          }}
        >
          {/* Dark overlay for better text readability */}
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
          
          {/* Jancota branding overlay */}
          <div className="absolute top-8 left-8 z-10">
            <h1 className="text-4xl font-bold text-white drop-shadow-lg">Jancota</h1>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-1/2 bg-white flex items-center justify-center p-12">
        <div className="w-full max-w-md">
          {/* Sign In Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Sign in</h2>
          </div>
          
          {/* Error Message */}
          {error && (
            <div className="mb-4 text-red-600 bg-red-100 border border-red-200 rounded p-2 text-center">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                placeholder="Enter your username"
                required
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                placeholder="Enter your password"
                required
              />
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <a href="#" className="text-sm text-green-600 hover:text-green-700 font-medium">
                Forgot password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all font-medium text-lg"
            >
              Login
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">or</span>
            </div>
          </div>

          {/* Sign Up Button */}
          <button
            onClick={handleSignup}
            className="w-full bg-white text-green-600 py-3 px-4 border-2 border-green-600 rounded-lg hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all font-medium text-lg"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default JancotaLogin;