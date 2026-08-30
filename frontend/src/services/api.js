const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

/**
 * Universal request wrapper handling headers, JWT injection, and 401 auto-cleanup
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    
    // Handle 401 Unauthorized globally
    if (response.status === 401) {
      // If token expired or invalid, clear and notify listeners
      if (token) {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userData');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (error) {
    console.error(`[MedFlowX API Error] ${endpoint}:`, error.message);
    throw error;
  }
}

// Authentication Service
export const authAPI = {
  login: (email, password, role) => request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, role })
  }),
  signup: (userData) => request('/signup', {
    method: 'POST',
    body: JSON.stringify(userData)
  })
};

// Admin Service
export const adminAPI = {
  getProfile: () => request('/admin/profile'),
  updateProfile: (data) => request('/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  getAnalyticsSummary: () => request('/admin/analytics-summary'),
  getTotalDoctors: () => request('/admin/total-doctors'),
  getTotalPatients: () => request('/admin/total-patients'),
  getDoctorOverview: () => request('/admin/doctor-overview'),
  getPatientOverview: () => request('/admin/patient-overview'),
  getAllAppointments: () => request('/admin/all-appointments'),
  addDoctor: (doctorData) => request('/admin/add-doctor', {
    method: 'POST',
    body: JSON.stringify(doctorData)
  }),
  addAdmin: (adminData) => request('/admin/add-admin', {
    method: 'POST',
    body: JSON.stringify(adminData)
  }),
  deleteDoctor: (doctorId) => request(`/admin/doctors/${doctorId}`, {
    method: 'DELETE'
  })
};

// Doctor Service
export const doctorAPI = {
  getAll: () => request('/doctor/all'),
  getProfile: () => request('/doctor/profile'),
  updateProfile: (data) => request('/doctor/profile', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  getPatientsWithAppointments: () => request('/doctor/patients-with-appointments'),
  getAvailableSlots: (date) => request(`/doctor/available-slots?date=${encodeURIComponent(date)}`),
  scheduleAppointment: (data) => request('/doctor/schedule-appointment', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getAppointments: (view = 'all') => request(`/doctor/appointments?view=${view}`),
  updateAppointmentStatus: (id, status, notes = '', cancellationReason = '') => request(`/doctor/appointments/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, notes, cancellationReason })
  }),
  prescribeMedication: (data) => request('/doctor/prescribe-medication', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getPrescriptions: (patientId = null) => 
    patientId ? request(`/doctor/prescriptions/${patientId}`) : request('/doctor/prescriptions'),
  updatePrescription: (id, data) => request(`/doctor/prescriptions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deletePrescription: (id) => request(`/doctor/prescriptions/${id}`, {
    method: 'DELETE'
  })
};

// Patient Service
export const patientAPI = {
  getProfile: () => request('/patient/profile'),
  updateProfile: (data) => request('/patient/profile', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  getAvailableSlots: (doctorId, date) => 
    request(`/patient/available-slots?doctorId=${doctorId}&date=${encodeURIComponent(date)}`),
  bookAppointment: (data) => request('/patient/book-appointment', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  cancelAppointment: (id, cancellationReason) => request(`/patient/appointments/${id}/cancel`, {
    method: 'PUT',
    body: JSON.stringify({ cancellationReason })
  }),
  getAppointments: (view = 'all') => request(`/patient/appointments?view=${view}`),
  getCareTeam: () => request('/patient/care-team'),
  getPrescriptions: () => request('/patient/prescriptions')
};

// Analytics Service
export const analyticsAPI = {
  getHealth: () => request('/analytics/health')
};

const api = {
  auth: authAPI,
  admin: adminAPI,
  doctor: doctorAPI,
  patient: patientAPI,
  analytics: analyticsAPI
};

export default api;
