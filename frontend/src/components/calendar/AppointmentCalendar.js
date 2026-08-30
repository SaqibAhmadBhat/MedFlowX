import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, Stethoscope } from 'lucide-react';
import Badge from '../common/Badge';

const AppointmentCalendar = ({ appointments = [], onSelectDate, onBookOnDate, role = 'patient' }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDaysInMonth = new Date(year, month, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Helper to format date string YYYY-MM-DD
  const formatDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Map appointments to date keys
  const appointmentsByDate = appointments.reduce((acc, app) => {
    if (!app.date) return acc;
    const dateObj = new Date(app.date);
    const dateKey = formatDateStr(dateObj);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(app);
    return acc;
  }, {});

  const selectedDateKey = formatDateStr(selectedDate);
  const selectedDayAppointments = appointmentsByDate[selectedDateKey] || [];

  // Generate calendar days
  const calendarDays = [];

  // Padding for previous month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevDaysInMonth - i;
    calendarDays.push({
      day: dayNum,
      isCurrentMonth: false,
      date: new Date(year, month - 1, dayNum)
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(year, month, i)
    });
  }

  // Padding for next month
  const totalSlots = Math.ceil(calendarDays.length / 7) * 7;
  const nextMonthPadding = totalSlots - calendarDays.length;
  for (let i = 1; i <= nextMonthPadding; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(year, month + 1, i)
    });
  }

  const isToday = (d) => {
    const today = new Date();
    return d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();
  };

  const isSelected = (d) => {
    return d.getDate() === selectedDate.getDate() &&
      d.getMonth() === selectedDate.getMonth() &&
      d.getFullYear() === selectedDate.getFullYear();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar Grid Box */}
      <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {monthNames[month]} <span className="text-cyan-400">{year}</span>
              </h3>
              <p className="text-xs text-slate-400">Interactive Consultation Calendar</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const now = new Date();
                setCurrentDate(now);
                setSelectedDate(now);
              }}
              className="px-3 py-1 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Calendar Day Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((item, index) => {
            const dateStr = formatDateStr(item.date);
            const dayAppts = appointmentsByDate[dateStr] || [];
            const hasAppts = dayAppts.length > 0;
            const selected = isSelected(item.date);
            const today = isToday(item.date);

            return (
              <button
                key={index}
                onClick={() => {
                  setSelectedDate(item.date);
                  if (onSelectDate) onSelectDate(item.date);
                }}
                className={`relative h-16 sm:h-20 p-2 rounded-xl flex flex-col justify-between items-start transition-all duration-200 border text-left ${
                  selected
                    ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-500/40'
                    : today
                    ? 'bg-blue-600/10 border-blue-500/50 text-blue-300 hover:bg-blue-600/20'
                    : item.isCurrentMonth
                    ? 'bg-slate-800/40 border-slate-800 text-slate-200 hover:bg-slate-800 hover:border-slate-700'
                    : 'bg-slate-900/20 border-transparent text-slate-600 hover:text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-xs font-bold ${today && !selected ? 'text-blue-400' : ''}`}>
                    {item.day}
                  </span>
                  {today && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                  )}
                </div>

                {hasAppts && (
                  <div className="flex items-center gap-1 w-full overflow-hidden">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 truncate">
                      {dayAppts.length} {dayAppts.length === 1 ? 'Appt' : 'Appts'}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Schedule Side Panel */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Selected Schedule</p>
              <h4 className="text-lg font-bold text-white">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </h4>
            </div>
            {onBookOnDate && role === 'patient' && (
              <button
                onClick={() => onBookOnDate(formatDateStr(selectedDate))}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-500/20"
              >
                + Book Slot
              </button>
            )}
          </div>

          {selectedDayAppointments.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <CalendarIcon className="w-10 h-10 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-300">No appointments scheduled</p>
              <p className="text-xs text-slate-500 mt-1">This date has full availability.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {selectedDayAppointments.map((appt) => (
                <div
                  key={appt._id}
                  className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 hover:border-cyan-500/40 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{appt.time}</span>
                    </div>
                    <Badge variant={appt.status || 'scheduled'} size="sm">
                      {appt.status || 'Scheduled'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-200 font-semibold">
                    {role === 'patient' ? (
                      <>
                        <Stethoscope className="w-4 h-4 text-slate-400" />
                        <span>Dr. {appt.doctorId?.firstName} {appt.doctorId?.lastName}</span>
                      </>
                    ) : (
                      <>
                        <User className="w-4 h-4 text-slate-400" />
                        <span>{appt.patientId?.firstName} {appt.patientId?.lastName}</span>
                      </>
                    )}
                  </div>

                  {appt.reason && (
                    <p className="text-xs text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="font-semibold text-slate-300">Reason:</span> {appt.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Total Month Consultations:</span>
          <span className="font-bold text-slate-300">{appointments.length}</span>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;
