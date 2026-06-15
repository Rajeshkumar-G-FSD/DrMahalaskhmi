import React, { useState, useEffect } from "react";
import { Doctor, Appointment } from "../types";
import { Calendar, Clock, User, Mail, Phone, ChevronRight, CheckCircle2, MessageSquare, Loader, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface AppointmentWidgetProps {
  onClose?: () => void;
  onBookingSuccess?: (newAppointment: Appointment) => void;
  defaultDepartment?: string;
  defaultDoctor?: string;
}

const DEPARTMENTS = [
  "Maternity Care & Obstetrics",
  "Complex Pediatrics & Neonatology",
  "Gynaecology Screening",
  "Meditation & Prenatal Yoga"
];

const TIME_SLOTS = [
  "08:00 AM - 09:00 AM",
  "09:30 AM - 10:00 AM",
  "10:00 AM - 10:30 AM",
  "11:00 AM - 11:30 AM",
  "02:00 PM - 02:30 PM",
  "03:30 PM - 04:00 PM",
  "04:30 PM - 05:00 PM"
];

export default function AppointmentWidget({
  onClose,
  onBookingSuccess,
  defaultDepartment,
  defaultDoctor
}: AppointmentWidgetProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookedDetails, setBookedDetails] = useState<Appointment | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    patientName: "",
    patientEmail: "datazynch@gmail.com", // sensible default from context
    patientPhone: "",
    department: defaultDepartment || DEPARTMENTS[0],
    doctor: "",
    date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Tomorrow as default
    timeSlot: TIME_SLOTS[2],
    notes: ""
  });

  const [formError, setFormError] = useState("");

  // Fetch doctors lists from Express API
  useEffect(() => {
    setLoadingDoctors(true);
    fetch("/api/doctors")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load doctor lists");
        return res.json();
      })
      .then((data: Doctor[]) => {
        setDoctors(data);
        // Set default doctor based on department or selection
        const matchingDoc = data.find(d => d.specialty.toLowerCase().includes(formData.department.toLowerCase().split("&")[0].trim().substring(0, 5)));
        setFormData(prev => ({
          ...prev,
          doctor: defaultDoctor || (matchingDoc ? matchingDoc.name : data[0]?.name) || ""
        }));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // Update selected doctor automatically when department changes
  useEffect(() => {
    if (doctors.length === 0) return;
    
    let targetKeyword = "";
    if (formData.department.includes("Maternity")) targetKeyword = "Maternal";
    else if (formData.department.includes("Pediatrics")) targetKeyword = "Paediatrician";
    else if (formData.department.includes("Gynaecology")) targetKeyword = "Gynaecologist";
    else if (formData.department.includes("Meditation")) targetKeyword = "Yoga";

    const matchingDoc = doctors.find((d) => 
      d.specialty.toLowerCase().includes(targetKeyword.toLowerCase()) ||
      d.name.toLowerCase().includes(targetKeyword.toLowerCase())
    );

    if (matchingDoc) {
      setFormData(prev => ({ ...prev, doctor: matchingDoc.name }));
    } else {
      setFormData(prev => ({ ...prev, doctor: doctors[0]?.name || "" }));
    }
  }, [formData.department, doctors]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const selectDoctorByName = (doctorName: string) => {
    setFormData(prev => ({ ...prev, doctor: doctorName }));
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.patientName.trim()) {
      setFormError("Please enter the patient's full name.");
      return;
    }
    if (!formData.patientPhone.trim()) {
      setFormError("Please enter a contact mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Could not dispatch appointment request");
      }

      const createdAppointment: Appointment = await res.json();
      setBookedDetails(createdAppointment);
      if (onBookingSuccess) {
        onBookingSuccess(createdAppointment);
      }
    } catch (err: any) {
      setFormError(err.message || "A network failure prevented scheduling. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,105,107,0.08)] border border-cyan-100/50 p-6 sm:p-8 max-w-2xl mx-auto">
      {!bookedDetails ? (
        <form onSubmit={handleBookingSubmit} className="space-y-6">
          <div className="border-b border-cyan-100/50 pb-4 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-mint-soft text-primary-teal rounded-full text-xs font-sans font-bold uppercase tracking-widest mb-2 shadow-sm">
              <Sparkles className="h-3 w-3 text-primary-bright" />
              <span>Compassionate Care</span>
            </div>
            <h3 className="text-2xl font-bold font-display text-secondary-charcoal tracking-tight">
              Schedule Your Consultation
            </h3>
            <p className="text-sm font-sans text-neutral-slate mt-1">Erode's choice for maternal elegance, clinical precision & calming yoga.</p>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
              {formError}
            </div>
          )}

          {/* Contact details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="patientName" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Patient Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-slate">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  id="patientName"
                  name="patientName"
                  required
                  placeholder="e.g. Sophia Martinez"
                  value={formData.patientName}
                  onChange={handleChange}
                  className="pl-10 w-full py-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="patientPhone" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Mobile Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-slate">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  id="patientPhone"
                  name="patientPhone"
                  required
                  placeholder="+91 95854 26336"
                  value={formData.patientPhone}
                  onChange={handleChange}
                  className="pl-10 w-full py-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="patientEmail" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Personal Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-slate">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  id="patientEmail"
                  name="patientEmail"
                  required
                  placeholder="datazynch@gmail.com"
                  value={formData.patientEmail}
                  onChange={handleChange}
                  className="pl-10 w-full py-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="department" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Medical Specialty
              </label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-gray-50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Select Doctor area */}
          <div>
            <label className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
              Select Specialist Doctor
            </label>
            {loadingDoctors ? (
              <div className="flex items-center gap-2 text-xs py-3 text-neutral-slate">
                <Loader className="animate-spin h-4 w-4" />
                <span>Loading physician schedules...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                {doctors.map((doc) => {
                  const isSelected = formData.doctor === doc.name;
                  return (
                    <button
                      key={doc.name}
                      type="button"
                      onClick={() => selectDoctorByName(doc.name)}
                      className={`flex items-start gap-3 p-3 text-left border rounded-xl transition-all ${
                        isSelected
                          ? "bg-mint-soft/85 border-primary-bright ring-2 ring-primary-teal/20"
                          : "border-gray-100 bg-gray-50 hover:bg-gray-100/30"
                      }`}
                    >
                      <img src={doc.image} alt={doc.name} className="h-10 w-10 rounded-full object-cover shadow-sm mt-0.5 border border-white" />
                      <div>
                        <p className="text-sm font-bold text-secondary-charcoal leading-tight">{doc.name.split(",")[0]}</p>
                        <p className="text-xs font-medium text-primary-teal">{doc.specialty}</p>
                        <p className="text-[10px] text-gray-500 leading-normal mt-0.5">{doc.experience} active experience</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date & Time layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Consultation Date
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-slate">
                  <Calendar className="h-4 w-4" />
                </span>
                <input
                  type="date"
                  id="date"
                  name="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.date}
                  onChange={handleChange}
                  className="pl-10 w-full py-2.5 bg-gray-50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="timeSlot" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
                Preferred Time Slot
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-slate">
                  <Clock className="h-4 w-4" />
                </span>
                <select
                  id="timeSlot"
                  name="timeSlot"
                  value={formData.timeSlot}
                  onChange={handleChange}
                  className="pl-10 w-full py-2.5 bg-gray-50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Treatment Notes */}
          <div>
            <label htmlFor="notes" className="block text-xs font-bold text-neutral-slate uppercase tracking-wider mb-2">
              Diagnosis History / Notes (Optional)
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-neutral-slate">
                <MessageSquare className="h-4 w-4" />
              </span>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder="e.g. Regular gestational screening or prenatal guidance request"
                value={formData.notes}
                onChange={handleChange}
                className="pl-10 w-full py-2.5 bg-gray-50 focus:bg-white text-secondary-charcoal border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* Book trigger buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-cyan-100/50">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-sans text-sm font-semibold transition-all"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-primary-teal disabled:bg-cyan-800 text-white rounded-xl font-sans text-sm font-bold shadow-[0_8px_20px_rgba(0,105,107,0.25)] hover:shadow-[0_8px_24px_rgba(0,206,209,0.35)] transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader className="animate-spin h-4 w-4" />
                  <span>Securing Slot...</span>
                </>
              ) : (
                <>
                  <span>Schedule Consultation</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-6 space-y-6"
        >
          <div className="inline-flex p-4 bg-emerald-50 rounded-full border border-emerald-100 text-emerald-500 animate-bounce">
            <CheckCircle2 className="h-10 w-10 shrink-0" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold font-display text-secondary-charcoal">
              Slot Reserved Successfully!
            </h3>
            <p className="text-sm font-sans text-neutral-slate max-w-md mx-auto">
              Your appointment is fully registered at our Mahalakshmi Hospital campus on Perundurai Rd, Kumalan Kuttai, Erode.
            </p>
          </div>

          <div className="bg-mint-soft/70 border border-cyan-100 rounded-2xl p-5 text-left max-w-sm mx-auto space-y-3 shadow-sm font-sans">
            <div className="flex justify-between items-center pb-2 border-b border-cyan-100/40">
              <span className="text-xs font-bold text-neutral-slate">TRACKING ID</span>
              <span className="text-xs font-mono font-bold text-primary-teal uppercase">{bookedDetails.id}</span>
            </div>

            <div className="space-y-1.5 text-xs text-secondary-charcoal font-medium">
              <p><span className="text-neutral-slate font-normal">Patient:</span> {bookedDetails.patientName}</p>
              <p><span className="text-neutral-slate font-normal">Specialty:</span> {bookedDetails.department}</p>
              <p><span className="text-neutral-slate font-normal">Doctor:</span> {bookedDetails.doctor}</p>
              <p><span className="text-neutral-slate font-normal">Scheduled At:</span> {bookedDetails.date} ({bookedDetails.timeSlot})</p>
            </div>
            
            {bookedDetails.notes && (
              <div className="pt-2 border-t border-cyan-100/40 text-[11px] text-neutral-slate italic leading-tight">
                " {bookedDetails.notes} "
              </div>
            )}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => {
                setBookedDetails(null);
                setFormData(prev => ({
                  ...prev,
                  patientName: "",
                  notes: ""
                }));
              }}
              className="px-6 py-2.5 border border-primary-bright text-primary-teal hover:bg-mint-soft/30 rounded-xl font-semibold text-sm font-sans transition-all"
            >
              Book Another
            </button>

            {onClose ? (
              <button
                onClick={onClose}
                className="px-8 py-2.5 bg-primary-teal text-white hover:bg-cyan-800 rounded-xl font-bold text-sm font-sans shadow-md transition-all"
              >
                Close Portal
              </button>
            ) : (
              <p className="text-xs text-neutral-slate py-2.5">
                Check details under the <strong>Patient Portal</strong> category tab above.
              </p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
