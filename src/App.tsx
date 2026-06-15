import { useState, useEffect } from "react";
import { ActiveTab, Doctor, Appointment } from "./types";
import Header from "./components/Header";
import AppointmentWidget from "./components/AppointmentWidget";
import AuraChat from "./components/AuraChat";
import MeditationGuide from "./components/MeditationGuide";
import DoctorCard from "./components/DoctorCard";
import {
  Heart,
  Calendar,
  Shield,
  Activity,
  ArrowRight,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
  Bookmark,
  Users,
  Brain,
  Trash2,
  X,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookedAppointments, setBookedAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [portalEmail, setPortalEmail] = useState("datazynch@gmail.com");
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  
  // States to pre-fill slot booking from clinical tab
  const [prefilledDept, setPrefilledDept] = useState("");
  const [prefilledDoc, setPrefilledDoc] = useState("");

  // Fetch doctors and booked slots
  useEffect(() => {
    setLoadingDoctors(true);
    fetch("/api/doctors")
      .then((res) => res.json())
      .then((data) => setDoctors(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingDoctors(false));

    fetchAppointments();
  }, []);

  const fetchAppointments = () => {
    setLoadingAppointments(true);
    fetch(`/api/appointments?email=${encodeURIComponent(portalEmail)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Could not pull slots");
        return res.json();
      })
      .then((data) => setBookedAppointments(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingAppointments(false));
  };

  const handleCancelAppointment = async (id: string) => {
    const confirmCancel = window.confirm("Are you sure you would like to cancel this booked slot?");
    if (!confirmCancel) return;

    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Could not cancel allocation");
      
      // Update local state directly
      setBookedAppointments((prev) => prev.filter((a) => a.id !== id));
      alert("Your appointment has been successfully canceled.");
    } catch (err: any) {
      alert("Error cancelling appointment: " + err.message);
    }
  };

  const handleTriggerBooking = (docName?: string, deptName?: string) => {
    if (docName && deptName) {
      setPrefilledDoc(docName);
      setPrefilledDept(deptName);
    } else {
      setPrefilledDoc("");
      setPrefilledDept("");
    }
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = (newApp: Appointment) => {
    // Re-fetch patient appointments dynamically
    fetchAppointments();
    // Keep dialog open for feedback, it handles its own success screen beautifully!
  };

  return (
    <div className="min-h-screen bg-cream-bg text-secondary-charcoal flex flex-col font-sans">
      
      {/* Premium Top Navbar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBooking={() => handleTriggerBooking()}
      />

      {/* Main body content with subtle fixed margin top for fixed nav safety */}
      <main className="flex-grow pt-16">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-20 pb-20 overflow-hidden"
            >
              {/* 1. HERO LAYER WITH DECORATIVE ACCENTS */}
              <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-8 sm:pt-12 md:pt-16">
                {/* Visual organic soft circles in background */}
                <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-mint-soft rounded-full filter blur-3xl opacity-50 -z-10 translate-x-12 -translate-y-8 animate-soft-pulse"></div>
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-50 rounded-full filter blur-3xl opacity-35 -z-10 -translate-x-12 translate-y-8"></div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-6 space-y-6 text-left">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-mint-soft text-primary-teal rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                      <Sparkles className="h-3 w-3 text-primary-bright" />
                      <span>Excellence in Healthcare</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display leading-[1.1] tracking-tight text-secondary-charcoal">
                      Refreshing Care for <span className="text-primary-teal relative inline-block">
                        Life
                        <svg className="absolute -bottom-2.5 left-0 w-full text-primary-bright h-3.5" preserveAspectRatio="none" viewBox="0 0 100 10">
                          <path d="M0 5 Q 50 10 100 5" fill="transparent" stroke="currentColor" strokeWidth="4"></path>
                        </svg>
                      </span>
                    </h1>

                    <p className="text-base sm:text-lg text-neutral-slate font-sans leading-relaxed max-w-lg">
                      Expert gynaecology, comprehensive maternal nursing, and peaceful wellness counseling in Erode. Experience medical masterclass blended with true human touch at our clinical suites.
                    </p>

                    <div className="flex flex-wrap gap-4 pt-2">
                      <button
                        onClick={() => handleTriggerBooking()}
                        className="px-8 py-3.5 bg-primary-teal hover:bg-cyan-800 text-white rounded-xl font-bold text-sm shadow-[0_8px_24px_rgba(0,105,107,0.25)] hover:shadow-[0_8px_32px_rgba(0,105,107,0.35)] transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <span>Book Instant Slot</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => setActiveTab("treatments")}
                        className="px-7 py-3.5 border-2 border-primary-bright/20 hover:border-primary-teal hover:bg-mint-soft/30 text-primary-teal rounded-xl font-bold text-sm transition-all"
                      >
                        Explore Specialties
                      </button>
                    </div>

                    {/* Quick highlight numbers */}
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-cyan-100/40">
                      <div className="space-y-0.5">
                        <span className="text-2xl font-extrabold text-primary-teal font-display block leading-none">18+</span>
                        <span className="text-[10px] uppercase font-semibold text-neutral-slate tracking-wider">Years Experience</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-2xl font-extrabold text-primary-teal font-display block leading-none">24/7</span>
                        <span className="text-[10px] uppercase font-semibold text-neutral-slate tracking-wider">Maternity Care</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-2xl font-extrabold text-primary-teal font-display block leading-none">10k+</span>
                        <span className="text-[10px] uppercase font-semibold text-neutral-slate tracking-wider">Healthy Deliveries</span>
                      </div>
                    </div>
                  </div>

                  {/* Female Doctor and warm patient imagery section */}
                  <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                    <div className="relative w-full max-w-[480px] aspect-[4/5] organic-shape overflow-hidden shadow-[0_20px_50px_rgba(0,105,107,0.12)] border-2 border-white bg-mint-soft">
                      <img
                        alt="Mahalakshmi Hospital Practitioner and Client"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-iI3Ac9Qoo-iSv-qta3_P9zdnindB-eRYw91bQ-gCp8Q2wPdbAkfCMIstZsYCQfEMt0nWYYRnU0iQdAtshRvCNXk1Fat1TXDuYP1njlUcWKqK_78DdKhEYNmcUOYlDgjtMGCB18m3lBLOZpzghdiZOiIwbeu55IT_8HnmgpuY04k01ANrlGq2uame_zra6BU9-8ngBXIYF1WJ2WMn2JhdORwsqBqTbDVfPJeUlcewb8jdPOIZDQbFWWZ2Mi-P3ZvuOxVPVC7m_SU"
                      />
                    </div>

                    {/* Floating Ambient Card: 24/7 Emergency */}
                    <div className="absolute bottom-10 -left-4 sm:left-4 glass-panel rounded-2xl p-4 sm:p-5 flex items-center gap-4.5 shadow-lg border border-cyan-100/50">
                      <div className="w-12 h-12 bg-primary-teal text-white rounded-full flex items-center justify-center shadow-md shrink-0">
                        <Heart className="h-5 w-5 animate-pulse fill-white" />
                      </div>
                      <div>
                        <p className="text-lg font-bold font-display text-secondary-charcoal leading-none">24/7 Help</p>
                        <p className="text-xs text-neutral-slate mt-1 font-sans font-medium">Continuous Critical Care</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. SPECIFIC 3D INTERACTIVE CAROUSEL MOCKUP */}
              <section className="bg-white border-y border-cyan-100/20 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="text-xs font-bold text-primary-teal uppercase tracking-widest font-sans">Our Care Ecosystem</span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-secondary-charcoal tracking-tight">
                      Specialized Healing Branches
                    </h2>
                    <p className="text-sm sm:text-base text-neutral-slate leading-relaxed font-sans font-medium">
                      Bridging medical diagnostics with therapeutic meditation for women, mothers, and infants.
                    </p>
                  </div>

                  {/* Carousel list of specialties */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Specialty 1 */}
                    <div className="group bg-[#fbf9f8] p-6 rounded-2xl border border-cyan-100/10 hover:border-primary-bright/35 hover:bg-white hover:shadow-[0_12px_24px_rgba(0,105,107,0.05)] transition-all duration-300 space-y-4">
                      <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold font-display">
                        01
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-secondary-charcoal group-hover:text-primary-teal transition-colors">
                          Maternity & Birthing
                        </h4>
                        <p className="text-xs text-neutral-slate leading-relaxed">
                          Comfortable pain-relief childbirth delivery rooms, fetal scanning, and postpartum care.
                        </p>
                      </div>
                      <button
                        onClick={() => handleTriggerBooking("", "Maternity Care & Obstetrics")}
                        className="text-xs font-extrabold text-primary-teal flex items-center gap-1 hover:gap-1.5 transition-all text-left"
                      >
                        <span>Learn details</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Specialty 2 */}
                    <div className="group bg-[#fbf9f8] p-6 rounded-2xl border border-cyan-100/10 hover:border-primary-bright/35 hover:bg-white hover:shadow-[0_12px_24px_rgba(0,105,107,0.05)] transition-all duration-300 space-y-4">
                      <div className="w-12 h-12 rounded-xl bg-cyan-50 text-primary-teal flex items-center justify-center font-bold font-display">
                        02
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-secondary-charcoal group-hover:text-primary-teal transition-colors">
                          Pediatric ICU & Ward
                        </h4>
                        <p className="text-xs text-neutral-slate leading-relaxed">
                          Led by specialized neonatal advisors for newborn screening and emergency health checks.
                        </p>
                      </div>
                      <button
                        onClick={() => handleTriggerBooking("", "Complex Pediatrics & Neonatology")}
                        className="text-xs font-extrabold text-primary-teal flex items-center gap-1 hover:gap-1.5 transition-all text-left"
                      >
                        <span>Learn details</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Specialty 3 */}
                    <div className="group bg-[#fbf9f8] p-6 rounded-2xl border border-cyan-100/10 hover:border-primary-bright/35 hover:bg-white hover:shadow-[0_12px_24px_rgba(0,105,107,0.05)] transition-all duration-300 space-y-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold font-display">
                        03
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-secondary-charcoal group-hover:text-primary-teal transition-colors">
                          Gynaecology Screen
                        </h4>
                        <p className="text-xs text-neutral-slate leading-relaxed">
                          Expert preventative care, fertility counseling, menstrual control, and menopause ease.
                        </p>
                      </div>
                      <button
                        onClick={() => handleTriggerBooking("", "Gynaecology Screening")}
                        className="text-xs font-extrabold text-primary-teal flex items-center gap-1 hover:gap-1.5 transition-all text-left"
                      >
                        <span>Learn details</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Specialty 4 */}
                    <div className="group bg-[#fbf9f8] p-6 rounded-2xl border border-cyan-100/10 hover:border-primary-bright/35 hover:bg-white hover:shadow-[0_12px_24px_rgba(0,105,107,0.05)] transition-all duration-300 space-y-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold font-display">
                        04
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-secondary-charcoal group-hover:text-primary-teal transition-colors">
                          Prenatal Meditation
                        </h4>
                        <p className="text-xs text-neutral-slate leading-relaxed">
                          Guided rhythmic breathing to reduce blood pressure and build a tranquil uterine home.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab("meditation")}
                        className="text-xs font-extrabold text-primary-teal flex items-center gap-1 hover:gap-1.5 transition-all text-left"
                      >
                        <span>Learn details</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. PREMIUM INTEGRATED "WHY US" POINTS */}
              <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14">
                <div className="text-center space-y-2.5 max-w-xl mx-auto">
                  <span className="text-xs font-bold text-primary-teal uppercase tracking-widest font-sans">Human Touch & Precision</span>
                  <h2 className="text-3xl font-bold font-display tracking-tight">What Makes Us Special</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Item 1 */}
                  <div className="bg-white rounded-2xl p-6 border border-cyan-100/20 shadow-sm hover:shadow-md transition-all space-y-5">
                    <div className="w-12 h-12 bg-mint-soft text-primary-teal rounded-full flex items-center justify-center shadow-inner shrink-0">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold font-display">World-Class Doctors</h4>
                      <p className="text-xs font-sans text-neutral-slate leading-relaxed">
                        Our clinical experts have extensive specialist backgrounds in maternal-fetal medicine, neonatology, and laparoscopic surgeries.
                      </p>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div className="bg-white rounded-2xl p-6 border border-cyan-100/20 shadow-sm hover:shadow-md transition-all space-y-5">
                    <div className="w-12 h-12 bg-mint-soft text-primary-teal rounded-full flex items-center justify-center shadow-inner shrink-0">
                      <Brain className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold font-display">Restorative Atmosphere</h4>
                      <p className="text-xs font-sans text-neutral-slate leading-relaxed">
                        Unwinding spatial design that replaces traditional "cold hospital nervousness" with soft aromatherapy, green lounges, and guided meditation rooms.
                      </p>
                    </div>
                  </div>

                  {/* Item 3 */}
                  <div className="bg-white rounded-2xl p-6 border border-cyan-100/20 shadow-sm hover:shadow-md transition-all space-y-5">
                    <div className="w-12 h-12 bg-mint-soft text-primary-teal rounded-full flex items-center justify-center shadow-inner shrink-0">
                      <Activity className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold font-display">24/7 Response</h4>
                      <p className="text-xs font-sans text-neutral-slate leading-relaxed">
                        Equipped with pediatric life supports, high-care ventilators, and obstetric surgeons ready around the clock for any emergency.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. CLINCIAL FAST DIRECTIVES FAQ */}
              <section className="bg-white border-t border-cyan-100/20 py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
                  <div className="text-center space-y-1 max-w-md mx-auto">
                    <span className="text-xs font-bold text-primary-teal uppercase tracking-wider font-sans">Frequently Asked Questions</span>
                    <h3 className="text-2xl font-bold font-display text-secondary-charcoal tracking-tight">Patient Inquiries</h3>
                  </div>

                  <div className="space-y-4 font-sans text-xs">
                    <div className="bg-[#fbf9f8] p-4 rounded-xl border border-gray-100">
                      <p className="font-bold text-secondary-charcoal">Do I need an appointment for prenatal meditation classes?</p>
                      <p className="text-neutral-slate mt-1.5 leading-relaxed">While walk-ins are welcome, practicing slots filler quickly. We recommend scheduling beforehand under the "Mindful Yoga" or booking widget for a structured routine.</p>
                    </div>

                    <div className="bg-[#fbf9f8] p-4 rounded-xl border border-gray-100">
                      <p className="font-bold text-secondary-charcoal">Is Dr. Lakshmi Priya available for emergency cases at Erode?</p>
                      <p className="text-neutral-slate mt-1.5 leading-relaxed">Yes, our chief maternity head, Dr. Lakshmi Priya, and our neonatologist, Dr. Rajesh, supervise our 24/7 labor suites and critical infant diagnostics.</p>
                    </div>

                    <div className="bg-[#fbf9f8] p-4 rounded-xl border border-gray-100">
                      <p className="font-bold text-secondary-charcoal">How can I track my active booked appointments?</p>
                      <p className="text-neutral-slate mt-1.5 leading-relaxed">You can log into our <strong>Patient Portal</strong> category tab above with your email (datazynch@gmail.com) to view active tracking codes, details, and request modifications.</p>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === "treatments" && (
            <motion.div
              key="treatments"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12"
            >
              <div className="border-b border-cyan-100/40 pb-6">
                <h2 className="text-3xl font-bold font-display tracking-tight">Clinical Specialists & Specialties</h2>
                <p className="text-sm text-neutral-slate mt-1 max-w-lg font-sans">
                  Meet our board-certified diagnostic experts and select your dedicated caregiver.
                </p>
              </div>

              {/* Highlight Clinical Specialties Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8">
                  {loadingDoctors ? (
                    <div className="text-center py-20 text-neutral-slate space-y-2">
                      <Activity className="animate-spin h-8 w-8 text-primary-teal mx-auto" />
                      <p className="text-xs font-semibold uppercase tracking-wider font-sans">Loading Clinical staff lists...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {doctors.map((doc) => (
                        <DoctorCard
                          key={doc.name}
                          doctor={doc}
                          onBookWithDoctor={(docName, deptName) => handleTriggerBooking(docName, deptName)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right side banner promoting Aura assistant */}
                <div className="lg:col-span-4 bg-primary-teal text-white p-6 rounded-2xl space-y-6 shadow-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-bright/20 rounded-full blur-2xl"></div>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-primary-bright uppercase tracking-widest font-mono">Need Quick Guidance?</span>
                    <h4 className="text-xl font-bold font-display">Chat With Aura AI</h4>
                    <p className="text-xs text-cyan-100 font-sans leading-relaxed">
                      Unsure which therapist or gynaecologist suits your gestational months? Ask Aura, our companion advisor, for rapid clinical matches.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveTab("chat")}
                    className="w-full py-2.5 bg-white text-primary-teal hover:bg-mint-soft text-center text-xs font-bold rounded-xl transition-all shadow-md"
                  >
                    Launch Chat Assistant
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "meditation" && (
            <motion.div
              key="meditation"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="py-10"
            >
              <MeditationGuide />
            </motion.div>
          )}

          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="max-w-4xl mx-auto px-4 sm:px-6 py-8"
            >
              <AuraChat />
            </motion.div>
          )}

          {activeTab === "portal" && (
            <motion.div
              key="portal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8"
            >
              <div className="border-b border-cyan-100/40 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-bold font-display tracking-tight">Mahalakshmi Patient Portal</h2>
                  <p className="text-sm text-neutral-slate mt-1 font-sans">
                    Track, edit, or cancel active surgical check-ups and yoga slot registrations.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={portalEmail}
                    onChange={(e) => setPortalEmail(e.target.value)}
                    placeholder="Enter email..."
                    className="px-3 py-1.5 bg-white text-secondary-charcoal text-xs font-medium border border-cyan-100 rounded-lg outline-none focus:border-primary-teal font-sans"
                  />
                  <button
                    onClick={fetchAppointments}
                    className="px-3.5 py-1.5 bg-primary-teal text-white hover:bg-cyan-800 text-xs font-bold rounded-lg font-sans transition-all cursor-pointer"
                  >
                    Sync
                  </button>
                </div>
              </div>

              {/* Tracker board indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans text-xs">
                <div className="bg-white rounded-xl p-4 border border-cyan-50 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-mint-soft text-primary-teal flex items-center justify-center shrink-0">
                    <Bookmark className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-gray-400 font-medium block">Active Bookings</span>
                    <span className="text-lg font-bold text-secondary-charcoal leading-none">{bookedAppointments.length} Reservation{bookedAppointments.length === 1 ? "" : "s"}</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-cyan-50 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <Heart className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-gray-400 font-medium block">Maternity Week</span>
                    <span className="text-lg font-bold text-secondary-charcoal leading-none">Week 24 (Cohort A)</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-cyan-50 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-gray-400 font-medium block">Mindfulness Stream</span>
                    <span className="text-lg font-bold text-secondary-charcoal leading-none">3 Days Streak</span>
                  </div>
                </div>
              </div>

              {/* appointments lists container */}
              <div className="bg-white border border-cyan-100/40 rounded-2xl p-6 shadow-sm space-y-6">
                <h3 className="text-lg font-bold font-display text-secondary-charcoal">Your Scheduled Consultations</h3>

                {loadingAppointments ? (
                  <div className="text-center py-12 text-neutral-slate space-y-2">
                    <Activity className="animate-spin h-7 w-7 text-primary-teal mx-auto" />
                    <p className="text-xs font-sans">Connecting to clinic database...</p>
                  </div>
                ) : bookedAppointments.length === 0 ? (
                  <div className="text-center py-14 space-y-4">
                    <Info className="h-10 w-10 text-gray-300 mx-auto" />
                    <div className="space-y-1 max-w-sm mx-auto">
                      <p className="text-sm font-bold text-secondary-charcoal">No Active Bookings Located</p>
                      <p className="text-xs text-neutral-slate font-sans leading-relaxed">
                        Currently no slot reservation exists with the email address {portalEmail}. Try booking a slot with our fast booking widget.
                      </p>
                    </div>
                    <button
                      onClick={() => handleTriggerBooking()}
                      className="px-6 py-2 bg-primary-teal hover:bg-cyan-800 text-white rounded-xl font-bold text-xs font-sans transition-all p-1"
                    >
                      Schedule Slot Now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookedAppointments.map((appt) => (
                      <div
                        key={appt.id}
                        className="p-5 border border-cyan-50/50 bg-[#fbf9f8]/45 hover:bg-[#fbf9f8]/90 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors font-sans text-xs"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 bg-mint-soft text-primary-teal rounded-full font-bold uppercase tracking-wider text-[10px]">
                              {appt.department}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              ID: {appt.id}
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-secondary-charcoal">Specialist: {appt.doctor}</h4>
                            <p className="text-neutral-slate font-medium">Scheduled for: <strong className="text-primary-teal">{appt.date}</strong> during <span className="text-gray-800 font-semibold">{appt.timeSlot}</span></p>
                            <p className="text-gray-400">Patient: {appt.patientName} | Phone: {appt.patientPhone}</p>
                          </div>
                          
                          {appt.notes && (
                            <p className="text-[11px] text-gray-500 italic bg-white border border-gray-100 rounded-lg p-2 max-w-lg">
                              Notes: "{appt.notes}"
                            </p>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                          <a
                            href="tel:09585426336"
                            className="px-4.5 py-2 border border-gray-200 hover:bg-white text-neutral-slate hover:text-primary-teal rounded-xl text-xs font-semibold transition-all text-center leading-none inline-flex items-center"
                          >
                            Call Support
                          </a>
                          
                          <button
                            onClick={() => handleCancelAppointment(appt.id)}
                            className="p-2.5 bg-red-50 hover:bg-red-100 border border-red-200/50 text-red-600 rounded-xl transition-all flex items-center justify-center cursor-pointer"
                            title="Cancel Booking"
                          >
                            <Trash2 className="h-4 w-4 shrink-0" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 5. GORGEOUS STYLED CLINIC FOOTER */}
      <footer className="bg-white border-t border-cyan-100/30 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10">
            {/* Branding Details */}
            <div className="md:col-span-5 space-y-4">
              <img
                alt="Mahalakshmi Hospital Logo"
                className="h-12 w-auto object-contain"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC21s9yDoihEPGnswBwFLnioqITCybwCvFIqOlyjQSfsgBzg4gvOI9y2sEKfvh3UozrLKL3_UbAXHvPPAFgtl9u3op01S1Krl66VfuLM2Eu79Z6FtnSvo1zGCA0ToLYW24pmV1Bave3OZ9AaY6rkLCfgUdONFxxDMqLzMXkKW4tZKdLTWa1y3hSnXesAzKsIi-HkYOcoRfWo-AxZqLlX9uAefaVz1JB6pWg7gTqaV3GvJFxP4_qPu8HC99XXPbltk19O68jYiJZhBg"
              />
              <p className="text-xs text-neutral-slate leading-relaxed font-sans max-w-sm font-medium">
                Compassionate Precision in Healthcare. Providing world-class medical screening, women's fertility, neonatal monitors, and prenatal restorative yoga inside a caring architecture.
              </p>
            </div>

            {/* Address & Quick Info */}
            <div className="md:col-span-4 space-y-3 font-sans text-xs">
              <h5 className="font-bold text-secondary-charcoal tracking-wide uppercase text-[10px]">Erode Campus</h5>
              <div className="flex items-start gap-2.5 text-neutral-slate">
                <MapPin className="h-4 w-4 text-primary-teal shrink-0 mt-0.5" />
                <p className="leading-snug">
                  64/10, Perundurai Rd, Paari Nagar,<br />
                  Kumalan Kuttai, Palayadam,<br />
                  Erode, Tamil Nadu 638011
                </p>
              </div>
            </div>

            {/* Contacts & Quick help */}
            <div className="md:col-span-3 space-y-3 font-sans text-xs">
              <h5 className="font-bold text-secondary-charcoal tracking-wide uppercase text-[10px]">Support Hotlines</h5>
              <div className="flex items-center gap-2.5 text-neutral-slate">
                <Phone className="h-4 w-4 text-primary-teal shrink-0" />
                <p className="font-bold text-secondary-charcoal">095854 26336</p>
              </div>
              <div className="flex items-center gap-2.5 text-neutral-slate">
                <Clock className="h-4 w-4 text-primary-teal shrink-0" />
                <p>Open 24 hours daily (Mon-Sun)</p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-cyan-50 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-gray-400 font-sans">
            <p>© 2026 Mahalakshmi Hospital. All rights reserved. Compassionate Precision.</p>
            <div className="flex gap-4 font-semibold text-neutral-slate">
              <button onClick={() => setActiveTab("home")} className="hover:text-primary-teal">Home</button>
              <button onClick={() => setActiveTab("treatments")} className="hover:text-primary-teal">Clinical Staff</button>
              <button onClick={() => setActiveTab("meditation")} className="hover:text-primary-teal">Restorative Yoga</button>
              <button onClick={() => setActiveTab("chat")} className="hover:text-primary-teal">Aura AI Companion</button>
            </div>
          </div>
        </div>
      </footer>

      {/* 6. BOOKING AND APPOINTMENT FORM DIALOG OVERLAY SCREEN */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Dark glass backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBookingModalOpen(false)}
              className="fixed inset-0 bg-[#1b1c1c]/50 backdrop-blur-sm"
            ></motion.div>

            {/* Actual widget scale entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              className="relative w-full max-w-2xl z-10"
            >
              {/* Close Button tag */}
              <button
                onClick={() => setIsBookingModalOpen(false)}
                className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-gray-100 rounded-full text-secondary-charcoal transition-colors shadow-sm border border-gray-200 z-20 focus:outline-none"
              >
                <X className="h-4 w-4" />
              </button>

              <AppointmentWidget
                defaultDepartment={prefilledDept}
                defaultDoctor={prefilledDoc}
                onClose={() => setIsBookingModalOpen(false)}
                onBookingSuccess={handleBookingSuccess}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
