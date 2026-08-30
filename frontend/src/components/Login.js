import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, User, Stethoscope, Eye, EyeOff, Activity, ArrowRight, Sparkles, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { success, error: toastError } = useToast();

  const [selectedRole, setSelectedRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const roles = [
    { id: 'patient', label: 'Patient', icon: User, desc: 'Book & manage appointments' },
    { id: 'doctor', label: 'Doctor', icon: Stethoscope, desc: 'Consultations & prescriptions' },
    { id: 'admin', label: 'Admin', icon: Shield, desc: 'Hospital management & stats' },
  ];

  // Quick Demo Credentials Fill for testing & portfolio evaluation
  const handleQuickDemo = (roleId) => {
    setSelectedRole(roleId);
    setError(null);
    if (roleId === 'admin') {
      setEmail('admin@medflowx.com');
      setPassword('Admin@12345');
    } else if (roleId === 'doctor') {
      setEmail('doctor.smith@medflowx.com');
      setPassword('Doctor@123');
    } else {
      setEmail('patient.jane@medflowx.com');
      setPassword('Patient@123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await authAPI.login(email.trim(), password, selectedRole);

      if (data.token) {
        login(data.token, data.role || selectedRole, data.user);
        success(`Welcome back, ${data.user?.firstName || 'User'}!`);

        // Check if redirected from a protected route
        const from = location.state?.from?.pathname;
        if (from) {
          navigate(from, { replace: true });
        } else {
          if (data.role === 'admin') navigate('/admin');
          else if (data.role === 'doctor') navigate('/doctor');
          else navigate('/patient');
        }
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
      toastError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-cyan-500 selection:text-white relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-cyan-600/15 to-blue-600/15 blur-[100px] pointer-events-none rounded-full" />

      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25">
          <Activity className="w-6 h-6" />
        </div>
        <span className="text-2xl font-black text-white font-heading">
          Med<span className="text-cyan-400">Flow</span><span className="text-blue-500">X</span>
        </span>
      </div>

      <div className="w-full max-w-lg bg-slate-900/80 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden relative z-10">
        {/* Card Header */}
        <div className="p-8 pb-4 text-center">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Sign In to MedFlowX</h2>
          <p className="text-sm text-slate-400 mt-1">Select your portal role to access your dashboard</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="px-8 mb-6">
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-950/70 border border-slate-800 rounded-2xl">
            {roles.map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(r.id);
                    setError(null);
                  }}
                  className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl text-xs font-bold transition-all duration-200 gap-1.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="px-8 pb-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in">
              {error}
            </div>
          )}

          {/* Email Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`Enter your ${selectedRole} email`}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-white placeholder-slate-500 text-sm transition-colors outline-none"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-white placeholder-slate-500 text-sm transition-colors outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <Activity className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Sign In as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast-Fill helper */}
        <div className="px-8 py-3 bg-slate-950/50 border-t border-slate-800/80">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-400 flex items-center gap-1 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Quick Demo Fill:
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-purple-300 border border-purple-500/20"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('doctor')}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-cyan-300 border border-cyan-500/20"
              >
                Doctor
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('patient')}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-emerald-300 border border-emerald-500/20"
              >
                Patient
              </button>
            </div>
          </div>
        </div>

        {/* Sign Up Link Footer */}
        <div className="px-8 py-4 bg-slate-950/80 border-t border-slate-800 text-center text-xs text-slate-400">
          New to MedFlowX?{' '}
          <button
            onClick={() => navigate('/signup')}
            className="text-cyan-400 font-bold hover:underline ml-1"
          >
            Create a Patient Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;