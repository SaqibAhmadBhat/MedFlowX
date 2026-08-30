import React, { useState, useEffect, useCallback } from 'react';
import { 
  Shield, 
  Users, 
  Stethoscope, 
  Activity, 
  Plus, 
  UserPlus, 
  ShieldCheck, 
  Search, 
  Trash2, 
  Calendar as CalendarIcon, 
  Building,
  Percent,
  Mail,
  Phone,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminAPI } from '../services/api';
import Navbar from './common/Navbar';
import StatCard from './common/StatCard';
import Badge from './common/Badge';
import SkeletonLoader from './common/SkeletonLoader';
import EmptyState from './common/EmptyState';

export default function AdminDashboard() {
  const { updateUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [adminProfile, setAdminProfile] = useState(null);

  // Analytics Data
  const [analytics, setAnalytics] = useState(null);
  const [doctorOverview, setDoctorOverview] = useState([]);
  const [patientOverview, setPatientOverview] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);

  // Search & Filter
  const [doctorSearch, setDoctorSearch] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [appointmentSearch, setAppointmentSearch] = useState('');

  // Add Doctor Form State
  const [doctorForm, setDoctorForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    specialty: '',
    licenseNumber: '',
    phoneNumber: '',
    password: ''
  });
  const [addingDoctor, setAddingDoctor] = useState(false);

  // Add Admin Form State
  const [adminForm, setAdminForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [addingAdmin, setAddingAdmin] = useState(false);

  // Admin Profile Form State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', email: '' });

  const navTabs = [
    { id: 'analytics', label: 'Executive Analytics', icon: Activity },
    { id: 'doctors', label: 'Doctors Directory', icon: Stethoscope },
    { id: 'patients', label: 'Patients Directory', icon: Users },
    { id: 'appointments', label: 'All Consultations', icon: CalendarIcon },
    { id: 'add-doctor', label: 'Onboard Doctor', icon: UserPlus },
    { id: 'add-admin', label: 'Create Admin', icon: ShieldCheck },
    { id: 'profile', label: 'Admin Profile', icon: Shield },
  ];

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, analyticsRes, docOverRes, patOverRes, apptsRes] = await Promise.all([
        adminAPI.getProfile().catch(() => null),
        adminAPI.getAnalyticsSummary().catch(() => null),
        adminAPI.getDoctorOverview().catch(() => []),
        adminAPI.getPatientOverview().catch(() => []),
        adminAPI.getAllAppointments().catch(() => [])
      ]);

      if (profileRes) {
        setAdminProfile(profileRes);
        setProfileForm({
          firstName: profileRes.firstName || '',
          lastName: profileRes.lastName || '',
          email: profileRes.email || ''
        });
      }
      setAnalytics(analyticsRes?.data || null);
      setDoctorOverview(docOverRes || []);
      setPatientOverview(patOverRes || []);
      setAllAppointments(apptsRes || []);
    } catch (err) {
      toastError('Failed to load administrative analytics.');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setAddingDoctor(true);
    try {
      await adminAPI.addDoctor(doctorForm);
      success(`Dr. ${doctorForm.firstName} ${doctorForm.lastName} onboarded successfully.`);
      setDoctorForm({ firstName: '', lastName: '', email: '', specialty: '', licenseNumber: '', phoneNumber: '', password: '' });
      
      // Refresh doctor directory
      const refreshedDocs = await adminAPI.getDoctorOverview();
      setDoctorOverview(refreshedDocs || []);
      setActiveTab('doctors');
    } catch (err) {
      toastError(err.message || 'Error onboarding doctor.');
    } finally {
      setAddingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from the medical staff?`)) return;
    try {
      await adminAPI.deleteDoctor(id);
      success('Doctor removed from staff roster.');
      const refreshedDocs = await adminAPI.getDoctorOverview();
      setDoctorOverview(refreshedDocs || []);
    } catch (err) {
      toastError(err.message || 'Failed to remove doctor.');
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (adminForm.password !== adminForm.confirmPassword) {
      toastError('Passwords do not match.');
      return;
    }

    setAddingAdmin(true);
    try {
      await adminAPI.addAdmin({
        firstName: adminForm.firstName,
        lastName: adminForm.lastName,
        email: adminForm.email,
        password: adminForm.password
      });
      success('Secondary Administrator account provisioned.');
      setAdminForm({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
      setActiveTab('analytics');
    } catch (err) {
      toastError(err.message || 'Error creating admin account.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.updateProfile(profileForm);
      if (res.admin) {
        setAdminProfile(res.admin);
        updateUser(res.admin);
        setIsEditingProfile(false);
        success('Admin profile updated.');
      }
    } catch (err) {
      toastError(err.message || 'Failed to update profile.');
    }
  };

  // Filtered Doctors
  const filteredDoctors = doctorOverview.filter(d => {
    const name = (d.name || '').toLowerCase();
    const specialty = (d.specialty || '').toLowerCase();
    const email = (d.email || '').toLowerCase();
    return name.includes(doctorSearch.toLowerCase()) || specialty.includes(doctorSearch.toLowerCase()) || email.includes(doctorSearch.toLowerCase());
  });

  // Filtered Patients
  const filteredPatients = patientOverview.filter(p => {
    const name = (p.name || '').toLowerCase();
    const email = (p.email || '').toLowerCase();
    return name.includes(patientSearch.toLowerCase()) || email.includes(patientSearch.toLowerCase());
  });

  // Filtered Appointments
  const filteredAppointments = allAppointments.filter(a => {
    const patientName = `${a.patientId?.firstName || ''} ${a.patientId?.lastName || ''}`.toLowerCase();
    const doctorName = `${a.doctorId?.firstName || ''} ${a.doctorId?.lastName || ''}`.toLowerCase();
    const reason = (a.reason || '').toLowerCase();
    const query = appointmentSearch.toLowerCase();
    return patientName.includes(query) || doctorName.includes(query) || reason.includes(query);
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      <Navbar tabs={navTabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-widest mb-1">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Hospital Administrative Console</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-heading">
              MedFlowX <span className="gradient-text-indigo">Operations Executive</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Oversee hospital bed occupancy, clinical staff provisioning, and facility-wide audit logs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('add-doctor')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              <span>Onboard Doctor</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <SkeletonLoader.Card />
            <SkeletonLoader.Card />
            <SkeletonLoader.Card />
            <SkeletonLoader.Card />
          </div>
        ) : (
          <>
            {/* TAB 1: EXECUTIVE ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="space-y-8">
                {/* Top KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Bed Occupancy Rate"
                    value={`${analytics?.occupancyRate || 24}%`}
                    subtitle={`Capacity: ${analytics?.hospitalCapacity || 1000} beds`}
                    icon={Percent}
                    color="purple"
                  />
                  <StatCard
                    title="Active Medical Staff"
                    value={analytics?.totalDoctors || doctorOverview.length}
                    subtitle="Certified clinical specialists"
                    icon={Stethoscope}
                    color="cyan"
                  />
                  <StatCard
                    title="Admitted Patients"
                    value={analytics?.totalPatients || patientOverview.length}
                    subtitle="Registered patient profiles"
                    icon={Users}
                    color="blue"
                  />
                  <StatCard
                    title="Total Consultations"
                    value={analytics?.totalAppointments || allAppointments.length}
                    subtitle={`${analytics?.completedAppointments || 0} successfully treated`}
                    icon={Activity}
                    color="emerald"
                  />
                </div>

                {/* Second Row: Specialty Distribution & Today's Metric */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Specialty Distribution Bar Chart */}
                  <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl">
                    <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          <Building className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">Department Specialty Breakdown</h3>
                          <p className="text-xs text-slate-400">Distribution of doctors across medical specialties</p>
                        </div>
                      </div>
                      <Badge variant="purple">Active Departments</Badge>
                    </div>

                    {!analytics?.specialtyDistribution || analytics.specialtyDistribution.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-8">No department distribution recorded yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {analytics.specialtyDistribution.map((item, index) => {
                          const maxDoc = Math.max(...analytics.specialtyDistribution.map(s => s.doctors), 1);
                          const pct = Math.round((item.doctors / maxDoc) * 100);
                          return (
                            <div key={index} className="space-y-1.5">
                              <div className="flex justify-between text-xs">
                                <span className="font-bold text-slate-200 capitalize">{item.specialty}</span>
                                <span className="text-purple-400 font-bold">{item.doctors} {item.doctors === 1 ? 'Doctor' : 'Doctors'}</span>
                              </div>
                              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                                <div
                                  className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Consultation Breakdown Card */}
                  <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-800">
                        <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white">Consultation Lifecycle</h3>
                          <p className="text-xs text-slate-400">Status ratios & cancellation metrics</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                            <span className="text-xs font-semibold text-slate-300">Completed Visits</span>
                          </div>
                          <span className="text-sm font-extrabold text-white">{analytics?.completedAppointments || 0}</span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                            <span className="text-xs font-semibold text-slate-300">Scheduled / In-Queue</span>
                          </div>
                          <span className="text-sm font-extrabold text-white">{analytics?.scheduledAppointments || 0}</span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                            <span className="text-xs font-semibold text-slate-300">Cancelled by Patient</span>
                          </div>
                          <span className="text-sm font-extrabold text-white">{analytics?.cancelledAppointments || 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
                      <span>Total Scripts Authored:</span>
                      <span className="font-bold text-slate-300">{analytics?.totalPrescriptions || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DOCTORS DIRECTORY */}
            {activeTab === 'doctors' && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search doctor name, specialty, email..."
                      value={doctorSearch}
                      onChange={(e) => setDoctorSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:border-purple-500 outline-none"
                    />
                  </div>
                  <button
                    onClick={() => setActiveTab('add-doctor')}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Onboard Doctor</span>
                  </button>
                </div>

                {filteredDoctors.length === 0 ? (
                  <EmptyState
                    icon={Stethoscope}
                    title="No Doctors Found"
                    description="No medical staff match your search criteria."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDoctors.map((doc) => (
                      <div
                        key={doc._id}
                        className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white font-black text-base flex items-center justify-center shadow-md">
                                {doc.name?.[0]}
                              </div>
                              <div>
                                <h4 className="text-base font-bold text-white">Dr. {doc.name}</h4>
                                <p className="text-xs font-semibold text-purple-400 capitalize">{doc.specialty}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteDoctor(doc._id, doc.name)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                              title="Remove doctor"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-2xl border border-slate-800 mb-4">
                            <div className="flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-slate-500" />
                              <span className="font-mono text-[11px] truncate">{doc.email}</span>
                            </div>
                            {doc.phoneNumber && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3.5 h-3.5 text-slate-500" />
                                <span>{doc.phoneNumber}</span>
                              </div>
                            )}
                            {doc.licenseNumber && (
                              <div className="flex items-center gap-2">
                                <Award className="w-3.5 h-3.5 text-purple-400" />
                                <span>Lic #{doc.licenseNumber}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                          <span>Unique Patients: <strong className="text-white">{doc.patients || 0}</strong></span>
                          <span>Total Appts: <strong className="text-white">{doc.appointments || 0}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PATIENTS DIRECTORY */}
            {activeTab === 'patients' && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search patient name or email..."
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:border-blue-500 outline-none"
                    />
                  </div>
                  <Badge variant="blue">{filteredPatients.length} Registered Patients</Badge>
                </div>

                {filteredPatients.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No Patients Found"
                    description="No patient accounts match your search query."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient._id}
                        className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-cyan-600 text-white font-black text-base flex items-center justify-center shadow-md">
                              {patient.name?.[0]}
                            </div>
                            <div>
                              <h4 className="text-base font-bold text-white">{patient.name}</h4>
                              <p className="text-xs text-slate-400 font-mono">{patient.email}</p>
                            </div>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Total Consultations:</span>
                              <span className="font-bold text-white">{patient.appointments || 0}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Account Registered:</span>
                              <span className="text-slate-300">
                                {patient.lastActivity ? new Date(patient.lastActivity).toLocaleDateString() : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: ALL CONSULTATIONS AUDIT */}
            {activeTab === 'appointments' && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search patient, doctor, or complaint..."
                      value={appointmentSearch}
                      onChange={(e) => setAppointmentSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <Badge variant="cyan">{filteredAppointments.length} Consultations</Badge>
                </div>

                {filteredAppointments.length === 0 ? (
                  <EmptyState
                    icon={CalendarIcon}
                    title="No Consultations Recorded"
                    description="No hospital appointments found matching your query."
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredAppointments.map((appt) => (
                      <div
                        key={appt._id}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Activity className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-sm font-bold text-white">
                                Patient: {appt.patientId?.firstName} {appt.patientId?.lastName}
                              </span>
                              <span className="text-slate-500">•</span>
                              <span className="text-sm font-semibold text-purple-400">
                                Doctor: Dr. {appt.doctorId?.firstName} {appt.doctorId?.lastName} ({appt.doctorId?.specialty})
                              </span>
                            </div>
                            <p className="text-xs text-slate-300">
                              <span className="font-semibold text-slate-400">Complaint:</span> {appt.reason}
                            </p>
                            {appt.notes && (
                              <p className="text-xs text-emerald-400 mt-0.5">
                                <span className="font-semibold text-slate-400">Doctor Note:</span> {appt.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
                          <div className="text-left lg:text-right">
                            <div className="text-xs font-bold text-white">
                              {new Date(appt.date).toLocaleDateString()}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {appt.time}
                            </div>
                          </div>
                          <Badge variant={appt.status || 'scheduled'} size="sm">
                            {appt.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ONBOARD DOCTOR */}
            {activeTab === 'add-doctor' && (
              <div className="max-w-2xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-800">
                    <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      <UserPlus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-white tracking-tight">Onboard Medical Specialist</h3>
                      <p className="text-xs text-slate-400">Provision certified doctor credentials and clinical privileges</p>
                    </div>
                  </div>

                  <form onSubmit={handleAddDoctor} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">First Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Gregory"
                          value={doctorForm.firstName}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, firstName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Last Name</label>
                        <input
                          type="text"
                          required
                          placeholder="House"
                          value={doctorForm.lastName}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, lastName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Specialty</label>
                        <select
                          required
                          value={doctorForm.specialty}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, specialty: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        >
                          <option value="">-- Choose specialty --</option>
                          <option value="Cardiology">Cardiology</option>
                          <option value="Neurology">Neurology</option>
                          <option value="Pediatrics">Pediatrics</option>
                          <option value="Oncology">Oncology</option>
                          <option value="Orthopedics">Orthopedics</option>
                          <option value="Dermatology">Dermatology</option>
                          <option value="General Medicine">General Medicine</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">License Number</label>
                        <input
                          type="text"
                          required
                          placeholder="MED-84920"
                          value={doctorForm.licenseNumber}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, licenseNumber: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Email Address</label>
                        <input
                          type="email"
                          required
                          placeholder="doctor.house@medflowx.com"
                          value={doctorForm.email}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="+1 (555) 019-2834"
                          value={doctorForm.phoneNumber}
                          onChange={(e) => setDoctorForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Initial Password</label>
                      <input
                        type="password"
                        required
                        placeholder="At least 6 characters"
                        value={doctorForm.password}
                        onChange={(e) => setDoctorForm(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={addingDoctor}
                      className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      {addingDoctor ? <Activity className="w-5 h-5 animate-spin" /> : 'Complete Doctor Onboarding'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 6: CREATE SUB-ADMIN */}
            {activeTab === 'add-admin' && (
              <div className="max-w-2xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-800">
                    <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-white tracking-tight">Provision Administrator</h3>
                      <p className="text-xs text-slate-400">Grant full hospital system administrative access</p>
                    </div>
                  </div>

                  <form onSubmit={handleAddAdmin} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">First Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Robert"
                          value={adminForm.firstName}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, firstName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Last Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Chase"
                          value={adminForm.lastName}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, lastName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="admin.chase@medflowx.com"
                        value={adminForm.email}
                        onChange={(e) => setAdminForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Password</label>
                        <input
                          type="password"
                          required
                          placeholder="Min 6 characters"
                          value={adminForm.password}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, password: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Confirm Password</label>
                        <input
                          type="password"
                          required
                          placeholder="Confirm password"
                          value={adminForm.confirmPassword}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={addingAdmin}
                      className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      {addingAdmin ? <Activity className="w-5 h-5 animate-spin" /> : 'Provision Administrator Account'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 7: ADMIN PROFILE */}
            {activeTab === 'profile' && (
              <div className="max-w-2xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        <Shield className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">Admin Profile</h3>
                        <p className="text-xs text-slate-400">Account credentials & facility identity</p>
                      </div>
                    </div>
                    {!isEditingProfile && (
                      <button
                        onClick={() => setIsEditingProfile(true)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-colors"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleProfileSave} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">First Name</label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.firstName}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none disabled:opacity-60"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Last Name</label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.lastName}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Email Address</label>
                      <input
                        type="email"
                        disabled={!isEditingProfile}
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-purple-500 outline-none disabled:opacity-60"
                      />
                    </div>

                    {isEditingProfile && (
                      <div className="flex gap-3 pt-4 border-t border-slate-800">
                        <button
                          type="submit"
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 text-white text-xs font-bold transition-all shadow-md shadow-purple-500/20"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProfile(false);
                            setProfileForm({
                              firstName: adminProfile?.firstName || '',
                              lastName: adminProfile?.lastName || '',
                              email: adminProfile?.email || ''
                            });
                          }}
                          className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}