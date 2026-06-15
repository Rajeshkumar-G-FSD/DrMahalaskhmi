import { ActiveTab } from "../types";
import { Heart, Activity, Compass, MessageSquare, User, Menu, X, PhoneCall } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenBooking: () => void;
}

export default function Header({ activeTab, setActiveTab, onOpenBooking }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: "home", label: "Home", icon: Heart },
    { id: "treatments", label: "Clinical Specialties", icon: Compass },
    { id: "meditation", label: "Mindful Yoga", icon: Activity },
    { id: "chat", label: "Aura AI Companion", icon: MessageSquare },
    { id: "portal", label: "Patient Portal", icon: User },
  ] as { id: ActiveTab; label: string; icon: any }[];

  const handleTabClick = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md shadow-[0px_10px_30px_rgba(0,105,107,0.06)] border-b border-cyan-100/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Brand area */}
          <div className="flex-shrink-0 flex items-center gap-3">
            <button
              onClick={() => handleTabClick("home")}
              className="flex items-center gap-2 text-xl font-bold font-display text-primary-teal focus:outline-none transition-opacity hover:opacity-90"
            >
              <img
                alt="Mahalakshmi Hospital Logo"
                className="h-10 w-auto object-contain"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC21s9yDoihEPGnswBwFLnioqITCybwCvFIqOlyjQSfsgBzg4gvOI9y2sEKfvh3UozrLKL3_UbAXHvPPAFgtl9u3op01S1Krl66VfuLM2Eu79Z6FtnSvo1zGCA0ToLYW24pmV1Bave3OZ9AaY6rkLCfgUdONFxxDMqLzMXkKW4tZKdLTWa1y3hSnXesAzKsIi-HkYOcoRfWo-AxZqLlX9uAefaVz1JB6pWg7gTqaV3GvJFxP4_qPu8HC99XXPbltk19O68jYiJZhBg"
              />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {menuItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-sans text-sm font-semibold transition-all duration-250 hover:bg-cyan-50/50 ${
                    isActive
                      ? "text-primary-teal bg-mint-soft/80 shadow-[0_4px_12px_rgba(0,105,107,0.08)]"
                      : "text-neutral-slate hover:text-primary-teal"
                  }`}
                >
                  <IconComp className={`h-4 w-4 ${isActive ? "text-primary-teal stroke-[2.5px]" : "text-neutral-slate"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contact Fast Action & Booking button */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:09585426336"
              className="flex items-center gap-2 text-sm text-primary-teal font-sans font-bold hover:opacity-85 transition-opacity"
            >
              <PhoneCall className="h-4 w-4 text-primary-bright animate-bounce" />
              <span>095854 26336</span>
            </a>
            <button
              onClick={onOpenBooking}
              className="relative overflow-hidden px-5 py-2.5 bg-primary-teal text-white rounded-lg font-sans text-sm font-semibold hover:shadow-[0_8px_20px_rgba(0,206,209,0.35)] active:scale-95 transition-all duration-200"
            >
              Book Slot
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-primary-teal hover:bg-mint-soft/50 focus:outline-none transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-cyan-100 flex flex-col px-4 pt-2 pb-4 space-y-2 shadow-lg animate-fadeIn">
          {menuItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg font-sans text-base font-semibold transition-all ${
                  isActive
                    ? "text-primary-teal bg-mint-soft text-left"
                    : "text-neutral-slate hover:bg-gray-50 text-left"
                }`}
              >
                <IconComp className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          <div className="pt-2 border-t border-cyan-100 flex flex-col gap-3">
            <a
              href="tel:09585426336"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-mint-soft/50 rounded-lg text-primary-teal font-bold text-sm"
            >
              <PhoneCall className="h-4 w-4 text-primary-bright" />
              <span>Call Helpdesk: 095854 26336</span>
            </a>
            
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3 bg-primary-teal text-white rounded-lg text-center font-bold text-sm shadow-md"
            >
              Book Appointment
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
