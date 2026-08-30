import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  FileText, 
  User, 
  Users, 
  Stethoscope, 
  Plus, 
  Activity, 
  CheckCircle2, 
  Search, 
  Filter, 
  Printer, 
  HeartPulse
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { patientAPI, doctorAPI } from '../services/api';
import Navbar from './common/Navbar';
import StatCard from './common/StatCard';
import Badge from './common/Badge';
import Modal from './common/Modal';
import SkeletonLoader from './common/SkeletonLoader';
import EmptyState from './common/EmptyState';
import AppointmentCalendar from './calendar/AppointmentCalendar';

export default function PatientDashboard() {
  const { user, updateUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [careTeam, setCareTeam] = useState([]);

  // Booking Form State
  const [bookingData, setBookingData] = useState({
    doctorId: '',
    date: '',
    time: '',
    reason: ''
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', email: '' });

  // Prescription View Modal State
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  // Appointment History Filter & Search State
  const [historySearch, setHistorySearch] = useState('');
  const [historyStatusFilter, setHistoryStatusFilter] = useState('all');

  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'book', label: 'Book Appointment', icon: Plus },
    { id: 'calendar', label: 'Calendar View', icon: CalendarIcon },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    { id: 'history', label: 'Consultation History', icon: Clock },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const loadAllPatientData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, doctorsRes, appointmentsRes, prescriptionsRes, careTeamRes] = await Promise.all([
        patientAPI.getProfile().catch(() => null),
        doctorAPI.getAll().catch(() => []),
        patientAPI.getAppointments('all').catch(() => []),
        patientAPI.getPrescriptions().catch(() => []),
        patientAPI.getCareTeam().catch(() => [])
      ]);

      if (profileRes) {
        setProfile(profileRes);
        setProfileForm({
          firstName: profileRes.firstName || '',
          lastName: profileRes.lastName || '',
          email: profileRes.email || ''
        });
      }
      setDoctors(doctorsRes || []);
      setAppointments(appointmentsRes || []);
      setPrescriptions(prescriptionsRes || []);
      setCareTeam(careTeamRes || []);
    } catch (err) {
      toastError('Failed to load patient records.');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadAllPatientData();
  }, [loadAllPatientData]);

  // Fetch slots whenever doctorId or date changes
  const handleDoctorOrDateChange = async (docId, dateStr) => {
    if (!docId || !dateStr) {
      setAvailableSlots([]);
      return;
    }
    setLoadingSlots(true);
    try {
      const slots = await patientAPI.getAvailableSlots(docId, dateStr);
      setAvailableSlots(slots || []);
    } catch (err) {
      toastError('Could not fetch available doctor time slots.');
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingData.doctorId || !bookingData.date || !bookingData.time || !bookingData.reason) {
      toastError('Please complete all booking fields.');
      return;
    }

    setBookingLoading(true);
    try {
      await patientAPI.bookAppointment(bookingData);
      success('Consultation booked successfully!');
      
      // Reset booking form
      setBookingData({ doctorId: '', date: '', time: '', reason: '' });
      setAvailableSlots([]);
      
      // Refresh appointment lists
      const refreshedAppts = await patientAPI.getAppointments('all');
      setAppointments(refreshedAppts || []);
      setActiveTab('calendar');
    } catch (err) {
      toastError(err.message || 'Failed to book appointment.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you wish to cancel this scheduled consultation?')) return;
    try {
      await patientAPI.cancelAppointment(id, 'Cancelled by patient');
      success('Appointment cancelled.');
      const refreshed = await patientAPI.getAppointments('all');
      setAppointments(refreshed || []);
    } catch (err) {
      toastError(err.message || 'Error cancelling appointment.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await patientAPI.updateProfile(profileForm);
      if (res.patient) {
        setProfile(res.patient);
        updateUser(res.patient);
        setIsEditingProfile(false);
        success('Profile updated successfully.');
      }
    } catch (err) {
      toastError(err.message || 'Failed to update profile.');
    }
  };

  // Next upcoming appointment
  const now = new Date();
  const upcomingAppointments = appointments
    .filter(a => new Date(a.date) >= now && a.status !== 'cancelled')
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const nextAppt = upcomingAppointments[0];

  // Filtered History
  const filteredHistory = appointments.filter(appt => {
    const doctorName = `${appt.doctorId?.firstName || ''} ${appt.doctorId?.lastName || ''}`.toLowerCase();
    const specialty = (appt.doctorId?.specialty || '').toLowerCase();
    const reason = (appt.reason || '').toLowerCase();
    const query = historySearch.toLowerCase();

    const matchesSearch = doctorName.includes(query) || specialty.includes(query) || reason.includes(query);
    const matchesStatus = historyStatusFilter === 'all' || appt.status === historyStatusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      <Navbar tabs={navTabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">
              <HeartPulse className="w-4 h-4 text-cyan-400" />
              <span>Patient Care Console</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-heading">
              Welcome, <span className="gradient-text-cyan">{profile?.firstName || user?.firstName || 'Patient'} {profile?.lastName || user?.lastName}</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage your clinical schedules, medical records, and healthcare consultations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('book')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              <span>Book Consultation</span>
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
            {/* TAB 1: DASHBOARD OVERVIEW */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Stats KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Upcoming Visits"
                    value={upcomingAppointments.length}
                    subtitle={nextAppt ? `Next: ${new Date(nextAppt.date).toLocaleDateString()} @ ${nextAppt.time}` : 'No upcoming visits'}
                    icon={CalendarIcon}
                    color="cyan"
                  />
                  <StatCard
                    title="Active Prescriptions"
                    value={prescriptions.filter(p => p.status !== 'discontinued').length}
                    subtitle="Authored by medical team"
                    icon={FileText}
                    color="emerald"
                  />
                  <StatCard
                    title="Care Team Doctors"
                    value={careTeam.length}
                    subtitle="Consulted specialists"
                    icon={Stethoscope}
                    color="purple"
                  />
                  <StatCard
                    title="Total Consultations"
                    value={appointments.length}
                    subtitle="Complete appointment history"
                    icon={Clock}
                    color="blue"
                  />
                </div>

                {/* Main Dashboard Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Next Consultation Spotlight */}
                  <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            <Clock className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white">Next Upcoming Consultation</h3>
                            <p className="text-xs text-slate-400">Scheduled clinical appointment</p>
                          </div>
                        </div>
                        {nextAppt && (
                          <Badge variant={nextAppt.status || 'scheduled'}>
                            {nextAppt.status}
                          </Badge>
                        )}
                      </div>

                      {nextAppt ? (
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl bg-cyan-600/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                                <Stethoscope className="w-6 h-6" />
                              </div>
                              <div>
                                <h4 className="text-base font-bold text-white">
                                  Dr. {nextAppt.doctorId?.firstName} {nextAppt.doctorId?.lastName}
                                </h4>
                                <p className="text-xs font-semibold text-cyan-400 capitalize">
                                  {nextAppt.doctorId?.specialty} Specialist
                                </p>
                              </div>
                            </div>

                            <div className="text-left sm:text-right">
                              <div className="text-sm font-bold text-white">
                                {new Date(nextAppt.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                              </div>
                              <div className="text-xs font-semibold text-cyan-400">
                                {nextAppt.time}
                              </div>
                            </div>
                          </div>

                          <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reason for Visit</p>
                            <p className="text-sm text-slate-200">{nextAppt.reason}</p>
                          </div>
                        </div>
                      ) : (
                        <EmptyState
                          icon={CalendarIcon}
                          title="No upcoming consultations"
                          description="You have no appointments scheduled. Choose a doctor to book your next visit."
                          actionLabel="Book an Appointment"
                          onAction={() => setActiveTab('book')}
                        />
                      )}
                    </div>

                    {nextAppt && (
                      <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-400">Need to make adjustments?</span>
                        <button
                          onClick={() => handleCancelAppointment(nextAppt._id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-all"
                        >
                          Cancel Appointment
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Care Team Specialists */}
                  <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Your Care Team</h3>
                            <p className="text-xs text-slate-400">Doctors you have consulted</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-400">{careTeam.length}</span>
                      </div>

                      {careTeam.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-8">
                          No doctor records yet. Your care team will populate here as you book appointments.
                        </p>
                      ) : (
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                          {careTeam.map((doc) => (
                            <div
                              key={doc._id}
                              className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between hover:border-purple-500/30 transition-all"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs">
                                  {doc.firstName[0]}{doc.lastName[0]}
                                </div>
                                <div>
                                  <h5 className="text-xs font-bold text-white">
                                    Dr. {doc.firstName} {doc.lastName}
                                  </h5>
                                  <p className="text-[11px] text-purple-300 capitalize">{doc.specialty}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  setBookingData(prev => ({ ...prev, doctorId: doc._id }));
                                  setActiveTab('book');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-purple-600 text-slate-200 hover:text-white text-[11px] font-semibold transition-all"
                              >
                                Book
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: APPOINTMENT BOOKING */}
            {activeTab === 'book' && (
              <div className="max-w-3xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-800">
                    <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-md">
                      <Plus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-white tracking-tight">Book Clinical Consultation</h3>
                      <p className="text-xs text-slate-400">Select a specialist and pick an open time slot</p>
                    </div>
                  </div>

                  <form onSubmit={handleBookingSubmit} className="space-y-6">
                    {/* Doctor Picker */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        1. Select Doctor & Specialty
                      </label>
                      <select
                        required
                        value={bookingData.doctorId}
                        onChange={(e) => {
                          const docId = e.target.value;
                          setBookingData(prev => ({ ...prev, doctorId: docId }));
                          handleDoctorOrDateChange(docId, bookingData.date);
                        }}
                        className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
                      >
                        <option value="">-- Choose a doctor --</option>
                        {doctors.map((doc) => (
                          <option key={doc._id} value={doc._id}>
                            Dr. {doc.firstName} {doc.lastName} — {doc.specialty}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Date Picker */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        2. Appointment Date
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={bookingData.date}
                        onChange={(e) => {
                          const dateVal = e.target.value;
                          setBookingData(prev => ({ ...prev, date: dateVal }));
                          handleDoctorOrDateChange(bookingData.doctorId, dateVal);
                        }}
                        className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
                      />
                    </div>

                    {/* Time Slot Selector */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                          3. Available Time Slot
                        </label>
                        {loadingSlots && (
                          <span className="text-xs text-cyan-400 flex items-center gap-1">
                            <Activity className="w-3.5 h-3.5 animate-spin" /> Checking live availability...
                          </span>
                        )}
                      </div>

                      {!bookingData.doctorId || !bookingData.date ? (
                        <p className="text-xs text-slate-500 bg-slate-950/40 p-4 rounded-xl border border-slate-800 text-center">
                          Please select a doctor and appointment date to view available time slots.
                        </p>
                      ) : availableSlots.length === 0 && !loadingSlots ? (
                        <p className="text-xs text-rose-400 bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-center font-medium">
                          No available slots for this doctor on the selected date. Please pick another date.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setBookingData(prev => ({ ...prev, time: slot }))}
                              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                bookingData.time === slot
                                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/25 font-extrabold'
                                  : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>{slot}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Reason for visit */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        4. Reason for Consultation
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={bookingData.reason}
                        onChange={(e) => setBookingData(prev => ({ ...prev, reason: e.target.value }))}
                        placeholder="Please describe your health symptoms, medical condition, or reason for visit..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={bookingLoading || !bookingData.time}
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-40"
                    >
                      {bookingLoading ? (
                        <Activity className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Confirm & Book Consultation</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: CALENDAR VIEW */}
            {activeTab === 'calendar' && (
              <AppointmentCalendar
                appointments={appointments}
                role="patient"
                onBookOnDate={(dateStr) => {
                  setBookingData(prev => ({ ...prev, date: dateStr }));
                  setActiveTab('book');
                }}
              />
            )}

            {/* TAB 4: PRESCRIPTIONS */}
            {activeTab === 'prescriptions' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-extrabold text-white">My Medical Prescriptions</h3>
                    <p className="text-xs text-slate-400">Prescribed medications and dosage regimens</p>
                  </div>
                  <Badge variant="emerald">{prescriptions.length} Records</Badge>
                </div>

                {prescriptions.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No Prescriptions on File"
                    description="You currently have no prescribed medications. Once a doctor issues a prescription, it will appear here."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {prescriptions.map((p) => (
                      <div
                        key={p._id}
                        className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-4">
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <FileText className="w-5 h-5" />
                            </div>
                            <Badge variant={p.status || 'active'}>{p.status || 'Active'}</Badge>
                          </div>

                          <h4 className="text-lg font-bold text-white mb-1">{p.medication}</h4>
                          <p className="text-xs font-semibold text-emerald-400 mb-4">
                            {p.dosage} • {p.frequency}
                          </p>

                          {p.instructions && (
                            <p className="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 mb-4">
                              <span className="font-semibold text-slate-300">Instructions:</span> {p.instructions}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                          <span>
                            Dr. {p.doctorId?.firstName} {p.doctorId?.lastName}
                          </span>
                          <button
                            onClick={() => setSelectedPrescription(p)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
                          >
                            View & Print
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: CONSULTATION HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                {/* Search and Status Filters */}
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search doctor, specialty, or reason..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:border-cyan-500 outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <select
                      value={historyStatusFilter}
                      onChange={(e) => setHistoryStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none focus:border-cyan-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <EmptyState
                    icon={Clock}
                    title="No Matching Consultation History"
                    description="No appointments found matching your search and filter criteria."
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredHistory.map((appt) => (
                      <div
                        key={appt._id}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Stethoscope className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-base font-bold text-white">
                                Dr. {appt.doctorId?.firstName} {appt.doctorId?.lastName}
                              </h4>
                              <span className="text-xs font-semibold text-cyan-400">
                                ({appt.doctorId?.specialty || 'Specialist'})
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mb-1">
                              <span className="font-semibold text-slate-400">Reason:</span> {appt.reason}
                            </p>
                            {appt.notes && (
                              <p className="text-xs text-emerald-400">
                                <span className="font-semibold text-slate-400">Doctor Note:</span> {appt.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800">
                          <div className="text-left sm:text-right">
                            <div className="text-xs font-bold text-white">
                              {new Date(appt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {appt.time}
                            </div>
                          </div>
                          <Badge variant={appt.status || 'scheduled'} size="sm">
                            {appt.status || 'Scheduled'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: PROFILE SETTINGS */}
            {activeTab === 'profile' && (
              <div className="max-w-2xl mx-auto">
                <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">Patient Profile</h3>
                        <p className="text-xs text-slate-400">Personal contact information & demographics</p>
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
                              firstName: profile?.firstName || '',
                              lastName: profile?.lastName || '',
                              email: profile?.email || ''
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

      {/* Prescription Print Modal */}
      {selectedPrescription && (
        <Modal
          isOpen={!!selectedPrescription}
          onClose={() => setSelectedPrescription(null)}
          title="Medical Prescription Record"
          subtitle="Authorized Electronic Health Document"
          icon={FileText}
        >
          <div className="space-y-6 text-slate-200">
            {/* Header info */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-slate-400">Attending Physician</p>
                <p className="text-base font-extrabold text-white">
                  Dr. {selectedPrescription.doctorId?.firstName} {selectedPrescription.doctorId?.lastName}
                </p>
                <p className="text-xs text-cyan-400 capitalize">{selectedPrescription.doctorId?.specialty}</p>
              </div>
              <Badge variant={selectedPrescription.status || 'active'}>
                {selectedPrescription.status || 'Active'}
              </Badge>
            </div>

            {/* Medication Box */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-100">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">Medication Name</p>
              <h4 className="text-xl font-black text-white">{selectedPrescription.medication}</h4>
              <div className="flex gap-4 mt-2 text-sm font-semibold">
                <span>Dosage: {selectedPrescription.dosage}</span>
                <span>•</span>
                <span>Frequency: {selectedPrescription.frequency}</span>
              </div>
            </div>

            {selectedPrescription.instructions && (
              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Special Instructions</p>
                <p className="text-sm text-slate-300">{selectedPrescription.instructions}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-2 border border-slate-700 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print Prescription</span>
              </button>
              <button
                onClick={() => setSelectedPrescription(null)}
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}