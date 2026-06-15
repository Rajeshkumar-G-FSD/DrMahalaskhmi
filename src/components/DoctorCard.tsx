import React from "react";
import { Doctor } from "../types";
import { Award, ShieldAlert, Heart, Calendar } from "lucide-react";

interface DoctorCardProps {
  key?: string;
  doctor: Doctor;
  onBookWithDoctor: (docName: string, specialtyName: string) => void;
}

export default function DoctorCard({ doctor, onBookWithDoctor }: DoctorCardProps) {
  // Determine standard simplified department based on Doctor specialty
  const getDeptFromSpecialty = (spec: string) => {
    if (spec.toLowerCase().includes("maternal") || spec.toLowerCase().includes("obstetrician")) {
      return "Maternity Care & Obstetrics";
    }
    if (spec.toLowerCase().includes("paediatrician") || spec.toLowerCase().includes("neonatologist")) {
      return "Complex Pediatrics & Neonatology";
    }
    if (spec.toLowerCase().includes("gynaecologist")) {
      return "Gynaecology Screening";
    }
    return "Meditation & Prenatal Yoga";
  };

  const targetDept = getDeptFromSpecialty(doctor.specialty);

  return (
    <div className="bg-white border border-cyan-100/40 rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_12px_32px_rgba(0,105,107,0.06)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Headshot container */}
        <div className="relative h-56 sm:h-64 overflow-hidden bg-cream-bg">
          <img
            src={doctor.image}
            alt={doctor.name}
            className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
          />
          {/* Subtle logo accent */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-primary-teal flex items-center gap-1 shadow-sm border border-cyan-100/30">
            <Award className="h-3 w-3 text-primary-bright" />
            <span>{doctor.experience} Exp</span>
          </div>
        </div>

        {/* Info Area */}
        <div className="p-5 space-y-3">
          <div className="space-y-1">
            <h4 className="text-lg font-bold font-display text-secondary-charcoal tracking-tight leading-snug">
              {doctor.name}
            </h4>
            <p className="text-xs font-semibold text-primary-teal tracking-wide transition-colors">
              {doctor.specialty}
            </p>
          </div>
          
          <p className="text-xs text-neutral-slate font-sans leading-relaxed">
            {doctor.bio}
          </p>
        </div>
      </div>

      {/* Booking Fast trigger */}
      <div className="px-5 pb-5 pt-2 border-t border-cyan-50/40 flex items-center gap-3">
        <button
          onClick={() => onBookWithDoctor(doctor.name, targetDept)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-mint-soft hover:bg-primary-teal hover:text-white text-primary-teal rounded-xl text-xs font-bold transition-all"
        >
          <Calendar className="h-4 w-4" />
          <span>Book Slot</span>
        </button>
      </div>
    </div>
  );
}
