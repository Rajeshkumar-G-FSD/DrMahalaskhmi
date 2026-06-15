export interface Doctor {
  name: string;
  specialty: string;
  experience: string;
  bio: string;
  image: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  department: string;
  doctor: string;
  date: string;
  timeSlot: string;
  notes?: string;
  activityStreakNum?: number;
  createdAt: string;
}

export type ActiveTab = "home" | "treatments" | "meditation" | "chat" | "portal";

export interface ChatMessage {
  id: string;
  role: "user" | "aura" | "error";
  text: string;
  timestamp: Date;
}
