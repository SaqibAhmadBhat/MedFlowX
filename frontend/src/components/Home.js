import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  Calendar, 
  ShieldCheck, 
  Users, 
  Stethoscope, 
  FileText, 
  Database,
  ArrowRight,
  Sparkles,
  Lock
} from 'lucide-react';
import { analyticsAPI } from '../services/api';

const Home = () => {
  const navigate = useNavigate();
  const [systemStats, setSystemStats] = useState({ doctors: 18, patients: 240, appointments: 520 });

  useEffect(() => {
    analyticsAPI.getHealth()
      .then(res => {
        if (res.stats) setSystemStats(res.stats);
      })
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: Calendar,
      title: "Smart Slot Scheduling",
      description: "Interactive real-time calendar booking preventing collision, double-booking, and timezone drift.",
      color: "from-cyan-500 to-blue-600"
    },
    {
      icon: Stethoscope,
      title: "Doctor Clinical Suite",
      description: "Complete daily consultation queue management with status transitions and patient medical history.",
      color: "from-blue-500 to-indigo-600"
    },
    {
      icon: FileText,
      title: "E-Prescriptions Management",
      description: "Digital medication authoring, dosage instructions, and patient-side printable medical records.",
      color: "from-emerald-500 to-teal-600"
    },
    {
      icon: Activity,
      title: "Hospital Analytics Engine",
      description: "Live occupancy KPIs, department specialty distribution, and patient influx metrics for administrators.",
      color: "from-purple-500 to-pink-600"
    },
    {
      icon: Lock,
      title: "Enterprise RBAC Security",
      description: "Stateless JWT authentication, bcrypt salted encryption, role-level authorization guards, and audit logs.",
      color: "from-amber-500 to-orange-600"
    },
    {
      icon: Database,
      title: "Scalable MERN Architecture",
      description: "Production-ready containerized micro-service layout with MongoDB compound indexing and error resilience.",
      color: "from-teal-500 to-cyan-600"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white font-heading">
                Med<span className="text-cyan-400">Flow</span><span className="text-blue-500">X</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full">
                v2.0 Advanced
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 transition-all hover:scale-105 active:scale-95"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-20 pb-24 overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-cyan-600/20 to-blue-600/20 blur-[120px] pointer-events-none rounded-full" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Pill Banner */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-cyan-400 mb-8 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Next-Gen Enterprise Hospital Operating System</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">MERN Stack</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1] mb-6">
              Modern Healthcare Workflow <span className="gradient-text-cyan">Reimagined</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              MedFlowX streamlines clinical appointments, patient lifecycle tracking, doctor schedules, e-prescriptions, and operational hospital analytics in one unified platform.
            </p>

            {/* Action CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <button
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-base shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <span>Launch Portal Demo</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-base border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2"
              >
                <span>Register as Patient</span>
              </button>
            </div>

            {/* Quick KPI Stats Counter */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <div className="text-3xl font-black text-white mb-1">99.9%</div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Uptime Reliability</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <div className="text-3xl font-black text-cyan-400 mb-1">{systemStats.doctors}+</div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Doctors</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <div className="text-3xl font-black text-blue-400 mb-1">{systemStats.patients}+</div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Admitted Patients</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <div className="text-3xl font-black text-emerald-400 mb-1">0ms</div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Slot Collision</div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid Section */}
        <section className="py-20 bg-slate-900/30 border-y border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400 mb-3">
                Comprehensive Capabilities
              </h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Engineered for Healthcare Excellence
              </h3>
              <p className="text-base text-slate-400 mt-3">
                Everything required to run modern clinics and multi-specialty hospitals with zero operational friction.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((item, index) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={index}
                    className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 shadow-lg group"
                  >
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${item.color} flex items-center justify-center text-white mb-6 shadow-md`}>
                      <ItemIcon className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Three Portal Experiences Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400 mb-3">
                Role-Based Experiences
              </h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Tailored for Every Stakeholder
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Patient Portal Card */}
              <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 flex flex-col justify-between hover:border-emerald-500/40 transition-all">
                <div>
                  <div className="p-3 w-fit rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
                    <Users className="w-6 h-6" />
                  </div>
                  <h4 className="text-2xl font-extrabold text-white mb-3">Patient Portal</h4>
                  <ul className="space-y-3 text-sm text-slate-400 mb-8">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Live consultation slot booking
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Interactive appointment calendar
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Medical prescriptions & care team
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-3 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white font-bold text-sm transition-all"
                >
                  Explore Patient View →
                </button>
              </div>

              {/* Doctor Portal Card */}
              <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 flex flex-col justify-between hover:border-cyan-500/40 transition-all">
                <div>
                  <div className="p-3 w-fit rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-6">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <h4 className="text-2xl font-extrabold text-white mb-3">Doctor Suite</h4>
                  <ul className="space-y-3 text-sm text-slate-400 mb-8">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Daily patient consultation queue
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Status updates & clinical notes
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Prescription authoring & dosages
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-3 rounded-xl bg-slate-800 hover:bg-cyan-600 text-white font-bold text-sm transition-all"
                >
                  Explore Doctor View →
                </button>
              </div>

              {/* Admin Console Card */}
              <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 flex flex-col justify-between hover:border-purple-500/40 transition-all">
                <div>
                  <div className="p-3 w-fit rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-6">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-2xl font-extrabold text-white mb-3">Admin Console</h4>
                  <ul className="space-y-3 text-sm text-slate-400 mb-8">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Live occupancy & capacity metrics
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Doctor onboarding & provisioning
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Hospital-wide appointment audits
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-3 rounded-xl bg-slate-800 hover:bg-purple-600 text-white font-bold text-sm transition-all"
                >
                  Explore Admin View →
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>MedFlowX © {new Date().getFullYear()} — Advanced Hospital Management System.</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <span>Built with React, Express, MongoDB & Node.js</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;