import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  FileText, 
  CheckCircle2, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { doctorAPI } from '../services/api';
import Navbar from './common/Navbar';
import StatCard from './common/StatCard';
import Badge from './common/Badge';
import Modal from './common/Modal';
import SkeletonLoader from './common/SkeletonLoader';
import EmptyState from './common/EmptyState';
import AppointmentCalendar from './calendar/AppointmentCalendar';

export default function DoctorDashboard() {
  const { user, updateUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  // Prescription Form State (Authoring / Editing)
  const [prescriptionForm, setPrescriptionForm] = useState({
    id: null,
    patientId: '',
    medication: '',
    dosage: '',
    frequency: '',
    instructions: ''
  });
  const [prescriptionModalOpen, setPrescriptionModalOpen] = useState(false);
  const [savingPrescription, setSavingPrescription] = useState(false);

  // Status Modal State
  const [selectedApptForAction, setSelectedApptForAction] = useState(null);
  const [consultationNotes, setConsultationNotes] = useState('');

  // Doctor Profile Form State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    specialty: '',
    licenseNumber: '',
    phoneNumber: ''
  });

  // Patient Filter Search State
  const [patientSearch, setPatientSearch] = useState('');

  const navTabs = [
    { id: 'dashboard', label: 'Consultation Queue', icon: Activity },
    { id: 'patients', label: 'Patient Directory', icon: Users },
    { id: 'prescribe', label: 'Prescriptions Suite', icon: FileText },
    { id: 'calendar', label: 'Schedule Calendar', icon: CalendarIcon },
    { id: 'profile', label: 'Doctor Profile', icon: Stethoscope },
  ];

  const loadAllDoctorData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, apptsRes, patientsRes, prescriptionsRes] = await Promise.all([
        doctorAPI.getProfile().catch(() => null),
        doctorAPI.getAppointments('all').catch(() => []),
        doctorAPI.getPatientsWithAppointments().catch(() => []),
        doctorAPI.getPrescriptions().catch(() => [])
      ]);

      if (profileRes) {
        setDoctorProfile(profileRes);
        setProfileForm({
          firstName: profileRes.firstName || '',
          lastName: profileRes.lastName || '',
          email: profileRes.email || '',
          specialty: profileRes.specialty || '',
          licenseNumber: profileRes.licenseNumber || '',
          phoneNumber: profileRes.phoneNumber || ''
        });
      }
      setAppointments(apptsRes || []);
      setPatients(patientsRes || []);
      setPrescriptions(prescriptionsRes || []);
    } catch (err) {
      toastError('Failed to load doctor clinical records.');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadAllDoctorData();
  }, [loadAllDoctorData]);

  // Status Progression Handler
  const handleUpdateStatus = async (apptId, newStatus, notes = '') => {
    try {
      await doctorAPI.updateAppointmentStatus(apptId, newStatus, notes);
      success(`Appointment status updated to '${newStatus}'.`);
      const refreshedAppts = await doctorAPI.getAppointments('all');
      setAppointments(refreshedAppts || []);
      setSelectedApptForAction(null);
      setConsultationNotes('');
    } catch (err) {
      toastError(err.message || 'Error updating appointment status.');
    }
  };

  // Prescription Save Handler
  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!prescriptionForm.patientId || !prescriptionForm.medication || !prescriptionForm.dosage || !prescriptionForm.frequency) {
      toastError('Please fill in all required prescription fields.');
      return;
    }

    setSavingPrescription(true);
    try {
      if (prescriptionForm.id) {
        await doctorAPI.updatePrescription(prescriptionForm.id, prescriptionForm);
        success('Prescription updated successfully.');
      } else {
        await doctorAPI.prescribeMedication(prescriptionForm);
        success('Medication prescribed successfully.');
      }
      setPrescriptionModalOpen(false);
      setPrescriptionForm({ id: null, patientId: '', medication: '', dosage: '', frequency: '', instructions: '' });
      const refreshed = await doctorAPI.getPrescriptions();
      setPrescriptions(refreshed || []);
    } catch (err) {
      toastError(err.message || 'Failed to save prescription.');
    } finally {
      setSavingPrescription(false);
    }
  };

  const handleDeletePrescription = async (id) => {
    if (!window.confirm('Are you sure you want to delete this prescription?')) return;
    try {
      await doctorAPI.deletePrescription(id);
      success('Prescription removed.');
      const refreshed = await doctorAPI.getPrescriptions();
      setPrescriptions(refreshed || []);
    } catch (err) {
      toastError(err.message || 'Failed to delete prescription.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await doctorAPI.updateProfile(profileForm);
      if (res.doctor) {
        setDoctorProfile(res.doctor);
        updateUser(res.doctor);
        setIsEditingProfile(false);
        success('Doctor credentials updated.');
      }
    } catch (err) {
      toastError(err.message || 'Failed to update credentials.');
    }
  };

  // Categorize appointments for Queue
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const todayAppointments = appointments.filter(a => {
    const d = new Date(a.date);
    return d >= startOfToday && d <= endOfToday;
  });

  const scheduledToday = todayAppointments.filter(a => a.status === 'scheduled');
  const inProgressToday = todayAppointments.filter(a => a.status === 'in-progress');
  const completedToday = todayAppointments.filter(a => a.status === 'completed');

  // Filtered Patients
  const filteredPatients = patients.filter(p => {
    const name = `${p.firstName || ''} ${p.lastName || ''}`.toLowerCase();
    const email = (p.email || '').toLowerCase();
    return name.includes(patientSearch.toLowerCase()) || email.includes(patientSearch.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      <Navbar tabs={navTabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">
              <Stethoscope className="w-4 h-4 text-cyan-400" />
              <span>Doctor Clinical Suite • {doctorProfile?.specialty || 'General Practitioner'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-heading">
              Dr. <span className="gradient-text-cyan">{doctorProfile?.firstName || user?.firstName || 'Doctor'} {doctorProfile?.lastName || user?.lastName}</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage patient consultations, update clinical progression notes, and author e-prescriptions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setPrescriptionForm({ id: null, patientId: '', medication: '', dosage: '', frequency: '', instructions: '' });
                setPrescriptionModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              <span>New Prescription</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SkeletonLoader.Card />
            <SkeletonLoader.Card />
            <SkeletonLoader.Card />
          </div>
        ) : (
          <>
            {/* TAB 1: CONSULTATION QUEUE */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Stats KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Today's Consultations"
                    value={todayAppointments.length}
                    subtitle={`${scheduledToday.length} Pending • ${inProgressToday.length} In-Progress • ${completedToday.length} Done`}
                    icon={Clock}
                    color="cyan"
                  />
                  <StatCard
                    title="Assigned Patients"
                    value={patients.length}
                    subtitle="Under active care"
                    icon={Users}
                    color="blue"
                  />
                  <StatCard
                    title="Prescriptions Issued"
                    value={prescriptions.length}
                    subtitle="Active digital scripts"
                    icon={FileText}
                    color="emerald"
                  />
                  <StatCard
                    title="Total Consultations"
                    value={appointments.length}
                    subtitle="All time medical history"
                    icon={Activity}
                    color="purple"
                  />
                </div>

                {/* Queue List */}
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl">
                  <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Today's Clinical Queue</h3>
                        <p className="text-xs text-slate-400">Manage patient status and write consultation notes</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                      {todayAppointments.length} Scheduled
                    </span>
                  </div>

                  {todayAppointments.length === 0 ? (
                    <EmptyState
                      icon={CheckCircle2}
                      title="All Caught Up for Today"
                      description="No clinical appointments scheduled for today. You can review upcoming schedules in the calendar tab."
                      actionLabel="Open Calendar Schedule"
                      onAction={() => setActiveTab('calendar')}
                    />
                  ) : (
                    <div className="space-y-4">
                      {todayAppointments.map((appt) => (
                        <div
                          key={appt._id}
                          className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 font-bold text-sm flex-shrink-0">
                              {appt.patientId?.firstName?.[0]}{appt.patientId?.lastName?.[0]}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-base font-bold text-white">
                                  {appt.patientId?.firstName} {appt.patientId?.lastName}
                                </h4>
                                <Badge variant={appt.status || 'scheduled'} size="sm">
                                  {appt.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-300 mb-1">
                                <span className="font-semibold text-slate-400">Chief Complaint:</span> {appt.reason}
                              </p>
                              {appt.notes && (
                                <p className="text-xs text-emerald-400">
                                  <span className="font-semibold text-slate-400">Consultation Notes:</span> {appt.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Actions & Status buttons */}
                          <div className="flex flex-wrap items-center gap-2 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
                            <div className="text-xs font-mono font-bold text-cyan-400 mr-2 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{appt.time}</span>
                            </div>

                            {appt.status === 'scheduled' && (
                              <button
                                onClick={() => handleUpdateStatus(appt._id, 'in-progress')}
                                className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all"
                              >
                                Start Consultation
                              </button>
                            )}

                            {appt.status === 'in-progress' && (
                              <button
                                onClick={() => setSelectedApptForAction(appt)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Complete with Notes</span>
                              </button>
                            )}

                            {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                              <button
                                onClick={() => {
                                  setPrescriptionForm({
                                    id: null,
                                    patientId: appt.patientId?._id || '',
                                    medication: '',
                                    dosage: '',
                                    frequency: '',
                                    instructions: ''
                                  });
                                  setPrescriptionModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all"
                              >
                                Prescribe Rx
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: PATIENT ROSTER */}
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
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <Badge variant="purple">{filteredPatients.length} Active Patients</Badge>
                </div>

                {filteredPatients.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No Patients Found"
                    description="No patients match your search criteria or are assigned under your medical roster."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient._id}
                        className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-black text-base flex items-center justify-center shadow-md">
                              {patient.firstName?.[0]}{patient.lastName?.[0]}
                            </div>
                            <div>
                              <h4 className="text-base font-bold text-white">
                                {patient.firstName} {patient.lastName}
                              </h4>
                              <p className="text-xs text-slate-400 font-mono">{patient.email}</p>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-2xl border border-slate-800 mb-4">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Total Consultations:</span>
                              <span className="font-bold text-white">{patient.totalVisits || 1}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Last Visited:</span>
                              <span className="font-bold text-slate-300">
                                {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-slate-800">
                          <button
                            onClick={() => {
                              setPrescriptionForm({
                                id: null,
                                patientId: patient._id,
                                medication: '',
                                dosage: '',
                                frequency: '',
                                instructions: ''
                              });
                              setPrescriptionModalOpen(true);
                            }}
                            className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-cyan-600 text-white text-xs font-bold transition-all"
                          >
                            Prescribe Rx
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PRESCRIPTIONS SUITE */}
            {activeTab === 'prescriptions' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-extrabold text-white">Authored Electronic Prescriptions</h3>
                    <p className="text-xs text-slate-400">Review, update, or discontinue patient medications</p>
                  </div>
                  <button
                    onClick={() => {
                      setPrescriptionForm({ id: null, patientId: '', medication: '', dosage: '', frequency: '', instructions: '' });
                      setPrescriptionModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white text-xs font-bold shadow-md shadow-cyan-500/20 flex items-center gap-1.5 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Author New Rx</span>
                  </button>
                </div>

                {prescriptions.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No Prescriptions Issued"
                    description="You have not authored any patient prescriptions yet. Use the button above to issue a digital prescription."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {prescriptions.map((p) => (
                      <div
                        key={p._id}
                        className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <Badge variant={p.status || 'active'}>{p.status || 'Active'}</Badge>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  setPrescriptionForm({
                                    id: p._id,
                                    patientId: p.patientId?._id || p.patientId,
                                    medication: p.medication,
                                    dosage: p.dosage,
                                    frequency: p.frequency,
                                    instructions: p.instructions || ''
                                  });
                                  setPrescriptionModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeletePrescription(p._id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h4 className="text-lg font-bold text-white">{p.medication}</h4>
                          <p className="text-xs font-semibold text-emerald-400 mb-3">
                            {p.dosage} • {p.frequency}
                          </p>

                          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1 mb-4">
                            <p className="text-slate-400 font-semibold">
                              Patient: <span className="text-white font-bold">{p.patientId?.firstName} {p.patientId?.lastName}</span>
                            </p>
                            {p.instructions && (
                              <p className="text-[11px] text-slate-400">
                                <span className="font-semibold text-slate-300">Notes:</span> {p.instructions}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-[10px] text-slate-500 flex justify-between pt-3 border-t border-slate-800">
                          <span>Issued On:</span>
                          <span>{new Date(p.createdAt || Date.now()).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SCHEDULE CALENDAR */}
            {activeTab === 'calendar' && (
              <AppointmentCalendar
                appointments={appointments}
                role="doctor"
              />
            )}

            {/* TAB 5: DOCTOR PROFILE */}
            {activeTab === 'profile' && (
              <div className="max-w-2xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <Stethoscope className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">Doctor Credentials</h3>
                        <p className="text-xs text-slate-400">Manage your specialty credentials & contact phone</p>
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
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          First Name
                        </label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.firstName}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Last Name
                        </label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.lastName}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Specialty
                        </label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.specialty}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, specialty: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Medical License #
                        </label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.licenseNumber}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, licenseNumber: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Email Address
                        </label>
                        <input
                          type="email"
                          disabled={!isEditingProfile}
                          value={profileForm.email}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Contact Phone #
                        </label>
                        <input
                          type="text"
                          disabled={!isEditingProfile}
                          value={profileForm.phoneNumber}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {isEditingProfile && (
                      <div className="flex gap-3 pt-4 border-t border-slate-800">
                        <button
                          type="submit"
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-500/20"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProfile(false);
                            setProfileForm({
                              firstName: doctorProfile?.firstName || '',
                              lastName: doctorProfile?.lastName || '',
                              email: doctorProfile?.email || '',
                              specialty: doctorProfile?.specialty || '',
                              licenseNumber: doctorProfile?.licenseNumber || '',
                              phoneNumber: doctorProfile?.phoneNumber || ''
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

      {/* Author Prescription Modal */}
      {prescriptionModalOpen && (
        <Modal
          isOpen={prescriptionModalOpen}
          onClose={() => setPrescriptionModalOpen(false)}
          title={prescriptionForm.id ? "Update Prescription" : "Author Electronic Prescription"}
          subtitle="Generate verifiable medication script"
          icon={FileText}
        >
          <form onSubmit={handleSavePrescription} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Select Patient
              </label>
              <select
                required
                value={prescriptionForm.patientId}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, patientId: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none"
              >
                <option value="">-- Choose patient --</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Medication Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Amoxicillin 500mg"
                value={prescriptionForm.medication}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, medication: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Dosage
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 Tablet (500mg)"
                  value={prescriptionForm.dosage}
                  onChange={(e) => setPrescriptionForm(prev => ({ ...prev, dosage: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Frequency
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Twice daily after meals"
                  value={prescriptionForm.frequency}
                  onChange={(e) => setPrescriptionForm(prev => ({ ...prev, frequency: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Special Instructions (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Take with full glass of water. Complete 7 day antibiotic course."
                value={prescriptionForm.instructions}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, instructions: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <button
                type="submit"
                disabled={savingPrescription}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white text-xs font-bold shadow-md shadow-cyan-500/25 transition-all"
              >
                {savingPrescription ? 'Saving...' : prescriptionForm.id ? 'Save Updates' : 'Issue Prescription'}
              </button>
              <button
                type="button"
                onClick={() => setPrescriptionModalOpen(false)}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Complete Consultation Notes Modal */}
      {selectedApptForAction && (
        <Modal
          isOpen={!!selectedApptForAction}
          onClose={() => setSelectedApptForAction(null)}
          title="Complete Consultation"
          subtitle={`Patient: ${selectedApptForAction.patientId?.firstName} ${selectedApptForAction.patientId?.lastName}`}
          icon={CheckCircle2}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Add any medical assessment notes, diagnostic summary, or advice for the patient before marking this consultation as complete.
            </p>

            <textarea
              rows={4}
              placeholder="e.g. Patient presents with seasonal allergies. Prescribed antihistamines and recommended follow-up in 2 weeks."
              value={consultationNotes}
              onChange={(e) => setConsultationNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-cyan-500 outline-none"
            />

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => handleUpdateStatus(selectedApptForAction._id, 'completed', consultationNotes)}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Consultation Complete</span>
              </button>
              <button
                onClick={() => setSelectedApptForAction(null)}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}