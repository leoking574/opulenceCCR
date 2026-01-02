
import React, { useState, useEffect, useRef } from 'react';
import { MOCK_APPOINTMENTS, MOCK_CLIENTS, BODY_AREAS, MOCK_STAFF, saveSystemState } from '../constants';
import { ChevronLeft, ChevronRight, Clock, Globe, CheckCircle, XCircle, Plus, X, Calendar as CalendarIcon, User, MapPin, MoreHorizontal, DollarSign, UserPlus, AlertCircle, RefreshCw, ArrowRight, LayoutGrid, Columns, Calendar, Tag, Star } from 'lucide-react';
import { Appointment, Client, ClientStatus, ClientRole } from '../types';
import { useNavigate, useLocation } from 'react-router-dom';

const CalendarPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const gridRef = useRef<HTMLDivElement>(null);
  const staff = MOCK_STAFF.map(s => s.name);
  const startHour = 9;
  const endHour = 17; // 5 PM
  const totalHours = endHour - startHour + 1;
  const hours = Array.from({ length: totalHours }, (_, i) => i + startHour); 
  
  // View State
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('day');
  // Initialize date normalized to local midnight to prevent TZ drifts
  const [currentDate, setCurrentDate] = useState(() => {
      const d = new Date();
      d.setHours(0,0,0,0);
      return d;
  });
  
  // Current Time Line State
  const [now, setNow] = useState(new Date());

  // Initialize from the global mock, but keep local state for UI updates
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [showPending, setShowPending] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  
  // Derived state for pending requests
  const pendingRequests = appointments.filter(a => a.status === 'Pending' && a.source === 'Website');

  // Drag State
  const [dragState, setDragState] = useState<{
      id: string;
      startX: number;
      startY: number;
      originalTop: number;
      originalLeft: number;
      currentX: number;
      currentY: number;
      hasMoved: boolean; 
  } | null>(null);

  // Notification State
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Rebooking Context State
  const [rebookingContext, setRebookingContext] = useState<{clientId: string, clientName: string, service: string, suggestedWeeks?: number} | null>(null);
  const [rebookTargetDate, setRebookTargetDate] = useState<Date | null>(null);

  // Booking Form State
  const [isNewPatient, setIsNewPatient] = useState(false);
  
  // --- TIMEZONE SAFE DATE HELPER ---
  // Returns YYYY-MM-DD for the LOCAL date of the user
  const formatDateKey = (date: Date) => {
      // en-CA outputs YYYY-MM-DD in local time
      return date.toLocaleDateString('en-CA');
  };

  const [newBooking, setNewBooking] = useState({
      client: '',
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      service: '',
      staff: staff.length > 0 ? staff[0] : '', // Default to first staff if available
      date: formatDateKey(new Date()),
      time: '10:00'
  });

  const formatDisplayDate = (date: Date) => {
      if (viewMode === 'month') return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };
  
  const getWeekDates = (baseDate: Date) => {
      const dates = [];
      const start = new Date(baseDate);
      start.setDate(start.getDate() - start.getDay() + 1); // Start on Monday
      for (let i = 0; i < 7; i++) {
          const d = new Date(start);
          d.setDate(start.getDate() + i);
          dates.push(d);
      }
      return dates;
  };

  const getMonthDays = (baseDate: Date) => {
      const year = baseDate.getFullYear();
      const month = baseDate.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      const days: (Date | null)[] = [];
      
      for (let i = 0; i < firstDay.getDay(); i++) {
          days.push(null);
      }
      
      for (let i = 1; i <= lastDay.getDate(); i++) {
          days.push(new Date(year, month, i));
      }
      return days;
  };

  const getTimeFromPixels = (pixels: number) => {
    const totalHours = pixels / 128;
    let hour = Math.floor(totalHours) + startHour;
    let minutes = Math.round((totalHours % 1) * 60);
    
    // Snap to 15
    const remainder = minutes % 15;
    if (remainder > 7) minutes += (15 - remainder);
    else minutes -= remainder;
    
    if (minutes === 60) {
        hour += 1;
        minutes = 0;
    }
    
    // Boundaries
    if (hour < startHour) { hour = startHour; minutes = 0; }
    if (hour > endHour) { hour = endHour; minutes = 0; } 
    
    return `${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  // Update current time line every minute
  useEffect(() => {
      const interval = setInterval(() => setNow(new Date()), 60000);
      return () => clearInterval(interval);
  }, []);

  // Update booking date when calendar date changes
  useEffect(() => {
      setNewBooking(prev => ({ ...prev, date: formatDateKey(currentDate) }));
  }, [currentDate]);

  // Handle Drag Events
  useEffect(() => {
    const handleGlobalMove = (e: MouseEvent) => {
        if (!dragState) return;
        
        const dx = Math.abs(e.clientX - dragState.startX);
        const dy = Math.abs(e.clientY - dragState.startY);
        const hasMoved = dragState.hasMoved || dx > 5 || dy > 5; // 5px threshold

        setDragState(prev => prev ? ({ 
            ...prev, 
            currentX: e.clientX, 
            currentY: e.clientY,
            hasMoved 
        }) : null);
    };

    const handleGlobalUp = (e: MouseEvent) => {
        if (!dragState) return;
        
        // CLICK HANDLER: If we haven't moved significantly, treat as click
        if (!dragState.hasMoved) {
            const appt = appointments.find(a => a.id === dragState.id);
            if (appt) setSelectedAppointment(appt);
            setDragState(null);
            return;
        }

        // DROP HANDLER
        const gridRect = gridRef.current?.getBoundingClientRect();
        if (gridRect) {
            const deltaY = e.clientY - dragState.startY;
            const deltaX = e.clientX - dragState.startX;
            
            const finalTop = dragState.originalTop + deltaY;
            const finalLeft = dragState.originalLeft + deltaX; 
            
            const newTime = getTimeFromPixels(finalTop);
            
            const gridWidth = gridRect.width - 80;
            const numCols = viewMode === 'day' ? staff.length : 7;
            const colWidth = gridWidth / numCols;
            
            const xInCols = finalLeft - 80;
            let colIndex = Math.floor((xInCols + (colWidth/2)) / colWidth); 
            
            if (colIndex < 0) colIndex = 0;
            if (colIndex >= numCols) colIndex = numCols - 1;
            
            let newStaff = '';
            let newDate = '';
            
            if (viewMode === 'day') {
                newStaff = staff[colIndex];
                newDate = formatDateKey(currentDate);
            } else {
                const weekDates = getWeekDates(currentDate);
                newDate = formatDateKey(weekDates[colIndex]);
            }

            const appointmentToUpdate = appointments.find(a => a.id === dragState.id);
            if (appointmentToUpdate) {
                if (appointmentToUpdate.time !== newTime || 
                   (viewMode === 'day' && appointmentToUpdate.staff !== newStaff) ||
                   (viewMode === 'week' && appointmentToUpdate.date !== newDate)) 
                {
                    const updatedAppt = {
                        ...appointmentToUpdate,
                        time: newTime,
                        ...(viewMode === 'day' ? { staff: newStaff } : {}),
                        ...(viewMode === 'week' ? { date: newDate } : {})
                    };
                    
                    setAppointments(prev => prev.map(a => a.id === updatedAppt.id ? updatedAppt : a));
                    
                    // Update global mock
                    const globalIdx = MOCK_APPOINTMENTS.findIndex(a => a.id === updatedAppt.id);
                    if (globalIdx >= 0) MOCK_APPOINTMENTS[globalIdx] = updatedAppt;
                    
                    saveSystemState(); // PERSIST
                    showNotification(`Rescheduled to ${newTime}`);
                }
            }
        }
        
        setDragState(null);
    };

    if (dragState) {
        window.addEventListener('mousemove', handleGlobalMove);
        window.addEventListener('mouseup', handleGlobalUp);
    }
    
    return () => {
        window.removeEventListener('mousemove', handleGlobalMove);
        window.removeEventListener('mouseup', handleGlobalUp);
    }
  }, [dragState, viewMode, currentDate, appointments]);

  // Handle incoming rebooking request from Checkout
  useEffect(() => {
      if (location.state && location.state.preselectClientId) {
          const client = MOCK_CLIENTS.find(c => c.id === location.state.preselectClientId);
          
          if (client) {
             const serviceName = location.state.preselectService || '';
             // Find service protocol frequency
             const serviceDef = BODY_AREAS.find(b => b.name === serviceName);
             let weeks = 0;
             
             // CHECK FOR OVERRIDE FIRST (From Checkout Adjustment)
             if (location.state.overrideWeeks !== undefined) {
                 weeks = location.state.overrideWeeks;
             } else if (serviceDef && serviceDef.frequency) {
                 const freq = serviceDef.frequency.toLowerCase();
                 if (freq.includes('weekly')) {
                     weeks = 1;
                 } else if (freq.includes('month')) {
                     weeks = 4;
                 } else {
                     const matches = freq.match(/(\d+)/);
                     if (matches && matches[0]) {
                         weeks = parseInt(matches[0]);
                     }
                 }
             }

             setRebookingContext({
                 clientId: client.id,
                 clientName: `${client.firstName} ${client.lastName}`,
                 service: serviceName,
                 suggestedWeeks: weeks
             });
             
             if (weeks > 0) {
                 // AUTO JUMP LOGIC
                 const targetDate = new Date(); 
                 targetDate.setDate(targetDate.getDate() + (weeks * 7));
                 targetDate.setHours(0, 0, 0, 0); // Normalize to midnight
                 
                 setCurrentDate(targetDate);
                 setRebookTargetDate(targetDate);
                 setViewMode('week'); 
                 showNotification(`Jumped ${weeks} weeks ahead to ideal follow-up.`, 'info');
             } else {
                 showNotification(`Rebooking Mode: Select a time slot for ${client.firstName}`, 'info');
             }
          }

          window.history.replaceState({}, document.title);
      }
  }, [location]);

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
      setNotification({ message, type });
      setTimeout(() => setNotification(null), 4000);
  };

  const handleSync = () => {
      setIsSyncing(true);
      setTimeout(() => {
          setIsSyncing(false);
          showNotification("Synced with Google & Outlook Calendars");
      }, 1500);
  };

  const handlePrev = () => {
      const newDate = new Date(currentDate);
      if (viewMode === 'day') newDate.setDate(currentDate.getDate() - 1);
      else if (viewMode === 'week') newDate.setDate(currentDate.getDate() - 7);
      else newDate.setMonth(currentDate.getMonth() - 1);
      setCurrentDate(newDate);
  };

  const handleNext = () => {
      const newDate = new Date(currentDate);
      if (viewMode === 'day') newDate.setDate(currentDate.getDate() + 1);
      else if (viewMode === 'week') newDate.setDate(currentDate.getDate() + 7);
      else newDate.setMonth(currentDate.getMonth() + 1);
      setCurrentDate(newDate);
  };

  const handleJumpWeeks = (weeks: number) => {
      const newDate = new Date(); 
      newDate.setDate(newDate.getDate() + (weeks * 7));
      newDate.setHours(0, 0, 0, 0);
      
      setCurrentDate(newDate);
      setRebookTargetDate(newDate);
      setViewMode('week');
      showNotification(`Jumped ${weeks} weeks ahead for protocol compliance.`);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value) {
          const [y, m, d] = e.target.value.split('-').map(Number);
          const localDate = new Date(y, m - 1, d); // Month is 0-indexed
          setCurrentDate(localDate);
      }
  };

  const handleApprove = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Confirmed' } : a));
    const globalAppt = MOCK_APPOINTMENTS.find(a => a.id === id);
    if (globalAppt) globalAppt.status = 'Confirmed';
    saveSystemState();
    showNotification("Web request approved");
  };

  const handleDecline = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
    const globalAppt = MOCK_APPOINTMENTS.find(a => a.id === id);
    if (globalAppt) globalAppt.status = 'Cancelled';
    saveSystemState();
    showNotification("Web request declined", 'info');
  };

  const handleSlotClick = (colIdentifier: string, time: string) => {
      const dateStr = viewMode === 'day' ? formatDateKey(currentDate) : colIdentifier; 
      const staffName = viewMode === 'day' ? colIdentifier : staff[0]; 

      setNewBooking(prev => ({
          ...prev,
          staff: staffName,
          date: dateStr,
          time: time,
          client: rebookingContext ? rebookingContext.clientId : '',
          service: rebookingContext ? rebookingContext.service : prev.service
      }));
      setShowBookingModal(true);
  };

  const handleMonthDayClick = (date: Date) => {
      setCurrentDate(date);
      setViewMode('day'); 
  };

  const onDragStart = (e: React.MouseEvent, appt: Appointment) => {
    e.stopPropagation(); 
    if (viewMode === 'month') return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const gridRect = gridRef.current?.getBoundingClientRect();
    
    if (!gridRect) return;

    setDragState({
        id: appt.id,
        startX: e.clientX,
        startY: e.clientY,
        originalTop: rect.top - gridRect.top + gridRef.current!.scrollTop,
        originalLeft: rect.left - gridRect.left,
        currentX: e.clientX,
        currentY: e.clientY,
        hasMoved: false 
    });
  };

  const handleBookAppointment = (e: React.FormEvent) => {
      e.preventDefault();
      
      let clientId = newBooking.client;
      let clientName = '';

      if (isNewPatient) {
          clientId = Math.random().toString();
          clientName = `${newBooking.firstName} ${newBooking.lastName}`;
          const newProfile: Client = {
              id: clientId,
              firstName: newBooking.firstName,
              lastName: newBooking.lastName,
              email: newBooking.email || 'no-email@example.com',
              phone: newBooking.phone,
              status: ClientStatus.ACTIVE,
              role: ClientRole.PATIENT,
              avatar: `https://ui-avatars.com/api/?name=${newBooking.firstName}+${newBooking.lastName}&background=random`,
              totalSpent: 0,
              walletBalance: 0,
              lastVisit: 'First Visit',
              nextAppt: newBooking.date, 
              interactions: [],
              tags: ['New Patient', 'Walk-In']
          };
          MOCK_CLIENTS.unshift(newProfile);
          showNotification(`New Patient Profile Created: ${clientName}`);
      } else {
          const existingClient = MOCK_CLIENTS.find(c => c.id === newBooking.client);
          clientName = existingClient ? `${existingClient.firstName} ${existingClient.lastName}` : 'Unknown';
          
          // Update client next appointment date in global store
          if (existingClient) {
              existingClient.nextAppt = newBooking.date;
          }

          if (rebookingContext) {
              showNotification('Appointment Booked & Profile Updated');
          } else {
              showNotification('Appointment successfully booked');
          }
      }
      
      const appointment: Appointment = {
          id: Math.random().toString(),
          clientId: clientId,
          clientName: clientName,
          service: newBooking.service,
          date: newBooking.date,
          time: newBooking.time,
          duration: 60,
          staff: newBooking.staff,
          status: 'Confirmed',
          source: isNewPatient ? 'Walk-In' : 'Phone'
      };
      
      // Update local state AND global mock
      setAppointments(prev => [...prev, appointment]);
      MOCK_APPOINTMENTS.push(appointment);
      
      saveSystemState(); // PERSIST

      setShowBookingModal(false);
      
      // Reset form but keep current context so user can continue booking if needed
      setNewBooking({ client: '', firstName: '', lastName: '', phone: '', email: '', service: '', staff: staff.length > 0 ? staff[0] : '', date: formatDateKey(currentDate), time: '10:00' });
      setIsNewPatient(false);
      setRebookingContext(null);
      setRebookTargetDate(null);
  };

  const updateStatus = (status: any) => {
      if (!selectedAppointment) return;
      setAppointments(prev => prev.map(a => a.id === selectedAppointment.id ? { ...a, status } : a));
      const globalAppt = MOCK_APPOINTMENTS.find(a => a.id === selectedAppointment.id);
      if (globalAppt) globalAppt.status = status;
      
      saveSystemState(); // PERSIST

      if(status === 'Checked In') showNotification(`${selectedAppointment.clientName} marked as Checked In`);
      if(status === 'Completed') showNotification('Appointment completed');
      
      setSelectedAppointment(null);
  };

  // Enhanced Color Logic for Appointments
  const getAppointmentStyles = (status: string, source: string, serviceName: string) => {
      let baseClass = 'border-l-4 shadow-sm';
      let tagColor = 'text-gray-500';

      // Status Colors (Backgrounds)
      if (status === 'Pending') baseClass += ' bg-purple-50 border-purple-300 text-purple-900 border-dashed';
      else if (status === 'Checked In') baseClass += ' bg-blue-100 border-blue-600 text-blue-900';
      else if (status === 'Completed') baseClass += ' bg-gray-100 border-gray-400 text-gray-500 grayscale opacity-80';
      else if (status === 'No Show') baseClass += ' bg-red-50 border-red-500 text-red-900';
      else if (source === 'Walk-In') baseClass += ' bg-orange-50 border-orange-500 text-orange-900';
      else baseClass += ' bg-green-50 border-green-500 text-green-900';

      // Service Category Tag Colors
      if (serviceName.includes('Botox') || serviceName.includes('Aerolase')) tagColor = 'text-purple-600';
      else if (serviceName.includes('Facial') || serviceName.includes('Peel')) tagColor = 'text-teal-600';
      else if (serviceName.includes('Body') || serviceName.includes('Emsculpt')) tagColor = 'text-orange-600';

      return { baseClass, tagColor };
  };

  const weekDates = getWeekDates(currentDate);
  const monthDays = getMonthDays(currentDate);

  const generateTimeOptions = () => {
      const options = [];
      for (let h = startHour; h <= endHour; h++) {
          const displayHour = h > 12 ? h - 12 : h;
          const ampm = h >= 12 ? 'PM' : 'AM';
          ['00', '15', '30', '45'].forEach(m => {
              options.push({ value: `${h}:${m}`, label: `${displayHour}:${m} ${ampm}` });
          });
      }
      return options;
  };

  const getCurrentTimePosition = () => {
      const h = now.getHours();
      const m = now.getMinutes();
      if (h < startHour || h > endHour) return -1;
      return (h - startHour) * 128 + (m / 60) * 128;
  };

  const timeLinePos = getCurrentTimePosition();

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col gap-6 relative animate-fade-in">
        
        {notification && (
            <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border ${notification.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`}>
                    <CheckCircle size={18} />
                    <span className="text-sm font-bold">{notification.message}</span>
                </div>
            </div>
        )}

        {rebookingContext && (
            <div className="bg-opulence-500 text-white px-6 py-3 rounded-lg shadow-md flex items-center justify-between animate-fade-in">
                <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-full"><UserPlus size={20} /></div>
                    <div>
                        <p className="font-bold text-sm">Rebooking {rebookingContext.clientName}</p>
                        <p className="text-xs text-opulence-100">Recommended Protocol: {rebookingContext.service}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {rebookingContext.suggestedWeeks && (
                        <button onClick={() => handleJumpWeeks(rebookingContext.suggestedWeeks!)} className="bg-accent-500 text-opulence-900 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-accent-400 flex items-center gap-1 shadow-sm">
                            <ArrowRight size={14}/> Jump {rebookingContext.suggestedWeeks} Wks
                        </button>
                    )}
                    <button onClick={() => handleJumpWeeks(1)} className="bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white/30">+1 Wk</button>
                    <button onClick={() => { setRebookingContext(null); setRebookTargetDate(null); }} className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition-colors ml-2">
                        Cancel <X size={14} />
                    </button>
                </div>
            </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-900">Schedule</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <button onClick={() => setViewMode('day')} className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${viewMode === 'day' ? 'text-opulence-600 font-bold bg-opulence-50' : 'hover:text-gray-900'}`}>
                        <Columns size={14}/> Day
                    </button>
                    <span>|</span>
                    <button onClick={() => setViewMode('week')} className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${viewMode === 'week' ? 'text-opulence-600 font-bold bg-opulence-50' : 'hover:text-gray-900'}`}>
                        <LayoutGrid size={14}/> Week
                    </button>
                    <span>|</span>
                    <button onClick={() => setViewMode('month')} className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${viewMode === 'month' ? 'text-opulence-600 font-bold bg-opulence-50' : 'hover:text-gray-900'}`}>
                        <Calendar size={14}/> Month
                    </button>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 <button onClick={handleSync} className="p-2 text-gray-500 hover:text-opulence-600 hover:bg-opulence-50 rounded-full transition-all" title="Sync">
                     <RefreshCw size={20} className={isSyncing ? 'animate-spin text-opulence-600' : ''} />
                 </button>

                 <div className="flex items-center bg-white border border-gray-200 rounded-lg p-1 relative">
                    <button onClick={handlePrev} className="p-1 hover:bg-gray-50 rounded relative z-10"><ChevronLeft size={20}/></button>
                    <div className="relative group">
                        <div className="px-4 font-medium text-sm min-w-[140px] text-center cursor-pointer hover:text-opulence-600 transition-colors">
                            {viewMode === 'day' ? formatDisplayDate(currentDate) : 
                             viewMode === 'week' ? `Week of ${weekDates[0].toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}` :
                             formatDisplayDate(currentDate)}
                        </div>
                        <input type="date" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-20" value={formatDateKey(currentDate)} onChange={handleDateChange} />
                    </div>
                    <button onClick={handleNext} className="p-1 hover:bg-gray-50 rounded relative z-10"><ChevronRight size={20}/></button>
                 </div>
                 <button onClick={() => setShowBookingModal(true)} className="bg-opulence-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-opulence-600 shadow-sm flex items-center gap-2">
                     <Plus size={16} /> New Appt
                 </button>
            </div>
        </div>

        <div className="flex gap-6 h-full overflow-hidden">
            {viewMode === 'month' ? (
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="grid grid-cols-7 gap-2 mb-2 text-center text-sm font-medium text-gray-500 uppercase">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-2 h-[calc(100%-2rem)]">
                        {monthDays.map((day, idx) => {
                            if (!day) return <div key={`empty-${idx}`} className="bg-gray-50/50 rounded-lg"></div>;
                            
                            const dayStr = formatDateKey(day);
                            const dayAppts = appointments.filter(a => a.date === dayStr && a.status !== 'Cancelled');
                            const isToday = formatDateKey(new Date()) === dayStr;

                            return (
                                <div 
                                    key={dayStr} 
                                    onClick={() => handleMonthDayClick(day)}
                                    className={`bg-white border rounded-lg p-2 flex flex-col cursor-pointer transition-all hover:border-opulence-400 hover:shadow-md ${isToday ? 'border-opulence-500 ring-1 ring-opulence-200' : 'border-gray-200'}`}
                                >
                                    <span className={`text-sm font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-opulence-500 text-white' : 'text-gray-700'}`}>
                                        {day.getDate()}
                                    </span>
                                    <div className="flex-1 space-y-1 overflow-y-auto">
                                        {dayAppts.slice(0, 4).map(appt => (
                                            <div key={appt.id} className={`text-[10px] truncate px-1.5 py-0.5 rounded border-l-2 ${
                                                appt.status === 'Confirmed' ? 'bg-green-50 border-green-500 text-green-800' : 
                                                appt.status === 'Checked In' ? 'bg-blue-50 border-blue-500 text-blue-800' :
                                                'bg-gray-50 border-gray-400 text-gray-600'
                                            }`}>
                                                {appt.clientName}
                                            </div>
                                        ))}
                                        {dayAppts.length > 4 && (
                                            <div className="text-[10px] text-gray-400 text-center">+{dayAppts.length - 4} more</div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                    <div className="flex border-b border-gray-200">
                        <div className="w-20 border-r border-gray-200 p-4 bg-gray-50"></div>
                        {viewMode === 'day' ? (
                            staff.map((name, i) => (
                                <div key={name} className={`flex-1 p-4 text-center font-medium text-gray-900 border-r border-gray-200 last:border-r-0 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                                    {name}
                                </div>
                            ))
                        ) : (
                            weekDates.map(date => {
                                const isTarget = rebookTargetDate && formatDateKey(date) === formatDateKey(rebookTargetDate);
                                return (
                                    <div key={date.toISOString()} className={`flex-1 p-3 text-center font-medium border-r border-gray-200 last:border-r-0 relative ${formatDateKey(date) === formatDateKey(new Date()) ? 'bg-opulence-50 text-opulence-800' : 'bg-gray-50 text-gray-900'} ${isTarget ? 'bg-purple-50 ring-inset ring-2 ring-opulence-300' : ''}`}>
                                        {isTarget && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-opulence-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm z-10 whitespace-nowrap">
                                                <Star size={8} fill="currentColor" /> Recommended
                                            </div>
                                        )}
                                        <div className="text-xs uppercase text-gray-500">{date.toLocaleDateString('en-US', {weekday: 'short'})}</div>
                                        <div className="text-lg font-bold">{date.getDate()}</div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto relative bg-white" ref={gridRef}>
                        {/* Current Time Indicator */}
                        {timeLinePos > 0 && viewMode === 'day' && formatDateKey(currentDate) === formatDateKey(new Date()) && (
                            <div 
                                className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
                                style={{ top: `${timeLinePos}px` }}
                            >
                                <div className="w-20 pr-2 text-right">
                                    <span className="text-[10px] font-bold text-red-500 bg-white px-1 rounded">
                                        {now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                                <div className="flex-1 h-px bg-red-500 shadow-sm relative">
                                    <div className="absolute -top-1 -left-1 w-2 h-2 bg-red-500 rounded-full"></div>
                                </div>
                            </div>
                        )}

                        {hours.map(hour => (
                            <div key={hour} className="flex h-32 border-b border-gray-200">
                                {/* Time Column */}
                                <div className="w-20 border-r border-gray-200 bg-gray-50 text-xs text-gray-500 sticky left-0 z-10 flex flex-col justify-between py-1">
                                    <div className="text-right pr-3 font-medium">{hour > 12 ? `${hour-12} PM` : `${hour} AM`}</div>
                                    <div className="text-right pr-3 text-[10px] text-gray-300">15</div>
                                    <div className="text-right pr-3 text-[10px] text-gray-300">30</div>
                                    <div className="text-right pr-3 text-[10px] text-gray-300">45</div>
                                </div>
                                
                                {/* Grid Columns */}
                                {(viewMode === 'day' ? staff : weekDates).map((col, idx) => {
                                    // Identify if this column is the rebooking target date in Week view
                                    const isTargetCol = viewMode === 'week' && rebookTargetDate && formatDateKey(col as Date) === formatDateKey(rebookTargetDate);
                                    
                                    return (
                                        <div key={idx} className={`flex-1 border-r border-gray-100 relative ${idx % 2 !== 0 && viewMode === 'day' ? 'bg-gray-50/20' : ''} ${isTargetCol ? 'bg-purple-50/30' : ''}`}>
                                            {[0, 15, 30, 45].map((minute) => (
                                                <div 
                                                    key={minute}
                                                    className={`h-8 w-full group relative cursor-pointer ${minute === 30 ? 'border-b border-gray-100' : 'border-b border-dashed border-gray-50'} hover:bg-opulence-50/40`}
                                                    onClick={() => handleSlotClick(
                                                        viewMode === 'day' ? col as string : formatDateKey(col as Date), 
                                                        `${hour}:${minute === 0 ? '00' : minute}`
                                                    )}
                                                >
                                                    <div className="absolute inset-0 hidden group-hover:flex items-center justify-center">
                                                        <Plus className="text-opulence-300 w-4 h-4" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}

                        {/* Events Rendering */}
                        {appointments.map((appt) => {
                            if (appt.status === 'Cancelled') return null;
                            
                            // Check if appt belongs in current view
                            const apptDate = appt.date;
                            let colIndex = -1;

                            if (viewMode === 'day') {
                                if (apptDate !== formatDateKey(currentDate)) return null;
                                colIndex = staff.indexOf(appt.staff);
                            } else {
                                // Week view logic
                                colIndex = weekDates.findIndex(wd => formatDateKey(wd) === apptDate);
                            }

                            if (colIndex === -1) return null;

                            const [hStr, mStr] = appt.time.split(':');
                            const h = parseInt(hStr);
                            const m = parseInt(mStr);
                            
                            const styles = getAppointmentStyles(appt.status, appt.source, appt.service);
                            const isDragging = dragState?.id === appt.id && dragState?.hasMoved;
                            
                            let topOffset = (h - startHour) * 128 + (m / 60) * 128; 
                            let leftOffsetString = `calc(5rem + (100% - 5rem) / ${(viewMode === 'day' ? staff.length : 7)} * ${colIndex} + 4px)`;
                            
                            if (isDragging) {
                                topOffset = dragState.originalTop + (dragState.currentY - dragState.startY);
                                const currentLeftPx = dragState.originalLeft + (dragState.currentX - dragState.startX);
                                leftOffsetString = `${currentLeftPx}px`;
                            }

                            return (
                                <div 
                                    key={appt.id}
                                    onMouseDown={(e) => onDragStart(e, appt)}
                                    className={`absolute m-1 rounded-lg p-2 text-xs cursor-pointer hover:shadow-lg transition-all flex flex-col justify-between border ${styles.baseClass}`}
                                    style={{
                                        top: `${topOffset}px`,
                                        height: `${(appt.duration / 60) * 128 - 8}px`, 
                                        width: `calc((100% - 5rem) / ${(viewMode === 'day' ? staff.length : 7)} - 8px)`, 
                                        left: leftOffsetString,
                                        zIndex: isDragging ? 50 : 20,
                                        cursor: isDragging ? 'grabbing' : 'grab',
                                        pointerEvents: isDragging ? 'none' : 'auto'
                                    }}
                                >
                                    <div>
                                        <div className="flex justify-between items-start">
                                            <p className="font-bold truncate text-gray-900">{appt.clientName}</p>
                                            <div className="flex gap-1">
                                                {appt.source === 'Website' && <Globe size={10} className="text-blue-500" />}
                                                <Tag size={10} className={styles.tagColor} fill="currentColor" />
                                            </div>
                                        </div>
                                        <p className="truncate text-gray-600 font-medium">{appt.service}</p>
                                    </div>
                                    <div className="flex justify-between items-end mt-1">
                                        <p className="text-[9px] opacity-70 font-mono">{appt.time}</p>
                                        {appt.status === 'Checked In' && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Sidebar remains same */}
            {showPending && (
                <div className="w-80 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col hidden lg:flex">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900">Web Requests</h3>
                        <span className="bg-opulence-100 text-opulence-800 text-xs px-2 py-0.5 rounded-full">{pendingRequests.length}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {pendingRequests.map(req => (
                            <div key={req.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-gray-900 text-sm">{req.clientName}</h4>
                                    <span className="text-xs text-gray-500 block">{req.date}</span>
                                </div>
                                <p className="text-xs text-gray-600 mb-3">{req.service}</p>
                                <div className="flex gap-2">
                                    <button onClick={() => handleApprove(req.id)} className="flex-1 bg-green-500 text-white py-1.5 rounded text-xs font-medium">Approve</button>
                                    <button onClick={() => handleDecline(req.id)} className="flex-1 bg-white border border-gray-300 text-gray-600 py-1.5 rounded text-xs font-medium">Deny</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        {/* Booking Modal */}
        {showBookingModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2"><CalendarIcon size={18}/> Book Appointment</h3>
                        <button onClick={() => setShowBookingModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                    </div>
                    <form onSubmit={handleBookAppointment} className="p-6 space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-medium text-gray-700">Patient</label>
                                {!rebookingContext && (
                                    <button type="button" onClick={() => setIsNewPatient(!isNewPatient)} className="text-xs text-opulence-600 font-bold">
                                        {isNewPatient ? 'Select Existing' : '+ Walk-In / New'}
                                    </button>
                                )}
                            </div>
                            
                            {isNewPatient ? (
                                <div className="space-y-3 bg-opulence-50 p-3 rounded-lg border border-opulence-100">
                                    <div className="grid grid-cols-2 gap-3">
                                        <input required type="text" placeholder="First Name" className="w-full border border-gray-300 rounded p-2 text-sm" value={newBooking.firstName} onChange={e => setNewBooking({...newBooking, firstName: e.target.value})} />
                                        <input required type="text" placeholder="Last Name" className="w-full border border-gray-300 rounded p-2 text-sm" value={newBooking.lastName} onChange={e => setNewBooking({...newBooking, lastName: e.target.value})} />
                                    </div>
                                    <input required type="tel" placeholder="Phone" className="w-full border border-gray-300 rounded p-2 text-sm" value={newBooking.phone} onChange={e => setNewBooking({...newBooking, phone: e.target.value})} />
                                </div>
                            ) : (
                                <select required className="w-full border rounded-lg p-2.5 bg-white" value={newBooking.client} onChange={e => setNewBooking({...newBooking, client: e.target.value})} disabled={!!rebookingContext}>
                                    <option value="">-- Choose Patient --</option>
                                    {MOCK_CLIENTS.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                                </select>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                            <select 
                                required 
                                className="w-full border border-gray-300 rounded-lg p-2.5 bg-white disabled:bg-gray-50 disabled:text-gray-500" 
                                value={newBooking.service} 
                                onChange={e => setNewBooking({...newBooking, service: e.target.value})}
                                disabled={!!rebookingContext} // Lock service when rebooking to prevent errors
                            >
                                <option value="">-- Choose Service --</option>
                                {BODY_AREAS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 bg-white" 
                                    value={newBooking.staff} 
                                    onChange={e => setNewBooking({...newBooking, staff: e.target.value})}
                                >
                                    <option value="">Select Provider</option>
                                    {staff.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                <select className="w-full border border-gray-300 rounded-lg p-2.5 bg-white" value={newBooking.time} onChange={e => setNewBooking({...newBooking, time: e.target.value})}>
                                    {generateTimeOptions().map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                            <input type="date" required className="w-full border border-gray-300 rounded-lg p-2.5 bg-white" value={newBooking.date} onChange={e => setNewBooking({...newBooking, date: e.target.value})} />
                        </div>

                        <button type="submit" className="w-full bg-opulence-600 text-white font-bold py-3 rounded-lg hover:bg-opulence-700 flex items-center justify-center gap-2 mt-4 shadow-sm">
                            <CheckCircle size={18} /> {isNewPatient ? 'Create Profile & Book' : 'Confirm Booking'}
                        </button>
                    </form>
                </div>
            </div>
        )}

        {/* Details Modal */}
        {selectedAppointment && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-scale-in">
                    <div className="bg-opulence-900 p-4 text-white flex justify-between items-start">
                        <div>
                            <h3 className="font-serif font-bold text-lg">{selectedAppointment.service}</h3>
                            <p className="text-opulence-200 text-sm flex items-center gap-1"><Clock size={12}/> {selectedAppointment.date} @ {selectedAppointment.time}</p>
                        </div>
                        <button onClick={() => setSelectedAppointment(null)} className="text-white/70 hover:text-white"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-gray-100 p-2 rounded-full"><User className="text-gray-600 w-6 h-6" /></div>
                            <div>
                                <h4 className="font-bold text-gray-900">{selectedAppointment.clientName}</h4>
                                <span className="text-xs text-gray-500">{selectedAppointment.staff} • {selectedAppointment.room}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {selectedAppointment.status === 'Confirmed' && (
                                <button onClick={() => updateStatus('Checked In')} className="col-span-2 bg-blue-50 text-blue-700 border border-blue-100 py-2 rounded-lg text-sm font-bold">Check In</button>
                            )}
                            {selectedAppointment.status === 'Checked In' && (
                                <button onClick={() => updateStatus('Completed')} className="col-span-2 bg-green-50 text-green-700 border border-green-100 py-2 rounded-lg text-sm font-bold">Complete</button>
                            )}
                            <button onClick={() => navigate(`/checkout`)} className="bg-gray-50 text-gray-700 border border-gray-200 py-2 rounded-lg text-xs font-bold">Checkout</button>
                            <button onClick={() => navigate(`/clients/${selectedAppointment.clientId}`)} className="bg-gray-50 text-gray-700 border border-gray-200 py-2 rounded-lg text-xs font-bold">Profile</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default CalendarPage;
