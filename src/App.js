import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, Calendar, DollarSign, Activity, Plus, Search, 
  Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, 
  UserPlus, ChevronRight, FileText, CalendarPlus, Edit, CheckSquare,
  Cloud, CloudOff, RefreshCw
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';

// --- Helper Functions ---
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('ar-IQ', { style: 'currency', currency: 'IQD', maximumFractionDigits: 0 }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  return new Date(dateString).toLocaleDateString('ar-IQ', options);
};

const formatTime = (time24) => {
  if(!time24) return '';
  const [hour, min] = time24.split(':');
  const d = new Date();
  d.setHours(hour, min);
  return d.toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' });
};

// --- Mock Data ---
const INITIAL_PATIENTS = [
  { id: 1, name: 'أحمد محمود', phone: '07701234567', age: 34, notes: 'يعاني من حساسية البنسلين' },
  { id: 2, name: 'سارة علي', phone: '07809876543', age: 28, notes: '' },
];

const INITIAL_TREATMENTS = [
  { id: 1, patientId: 1, title: 'حشوة جذر', totalCost: 150000, paid: 100000, date: '2026-07-05', doctorTookFullShare: false },
  { id: 2, patientId: 1, title: 'تنظيف وتلميع', totalCost: 40000, paid: 40000, date: '2026-07-08', doctorTookFullShare: false },
  { id: 3, patientId: 2, title: 'قلع سن العقل', totalCost: 75000, paid: 50000, date: '2026-07-06', doctorTookFullShare: true }, 
];

const INITIAL_APPOINTMENTS = [
  { id: 1, patientId: 1, date: '2026-07-11', time: '10:00', status: 'completed' },
  { id: 2, patientId: 2, date: '2026-07-12', time: '11:30', status: 'scheduled' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // 🛑 ضع الرابط الخاص بك من Google Apps Script هنا 🛑
  // قم بمسح الرابط الوهمي أدناه، وضع الرابط الحقيقي الذي حصلت عليه من جوجل بين علامتي الاقتباس (' ')
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxWUp9bg2X-nx20Ujymu2sNUTD86wDJcELOUY80lU87dBkLg3ksvKVKC2l-Mt4RJeDa/exec'; 
  
  const [syncStatus, setSyncStatus] = useState('local'); // 'local', 'syncing', 'cloud', 'error'
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const [patients, setPatients] = useState(() => {
    const saved = localStorage.getItem('clinic_patients');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });
  
  const [treatments, setTreatments] = useState(() => {
    const saved = localStorage.getItem('clinic_treatments');
    return saved ? JSON.parse(saved) : INITIAL_TREATMENTS;
  });
  
  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem('clinic_appointments');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  const DOCTOR_SHARE_PERCENTAGE = 0.40; // 40%

  // جلب البيانات من جوجل عند أول مرة يفتح فيها البرنامج
  useEffect(() => {
    const loadFromCloud = async () => {
      if (!GOOGLE_APPS_SCRIPT_URL || GOOGLE_APPS_SCRIPT_URL === 'https://script.google.com/macros/s/AKfycbyBZ7wXH7cQpcl9j8kQ75MMScjcCwBoB0fmVUs3YB7yA1vP8Z6p2_yPThci4mO9aNYDoQ/exec') {
        setIsInitialLoad(false);
        return; 
      }
      
      setSyncStatus('syncing');
      try {
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL);
        const data = await response.json();
        if (data.patients && data.patients.length > 0) setPatients(data.patients);
        if (data.treatments && data.treatments.length > 0) setTreatments(data.treatments);
        if (data.appointments && data.appointments.length > 0) setAppointments(data.appointments);
        setSyncStatus('cloud');
      } catch (error) {
        console.error("خطأ في جلب البيانات:", error);
        setSyncStatus('error');
      }
      setIsInitialLoad(false);
    };

    loadFromCloud();
  }, []);

  // دالة لحفظ البيانات في السحابة
  const syncToCloud = async (type, dataToSync) => {
    if (!GOOGLE_APPS_SCRIPT_URL || GOOGLE_APPS_SCRIPT_URL === 'https://script.google.com/macros/s/AKfycbyBZ7wXH7cQpcl9j8kQ75MMScjcCwBoB0fmVUs3YB7yA1vP8Z6p2_yPThci4mO9aNYDoQ/exec') return;
    
    setSyncStatus('syncing');
    try {
      await fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ type: type, data: dataToSync }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
      setSyncStatus('cloud');
    } catch (error) {
      console.error("خطأ في حفظ البيانات:", error);
      setSyncStatus('error');
    }
  };

  // حفظ البيانات في المتصفح + رفعها لجوجل تلقائياً عند أي تغيير
  useEffect(() => {
    if(!isInitialLoad) {
      localStorage.setItem('clinic_patients', JSON.stringify(patients));
      syncToCloud('patients', patients);
    }
  }, [patients]);

  useEffect(() => {
    if(!isInitialLoad) {
      localStorage.setItem('clinic_treatments', JSON.stringify(treatments));
      syncToCloud('treatments', treatments);
    }
  }, [treatments]);

  useEffect(() => {
    if(!isInitialLoad) {
      localStorage.setItem('clinic_appointments', JSON.stringify(appointments));
      syncToCloud('appointments', appointments);
    }
  }, [appointments]);

  const [showAddPatient, setShowAddPatient] = useState(false);
  const [newPatientForm, setNewPatientForm] = useState({ id: null, name: '', phone: '', age: '', notes: '' });

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddTreatment, setShowAddTreatment] = useState(false);
  const [newTreatmentForm, setNewTreatmentForm] = useState({
    id: null,
    title: '',
    totalCost: '',
    paymentType: 'full',
    paidAmount: '',
    installmentNotes: '',
    date: '',
    doctorTookFullShare: false
  });
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ treatmentId: null, amount: '' });

  const [showApptModal, setShowApptModal] = useState(false);
  const [apptForm, setApptForm] = useState({ id: null, patientId: null, date: '', time: '10:00', status: 'scheduled' });

  // استخدام التاريخ الحالي للنظام
  const today = new Date(); 
  const todayString = today.toISOString().split('T')[0];

  // --- Derived Calculations ---
  const stats = useMemo(() => {
    let totalClinicRevenue = 0; 
    let totalClinicReceivables = 0; 
    let myTotalShare = 0; 
    let myPendingShare = 0; 
    let todayRevenue = 0; 
    let myTodayShare = 0; 
    
    treatments.forEach(t => {
      totalClinicRevenue += t.paid;
      totalClinicReceivables += (t.totalCost - t.paid);
      
      const myShareForThis = t.doctorTookFullShare ? (t.totalCost * DOCTOR_SHARE_PERCENTAGE) : (t.paid * DOCTOR_SHARE_PERCENTAGE);
      const myPendingForThis = t.doctorTookFullShare ? 0 : ((t.totalCost - t.paid) * DOCTOR_SHARE_PERCENTAGE);

      myTotalShare += myShareForThis;
      myPendingShare += myPendingForThis;

      if (t.date === todayString) {
        todayRevenue += t.paid;
        myTodayShare += myShareForThis;
      }
    });

    const todaysAppointments = appointments.filter(a => a.date === todayString);
    const completedToday = todaysAppointments.filter(a => a.status === 'completed').length;

    return { totalClinicRevenue, totalClinicReceivables, myTotalShare, myPendingShare, todayRevenue, myTodayShare, todaysAppointments, completedToday };
  }, [treatments, appointments, todayString]);

  const smartSchedule = useMemo(() => {
    const suggestions = { suitable: [], crowded: [] };
    const maxAppointmentsPerDay = 6; 
    const optimalAppointmentsPerDay = 3; 

    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (d.getDay() === 5) continue; // الجمعة

      const dateStr = d.toISOString().split('T')[0];
      const count = appointments.filter(a => a.date === dateStr).length;

      const dayInfo = { date: dateStr, displayDate: d.toLocaleDateString('ar-IQ', { weekday: 'short', month: 'short', day: 'numeric' }), count };
      if (count >= maxAppointmentsPerDay) suggestions.crowded.push(dayInfo);
      else if (count <= optimalAppointmentsPerDay) suggestions.suitable.push(dayInfo);
    }
    suggestions.suitable = suggestions.suitable.slice(0, 4); 
    return suggestions;
  }, [appointments, today]);

  const chartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      let dailyMyShare = 0;
      let dailyClinicShare = 0;

      treatments.filter(t => t.date === dateStr).forEach(t => {
          const myShare = t.doctorTookFullShare ? (t.totalCost * DOCTOR_SHARE_PERCENTAGE) : (t.paid * DOCTOR_SHARE_PERCENTAGE);
          dailyMyShare += myShare;
          dailyClinicShare += (t.paid - myShare); 
      });

      data.push({
        name: d.toLocaleDateString('ar-IQ', { weekday: 'short' }),
        'حصتي': dailyMyShare,
        'حصة العيادة': dailyClinicShare,
      });
    }
    return data;
  }, [treatments, today]);

  // --- Handlers ---
  const handleAddPatientSubmit = (e) => {
    e.preventDefault();
    if (!newPatientForm.name.trim()) return; 
    
    if (newPatientForm.id) {
        setPatients(patients.map(p => p.id === newPatientForm.id ? {
            ...p, name: newPatientForm.name, phone: newPatientForm.phone, age: newPatientForm.age ? parseInt(newPatientForm.age) : '', notes: newPatientForm.notes
        } : p));
        if (selectedPatient && selectedPatient.id === newPatientForm.id) {
            setSelectedPatient({...selectedPatient, name: newPatientForm.name, phone: newPatientForm.phone, age: newPatientForm.age, notes: newPatientForm.notes});
        }
    } else {
        const newId = patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1;
        setPatients([{ id: newId, name: newPatientForm.name, phone: newPatientForm.phone, age: newPatientForm.age, notes: newPatientForm.notes }, ...patients]);
    }
    setShowAddPatient(false);
    setNewPatientForm({ id: null, name: '', phone: '', age: '', notes: '' }); 
  };

  const handleAddTreatmentSubmit = (e) => {
    e.preventDefault();
    if (!newTreatmentForm.title || !newTreatmentForm.totalCost) return;

    const cost = parseFloat(newTreatmentForm.totalCost);
    let paid = cost;

    if (newTreatmentForm.paymentType === 'installments' && !newTreatmentForm.id) {
        paid = parseFloat(newTreatmentForm.paidAmount) || 0;
    } else if (newTreatmentForm.id) {
        paid = parseFloat(newTreatmentForm.paidAmount); 
    }

    const finalTitle = newTreatmentForm.title + (newTreatmentForm.paymentType === 'installments' && newTreatmentForm.installmentNotes && !newTreatmentForm.title.includes(newTreatmentForm.installmentNotes) ? ` (${newTreatmentForm.installmentNotes})` : '');

    if (newTreatmentForm.id) {
        setTreatments(treatments.map(t => t.id === newTreatmentForm.id ? {
            ...t, title: finalTitle, totalCost: cost, paid: paid, date: newTreatmentForm.date || t.date, doctorTookFullShare: newTreatmentForm.doctorTookFullShare
        } : t));
    } else {
        const newTreatment = {
            id: treatments.length > 0 ? Math.max(...treatments.map(t => t.id)) + 1 : 1,
            patientId: selectedPatient.id,
            title: finalTitle, totalCost: cost, paid: paid, date: newTreatmentForm.date || todayString, doctorTookFullShare: newTreatmentForm.doctorTookFullShare
        };
        setTreatments([newTreatment, ...treatments]);
    }
    setShowAddTreatment(false);
  };

  const handleApptSubmit = (e) => {
      e.preventDefault();
      if (apptForm.id) {
          setAppointments(appointments.map(a => a.id === apptForm.id ? {...apptForm} : a));
      } else {
          const newId = appointments.length > 0 ? Math.max(...appointments.map(a => a.id)) + 1 : 1;
          setAppointments([...appointments, { ...apptForm, id: newId }]);
      }
      setShowApptModal(false);
  };

  const handleAddPayment = (e) => {
      e.preventDefault();
      const amount = parseFloat(paymentForm.amount);
      if (!amount || amount <= 0) return;

      setTreatments(treatments.map(t => {
          if (t.id === paymentForm.treatmentId) return { ...t, paid: t.paid + amount };
          return t;
      }));
      setShowPaymentModal(false);
  };

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">أرباحي اليوم</p>
              <h3 className="text-2xl font-bold text-teal-600 mt-1">{formatCurrency(stats.myTodayShare)}</h3>
            </div>
            <div className="bg-teal-50 p-3 rounded-full"><DollarSign className="text-teal-500" size={24} /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">إجمالي أرباحي المستلمة</p>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">{formatCurrency(stats.myTotalShare)}</h3>
            </div>
            <div className="bg-blue-50 p-3 rounded-full"><Activity className="text-blue-500" size={24} /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">أرباحي قيد التحصيل (المتبقية)</p>
              <h3 className="text-2xl font-bold text-orange-500 mt-1">{formatCurrency(stats.myPendingShare)}</h3>
            </div>
            <div className="bg-orange-50 p-3 rounded-full"><AlertCircle className="text-orange-400" size={24} /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">مواعيد اليوم</p>
              <h3 className="text-2xl font-bold text-slate-700 mt-1">{stats.todaysAppointments.length} مواعيد</h3>
              <p className="text-xs text-slate-400 mt-1">اكتمل منها {stats.completedToday}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-full"><Calendar className="text-purple-500" size={24} /></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-teal-500" /> ملخص الأرباح (آخر 7 أيام)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="حصتي" stackId="a" fill="#0d9488" radius={[0, 0, 4, 4]} />
                <Bar dataKey="حصة العيادة" stackId="a" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 p-6 rounded-2xl border border-teal-100">
            <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
              <CalendarPlus size={20} className="text-teal-600" /> الجدولة الذكية
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-teal-800 mb-2">✅ أيام مقترحة للمواعيد:</h4>
                <div className="flex flex-wrap gap-2">
                  {smartSchedule.suitable.map((day, idx) => (
                    <span key={idx} className="bg-white px-3 py-1.5 rounded-lg text-sm text-teal-700 shadow-sm border border-teal-200">
                      {day.displayDate} ({day.count} موعد)
                    </span>
                  ))}
                </div>
              </div>
              {smartSchedule.crowded.length > 0 && (
                <div className="pt-2 border-t border-teal-200/50">
                  <h4 className="text-sm font-semibold text-orange-800 mb-2">⚠️ أيام مزدحمة:</h4>
                  <div className="flex flex-wrap gap-2">
                    {smartSchedule.crowded.map((day, idx) => (
                      <span key={idx} className="bg-white px-3 py-1.5 rounded-lg text-sm text-orange-600 shadow-sm border border-orange-200">
                        {day.displayDate} ({day.count} مواعيد)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Clock size={20} className="text-slate-500" /> مواعيد اليوم
            </h3>
            {stats.todaysAppointments.length === 0 ? (
              <div className="text-center py-6 text-slate-400">لا توجد مواعيد اليوم</div>
            ) : (
              <div className="space-y-3">
                {stats.todaysAppointments.map(app => {
                  const patient = patients.find(p => p.id === app.patientId);
                  return (
                    <div key={app.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-10 rounded-full ${app.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                        <div>
                          <p className="font-semibold text-slate-700">{patient?.name}</p>
                          <p className="text-xs text-slate-500">{formatTime(app.time)}</p>
                        </div>
                      </div>
                      {app.status === 'completed' ? (
                         <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md font-medium">مكتمل</span>
                      ) : (
                         <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-medium">قادم</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
      <div className="animate-in fade-in duration-500 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">سجل المرضى</h2>
          <button 
            onClick={() => { setNewPatientForm({ id: null, name: '', phone: '', age: '', notes: '' }); setShowAddPatient(true); }}
            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition shadow-sm font-medium"
          >
            <UserPlus size={18} /> إضافة مريض جديد
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex gap-4 bg-slate-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-2.5 text-slate-400" size={18} />
              <input type="text" placeholder="ابحث عن مريض بالاسم..." className="w-full pl-4 pr-10 py-2 rounded-xl border border-slate-200 focus:ring-teal-500" />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-semibold">اسم المريض</th>
                  <th className="p-4 font-semibold">رقم الهاتف</th>
                  <th className="p-4 font-semibold">إجمالي الحساب</th>
                  <th className="p-4 font-semibold">المتبقي (الديون)</th>
                  <th className="p-4 font-semibold text-center">الإجراءات والملف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map(patient => {
                  const ptTreatments = treatments.filter(t => t.patientId === patient.id);
                  const totalCost = ptTreatments.reduce((s, t) => s + t.totalCost, 0);
                  const totalPaid = ptTreatments.reduce((s, t) => s + t.paid, 0);
                  const debt = totalCost - totalPaid;

                  return (
                    <tr key={patient.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4 font-bold text-slate-800">{patient.name}</td>
                      <td className="p-4 text-slate-600" dir="ltr">{patient.phone}</td>
                      <td className="p-4 text-slate-600">{formatCurrency(totalCost)}</td>
                      <td className="p-4">{debt > 0 ? <span className="text-orange-600 font-semibold">{formatCurrency(debt)}</span> : <span className="text-emerald-600 text-sm">خالص</span>}</td>
                      <td className="p-4 text-center">
                        <button onClick={() => setSelectedPatient(patient)} className="bg-teal-50 text-teal-700 hover:bg-teal-600 hover:text-white px-4 py-2 rounded-lg font-medium transition shadow-sm flex items-center gap-2 mx-auto">
                          <FileText size={16} /> فتح الملف
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );

  const renderFinancials = () => (
      <div className="animate-in fade-in duration-500 space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">التقارير المالية (حصة الطبيب 40%)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-gradient-to-br from-teal-600 to-teal-800 p-6 rounded-2xl shadow-md text-white">
            <p className="text-teal-100 font-medium">إجمالي أرباحي المستلمة</p>
            <h3 className="text-4xl font-bold mt-2">{formatCurrency(stats.myTotalShare)}</h3>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-700 p-6 rounded-2xl shadow-md text-white">
            <p className="text-orange-100 font-medium">أرباحي قيد التحصيل (من ديون المرضى)</p>
            <h3 className="text-4xl font-bold mt-2">{formatCurrency(stats.myPendingShare)}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 border-b pb-3 mb-3">تفاصيل العيادة</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center"><span className="text-slate-500">الوارد الكلي للعيادة</span><span className="font-bold text-slate-700">{formatCurrency(stats.totalClinicRevenue)}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-500">ديون العيادة في السوق</span><span className="font-bold text-orange-600">{formatCurrency(stats.totalClinicReceivables)}</span></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100"><h3 className="text-lg font-bold text-slate-800">سجل الإجراءات المالية</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-semibold">التاريخ</th>
                  <th className="p-4 font-semibold">المريض</th>
                  <th className="p-4 font-semibold">الحالة</th>
                  <th className="p-4 font-semibold">المبلغ الكلي</th>
                  <th className="p-4 font-semibold">الواصل</th>
                  <th className="p-4 font-semibold text-teal-700 bg-teal-50/50">حصتي المستلمة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {treatments.sort((a,b) => new Date(b.date) - new Date(a.date)).map(t => {
                  const patient = patients.find(p => p.id === t.patientId);
                  const myShareForThis = t.doctorTookFullShare ? (t.totalCost * DOCTOR_SHARE_PERCENTAGE) : (t.paid * DOCTOR_SHARE_PERCENTAGE);
                  return (
                    <tr key={t.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-slate-600">{formatDate(t.date)}</td>
                      <td className="p-4 font-bold text-slate-800">{patient?.name}</td>
                      <td className="p-4 text-slate-600">{t.title}</td>
                      <td className="p-4 text-slate-600">{formatCurrency(t.totalCost)}</td>
                      <td className="p-4 text-emerald-600 font-medium">{formatCurrency(t.paid)}</td>
                      <td className="p-4 text-teal-700 font-bold bg-teal-50/20">
                          {formatCurrency(myShareForThis)}
                          {t.doctorTookFullShare && <span className="block text-[10px] text-teal-600 font-normal mt-1">(مستلمة كاملة مقدماً)</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 font-sans flex text-slate-800">
      <style dangerouslySetInnerHTML={{__html: `@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap'); body { font-family: 'Tajawal', sans-serif; }`}} />
      
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex sticky top-0 h-screen">
        <div className="p-6">
          <div className="flex items-center gap-3 text-white mb-2"><div className="bg-teal-500 p-2 rounded-xl"><Activity size={24} /></div><h1 className="text-xl font-bold tracking-wide">Dental<span className="text-teal-400">Manager</span></h1></div>
          <p className="text-xs text-slate-500 px-1">حصة الطبيب المعالج: 40%</p>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {['dashboard', 'patients', 'appointments', 'financials'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === tab ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}>
              {tab === 'dashboard' && <Activity size={20} />} {tab === 'patients' && <Users size={20} />} {tab === 'appointments' && <Calendar size={20} />} {tab === 'financials' && <DollarSign size={20} />}
              <span className="font-medium">{tab === 'dashboard' ? 'الرئيسية' : tab === 'patients' ? 'المرضى' : tab === 'appointments' ? 'المواعيد' : 'المالية'}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white shadow-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="hidden md:block">
            <h2 className="text-xl font-bold text-slate-800">{activeTab === 'dashboard' ? 'لوحة القيادة' : activeTab === 'patients' ? 'إدارة المرضى' : activeTab === 'financials' ? 'المالية' : 'المواعيد'}</h2>
            <p className="text-sm text-slate-500 mt-1">{formatDate(todayString)}</p>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border">
             {syncStatus === 'syncing' && <><RefreshCw size={14} className="animate-spin text-blue-500"/> <span className="text-blue-600">جاري المزامنة...</span></>}
             {syncStatus === 'cloud' && <><Cloud size={14} className="text-teal-500"/> <span className="text-teal-600">تم الحفظ في السحابة</span></>}
             {syncStatus === 'local' && <><CloudOff size={14} className="text-slate-400"/> <span className="text-slate-500">حفظ محلي فقط</span></>}
             {syncStatus === 'error' && <><AlertCircle size={14} className="text-red-500"/> <span className="text-red-600">فشل الرفع! (محفوظ محلياً)</span></>}
          </div>
        </header>

        <div className="p-4 md:p-8 flex-1">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'patients' && renderPatients()}
          {activeTab === 'financials' && renderFinancials()}
          {activeTab === 'appointments' && (
             <div className="animate-in fade-in duration-500 space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800">جدول المواعيد</h2>
                    <button onClick={() => { setApptForm({ id: null, patientId: null, date: todayString, time: '10:00', status: 'scheduled' }); setShowApptModal(true); }} className="bg-teal-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
                        <CalendarPlus size={18} /> موعد جديد
                    </button>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="space-y-3">
                        {appointments.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)).map(appt => {
                            const pt = patients.find(p => p.id === appt.patientId);
                            return (
                                <div key={appt.id} className="flex justify-between items-center p-4 border rounded-xl hover:bg-slate-50">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-slate-100 p-3 rounded-lg text-slate-600 text-center min-w-[80px]">
                                            <p className="text-xs font-bold">{new Date(appt.date).toLocaleDateString('ar-IQ', {month: 'short', day: 'numeric'})}</p>
                                            <p className="text-sm text-teal-600 font-bold">{formatTime(appt.time)}</p>
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg text-slate-800">{pt?.name}</p>
                                            <p className="text-sm text-slate-500">{pt?.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        {appt.status === 'scheduled' ? <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md text-sm font-medium">قادم</span> : <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-md text-sm font-medium">مكتمل</span>}
                                        <button onClick={() => { setApptForm(appt); setShowApptModal(true); }} className="text-slate-400 hover:text-teal-600 p-2"><Edit size={18}/></button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
             </div>
          )}
        </div>
      </main>

      {/* --- Modals --- */}
      {showAddPatient && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="flex justify-between items-center p-5 border-b bg-slate-50">
              <h3 className="text-xl font-bold">{newPatientForm.id ? 'تعديل مريض' : 'إضافة مريض'}</h3>
              <button onClick={() => setShowAddPatient(false)} className="text-slate-400 hover:text-red-500"><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleAddPatientSubmit} className="p-5 space-y-4">
              <input type="text" required value={newPatientForm.name} onChange={(e) => setNewPatientForm({...newPatientForm, name: e.target.value})} className="w-full px-4 py-2 border rounded-xl" placeholder="اسم المريض *" />
              <div className="grid grid-cols-2 gap-4">
                <input type="tel" value={newPatientForm.phone} onChange={(e) => setNewPatientForm({...newPatientForm, phone: e.target.value})} className="w-full px-4 py-2 border rounded-xl" placeholder="رقم الهاتف" />
                <input type="number" value={newPatientForm.age} onChange={(e) => setNewPatientForm({...newPatientForm, age: e.target.value})} className="w-full px-4 py-2 border rounded-xl" placeholder="العمر" />
              </div>
              <textarea value={newPatientForm.notes} onChange={(e) => setNewPatientForm({...newPatientForm, notes: e.target.value})} className="w-full px-4 py-2 border rounded-xl" placeholder="ملاحظات طبية..."></textarea>
              <button type="submit" className="w-full bg-teal-600 text-white py-2.5 rounded-xl font-bold">حفظ بيانات المريض</button>
            </form>
          </div>
        </div>
      )}

      {selectedPatient && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[50] flex items-center justify-center p-4">
            <div className="bg-slate-50 rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
                <div className="flex justify-between items-center p-6 border-b bg-white">
                    <div>
                        <div className="flex items-center gap-3">
                            <h3 className="text-2xl font-bold text-slate-800">{selectedPatient.name}</h3>
                            <button onClick={() => { setNewPatientForm(selectedPatient); setShowAddPatient(true); }} className="text-blue-600 bg-blue-50 p-1.5 rounded-md hover:bg-blue-100 transition" title="تعديل المريض"><Edit size={16} /></button>
                        </div>
                        <p className="text-slate-500 mt-1">{selectedPatient.phone} | العمر: {selectedPatient.age}</p>
                    </div>
                    <button onClick={() => setSelectedPatient(null)} className="text-slate-400 hover:text-red-500 bg-slate-100 p-2 rounded-full"><XCircle size={28} /></button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1 space-y-6">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"><p className="text-sm text-slate-500">إجمالي الحساب</p><p className="text-xl font-bold mt-1">{formatCurrency(treatments.filter(t => t.patientId === selectedPatient.id).reduce((s,t) => s + t.totalCost, 0))}</p></div>
                        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm"><p className="text-sm text-emerald-600">الواصل الكلي</p><p className="text-xl font-bold text-emerald-700 mt-1">{formatCurrency(treatments.filter(t => t.patientId === selectedPatient.id).reduce((s,t) => s + t.paid, 0))}</p></div>
                        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 shadow-sm"><p className="text-sm text-orange-600">الديون المتبقية</p><p className="text-xl font-bold text-orange-700 mt-1">{formatCurrency(treatments.filter(t => t.patientId === selectedPatient.id).reduce((s,t) => s + t.totalCost, 0) - treatments.filter(t => t.patientId === selectedPatient.id).reduce((s,t) => s + t.paid, 0))}</p></div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-slate-800 flex items-center gap-2"><Calendar size={18}/> مواعيد المريض</h4>
                            <button onClick={() => { setApptForm({ id: null, patientId: selectedPatient.id, date: todayString, time: '10:00', status: 'scheduled' }); setShowApptModal(true); }} className="text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1"><CalendarPlus size={16}/> حجز موعد قادم</button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {appointments.filter(a => a.patientId === selectedPatient.id).map(appt => (
                                <div key={appt.id} className="border p-3 rounded-xl flex justify-between items-center">
                                    <div><p className="font-bold">{formatDate(appt.date)}</p><p className="text-sm text-slate-500">{formatTime(appt.time)} - {appt.status === 'completed' ? 'مكتمل' : 'قادم'}</p></div>
                                    <button onClick={() => { setApptForm(appt); setShowApptModal(true); }} className="text-slate-400 hover:text-blue-600"><Edit size={16}/></button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-800">الحالات والإجراءات</h4>
                        <button onClick={() => {setNewTreatmentForm({id: null, title: '', totalCost: '', paymentType: 'full', paidAmount: '', date: todayString, doctorTookFullShare: false}); setShowAddTreatment(true);}} className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"><Plus size={16} /> إضافة حالة</button>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-right text-sm">
                            <thead className="bg-slate-100 border-b text-slate-600"><tr><th className="p-3">التاريخ</th><th className="p-3">الحالة</th><th className="p-3">المبلغ</th><th className="p-3">الواصل</th><th className="p-3">المتبقي</th><th className="p-3 text-center">إجراءات</th></tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {treatments.filter(t => t.patientId === selectedPatient.id).map(t => {
                                    const debt = t.totalCost - t.paid;
                                    return (
                                        <tr key={t.id} className="hover:bg-slate-50">
                                            <td className="p-3">{formatDate(t.date)}</td>
                                            <td className="p-3 font-bold text-slate-800">{t.title} {t.doctorTookFullShare && <span className="block text-[10px] text-teal-600 font-normal">استلمت حصتك كاملة</span>}</td>
                                            <td className="p-3">{formatCurrency(t.totalCost)}</td>
                                            <td className="p-3 text-emerald-600 font-bold">{formatCurrency(t.paid)}</td>
                                            <td className="p-3 text-orange-500 font-bold">{debt > 0 ? formatCurrency(debt) : 'خالص'}</td>
                                            <td className="p-3 flex items-center justify-center gap-2">
                                                {debt > 0 && <button onClick={() => { setPaymentForm({treatmentId: t.id, amount: debt}); setShowPaymentModal(true); }} className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">تسديد</button>}
                                                <button onClick={() => { setNewTreatmentForm({...t, paymentType: 'installments', paidAmount: t.paid}); setShowAddTreatment(true); }} className="text-blue-600 p-1"><Edit size={16} /></button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
          </div>
      )}

      {showAddTreatment && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
                  <div className="p-5 border-b bg-slate-50 flex justify-between items-center">
                      <h3 className="text-xl font-bold">{newTreatmentForm.id ? 'تعديل الحالة' : 'إضافة حالة'}</h3>
                      <button onClick={() => setShowAddTreatment(false)} className="text-slate-400"><XCircle size={24} /></button>
                  </div>
                  <form onSubmit={handleAddTreatmentSubmit} className="p-5 space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="block text-sm font-bold mb-1">التاريخ</label><input type="date" required value={newTreatmentForm.date} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, date: e.target.value})} className="w-full px-4 py-2 border rounded-xl" /></div>
                          <div><label className="block text-sm font-bold mb-1">نوع الإجراء *</label><input type="text" required value={newTreatmentForm.title} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, title: e.target.value})} className="w-full px-4 py-2 border rounded-xl" placeholder="حشوة..." /></div>
                      </div>
                      
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                          <div><label className="block text-sm font-bold mb-1">المبلغ الكلي (د.ع) *</label><input type="number" required value={newTreatmentForm.totalCost} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, totalCost: e.target.value})} className="w-full px-4 py-2 border rounded-xl text-right" dir="ltr" /></div>

                          <div>
                              <div className="flex gap-4">
                                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer ${newTreatmentForm.paymentType === 'full' ? 'border-teal-500 bg-teal-50' : ''}`}><input type="radio" name="paymentType" value="full" checked={newTreatmentForm.paymentType === 'full'} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, paymentType: e.target.value, paidAmount: newTreatmentForm.totalCost, doctorTookFullShare: false})} className="hidden"/><span className="font-medium">دفع كامل</span></label>
                                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer ${newTreatmentForm.paymentType === 'installments' ? 'border-teal-500 bg-teal-50' : ''}`}><input type="radio" name="paymentType" value="installments" checked={newTreatmentForm.paymentType === 'installments'} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, paymentType: e.target.value, paidAmount: ''})} className="hidden"/><span className="font-medium">أقساط</span></label>
                              </div>
                          </div>

                          {newTreatmentForm.paymentType === 'installments' && (
                              <div className="space-y-4 pt-4 border-t">
                                  <div><label className="block text-sm font-bold mb-1">الدفعة الأولى (الواصل الآن) *</label><input type="number" required value={newTreatmentForm.paidAmount} onChange={(e) => setNewTreatmentForm({...newTreatmentForm, paidAmount: e.target.value})} className="w-full px-4 py-2 border border-orange-200 rounded-xl text-right" dir="ltr" /></div>
                                  
                                  <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition">
                                      <input 
                                          type="checkbox" 
                                          checked={newTreatmentForm.doctorTookFullShare}
                                          onChange={(e) => setNewTreatmentForm({...newTreatmentForm, doctorTookFullShare: e.target.checked})}
                                          className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                                      />
                                      <span className="text-sm font-bold text-slate-700">استلمت حصتي كاملة (40%) مقدماً من هذه الدفعة (ويبقى المتبقي كديون للعيادة فقط).</span>
                                  </label>
                              </div>
                          )}
                      </div>

                      {newTreatmentForm.totalCost && (
                          <div className="bg-teal-50 p-4 rounded-xl border border-teal-100 text-sm">
                              <p className="font-bold text-teal-800 mb-2">حصة الطبيب (40%):</p>
                              <div className="flex justify-between text-teal-700">
                                  <span>تستلم الآن:</span>
                                  <span className="font-bold text-lg">
                                      {formatCurrency(newTreatmentForm.doctorTookFullShare ? (newTreatmentForm.totalCost * 0.40) : ((newTreatmentForm.paymentType === 'full' ? newTreatmentForm.totalCost : (newTreatmentForm.paidAmount || 0)) * 0.40))}
                                  </span>
                              </div>
                              {newTreatmentForm.paymentType === 'installments' && !newTreatmentForm.doctorTookFullShare && (
                                  <div className="flex justify-between text-orange-600 pt-1 mt-1 border-t border-teal-100">
                                      <span>لك من الديون المتبقية:</span><span className="font-bold">{formatCurrency((newTreatmentForm.totalCost - (newTreatmentForm.paidAmount || 0)) * 0.40)}</span>
                                  </div>
                              )}
                          </div>
                      )}
                      <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold">حفظ الحالة</button>
                  </form>
              </div>
          </div>
      )}

      {showPaymentModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
               <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
                   <div className="p-4 border-b bg-slate-50 flex justify-between items-center"><h3 className="font-bold">تسديد قسط</h3><button onClick={() => setShowPaymentModal(false)}><XCircle size={20} /></button></div>
                  <form onSubmit={handleAddPayment} className="p-5 space-y-4">
                      <input type="number" required min="1" value={paymentForm.amount} onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})} className="w-full px-4 py-2 border rounded-xl text-right" dir="ltr" placeholder="المبلغ..." />
                      <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-bold">تأكيد الدفع</button>
                  </form>
               </div>
          </div>
      )}

      {showApptModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
                  <div className="p-5 border-b bg-slate-50 flex justify-between items-center"><h3 className="font-bold">{apptForm.id ? 'تعديل موعد' : 'حجز موعد'}</h3><button onClick={() => setShowApptModal(false)}><XCircle size={24} /></button></div>
                  <form onSubmit={handleApptSubmit} className="p-5 space-y-4">
                      {!apptForm.id && (
                          <div className="bg-teal-50 p-3 rounded-xl border border-teal-100">
                              <p className="text-xs font-bold text-teal-800 mb-2">أيام مقترحة (غير مزدحمة):</p>
                              <div className="flex flex-wrap gap-2">
                                  {smartSchedule.suitable.map((day, idx) => (
                                      <button key={idx} type="button" onClick={() => setApptForm({...apptForm, date: day.date})} className="text-xs bg-white border border-teal-200 text-teal-700 px-2 py-1 rounded shadow-sm hover:bg-teal-600 hover:text-white">{day.displayDate}</button>
                                  ))}
                              </div>
                          </div>
                      )}
                      <div>
                          <label className="block text-sm font-bold mb-1">المريض *</label>
                          <select required value={apptForm.patientId || ''} onChange={e => setApptForm({...apptForm, patientId: parseInt(e.target.value)})} className="w-full px-4 py-2 border rounded-xl" disabled={!!selectedPatient && !apptForm.id}>
                              <option value="" disabled>اختر المريض...</option>
                              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="block text-sm font-bold mb-1">التاريخ</label><input type="date" required value={apptForm.date} onChange={e => setApptForm({...apptForm, date: e.target.value})} className="w-full px-4 py-2 border rounded-xl" /></div>
                          <div><label className="block text-sm font-bold mb-1">الوقت</label><input type="time" required value={apptForm.time} onChange={e => setApptForm({...apptForm, time: e.target.value})} className="w-full px-4 py-2 border rounded-xl" dir="ltr" /></div>
                      </div>
                      <div>
                          <label className="block text-sm font-bold mb-1">الحالة</label>
                          <select value={apptForm.status} onChange={e => setApptForm({...apptForm, status: e.target.value})} className="w-full px-4 py-2 border rounded-xl">
                              <option value="scheduled">قادم</option>
                              <option value="completed">مكتمل</option>
                              <option value="cancelled">ملغى</option>
                          </select>
                      </div>
                      <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold mt-2">حفظ الموعد</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
}