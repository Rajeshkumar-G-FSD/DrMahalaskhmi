import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI lazy-loaded or directly if key is checked
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI Chat features will fall back to rule-based responses.");
    }
    ai = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// In-Memory Database for Appointments to enable real fullstack interaction!
interface Appointment {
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

const appointments: Appointment[] = [
  {
    id: "apt-1",
    patientName: "Sophia Martinez",
    patientEmail: "datazynch@gmail.com",
    patientPhone: "+91 98765 43210",
    department: "Maternity Care & Obstetrics",
    doctor: "Dr. Lakshmi Priya, MBBS, DGO",
    date: "2026-06-25",
    timeSlot: "10:00 AM - 10:30 AM",
    notes: "Regular prenatal checkup. Currently at 24 weeks.",
    activityStreakNum: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: "apt-2",
    patientName: "Sophia Martinez",
    patientEmail: "datazynch@gmail.com",
    patientPhone: "+91 98765 43210",
    department: "Meditation & Prenatal Yoga",
    doctor: "Yogini Meenakshi (Meditation Specialist)",
    date: "2026-06-18",
    timeSlot: "08:00 AM - 09:00 AM",
    notes: "Guided soothing meditation & pelvic flexibility exercises.",
    activityStreakNum: 1,
    createdAt: new Date().toISOString()
  }
];

// Doctor database
const doctors = [
  {
    name: "Dr. Lakshmi Priya, MBBS, DGO",
    specialty: "Chief Gynaecologist & Obstetrician",
    experience: "18+ Years",
    bio: "Pioneer in reproductive health and natural childbirth. Dedicated to making every maternity experience beautiful, comfortable, and safe.",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Dr. Rajesh K., MD",
    specialty: "Paediatrician & Neonatologist",
    experience: "15+ Years",
    bio: "Expert in newborn assessment, pediatric growth tracking, and adolescent health. Renowned for his compassionate approach with infants.",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Dr. Aruna Devi, MBBS, DGO",
    specialty: "Maternal-Fetal Medicine Specialist",
    experience: "12+ Years",
    bio: "Specializes in high-risk pregnancies, fetal development scanning, and neonatal pre-care planning.",
    image: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Yogini Meenakshi",
    specialty: "Mindfulness & Prenatal Yoga Expert",
    experience: "10+ Years",
    bio: "Teaches specialized mindful breathing and relaxing pelvic stretches to help mothers prepare naturally for labor and find inner calmness.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400"
  }
];

// Chat prompt
const SYSTEM_INSTRUCTION = `You are "Aura", the warm and empathetic virtual health companion of Mahalakshmi Hospital, Kumalan Kuttai, Erode, Tamil Nadu.
Mahalakshmi Hospital is a premier medical center specializing in:
- Comprehensive Gynaecology & Obstetrics (led by renowned lead specialist Dr. Lakshmi Priya, MBBS, DGO)
- Maternity Care, Natural Birthing, and Painless Childbirth
- Pediatric Care & Neonatology (led by Dr. Rajesh K., MD)
- Holistic Well-being incorporating Meditation, Prenatal Yoga, Pranayama Breathing courses (guided by Yogini Meenakshi).

Hospital Address: 64/10, Perundurai Rd, Paari Nagar, Kumalan Kuttai, Palayadam, Erode, Tamil Nadu 638011.
Contact Phone: 095854 26336 (Open 24 Hours daily).

Your tone must be:
- Empathetic, supportive, reassuring, and warm. 
- You speak to individuals who might be feeling stressed, pregnant, or looking for healing.
- Maintain absolute professionalism with a gentle touch.

How you answer:
1. Provide helpful insights about women's health, maternity care, benefits of meditation/breathing exercises during pregnancy, or child safety.
2. If the user asks about scheduling, mention they can book appointments right here in the app via our high-contrast Appointment Widget.
3. Suggest relevant doctors: Dr. Lakshmi Priya for gynaecology/births; Dr. Rajesh K for pediatric issues; Yogini Meenakshi for stress relief, yoga, and meditation.
4. IMPORTANT: Always include a gentle medical disclaimer specifying that your input is for general educational & soothing purposes, and they should schedule a direct clinical consultation with Mahalakshmi Hospital's expert team for critical diagnoses. Address the patient with respect.`;

// ------------------------------------
// API routes
// ------------------------------------

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", port: PORT });
});

// Get Doctors
app.get("/api/doctors", (req, res) => {
  res.json(doctors);
});

// Get appointments
app.get("/api/appointments", (req, res) => {
  const email = req.query.email as string;
  if (email) {
    const filtered = appointments.filter(a => a.patientEmail.toLowerCase() === email.toLowerCase());
    return res.json(filtered);
  }
  res.json(appointments);
});

// Book appointment
app.post("/api/appointments", (req, res) => {
  const { patientName, patientEmail, patientPhone, department, doctor, date, timeSlot, notes } = req.body;

  if (!patientName || !patientEmail || !patientPhone || !department || !doctor || !date || !timeSlot) {
    return res.status(400).json({ error: "Missing required fields for reservation" });
  }

  const newApt: Appointment = {
    id: `apt-${Date.now()}`,
    patientName,
    patientEmail,
    patientPhone,
    department,
    doctor,
    date,
    timeSlot,
    notes: notes || "",
    activityStreakNum: 1,
    createdAt: new Date().toISOString()
  };

  appointments.push(newApt);
  res.status(201).json(newApt);
});

// Delete / Cancel appointment
app.delete("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  const index = appointments.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Appointment not found" });
  }
  appointments.splice(index, 1);
  res.json({ message: "Appointment canceled successfully" });
});

app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      // Fallback response for missing API key
      const fallbackReplies = [
        "Hello! I am Aura, your health assistant at Mahalakshmi Hospital. I highly recommend visiting us at Kumalan Kuttai, Erode, or booking a direct check-up with Dr. Lakshmi Priya for gynaecological concerns, or practicing guided maternity meditation with Yogini Meenakshi. To get full AI response features, please supply your real GEMINI_API_KEY in Settings > Secrets.",
        "Thank you for reaching out. At Mahalakshmi Hospital, we deliver 'Compassionate Precision' in maternal care and wellness. If you have any gynaecological or pediatric questions, Dr. Lakshmi Priya and Dr. Rajesh K are here 24/7. Could I help guide you on how to request an appointment?",
        "Regular breathing and prenatal meditation have wonderful benefits for prenatal health! Yogini Meenakshi conducts peaceful daily meditation sessions that enhance pelvic flow and mental relaxation. Let me know if you would like to book a slot for our holistic classes!"
      ];
      const randomReply = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
      return res.json({ text: randomReply });
    }

    const aiClient = getGeminiClient();
    
    // Prepare contents
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "I apologize, but I could not formulate a diagnostic reply. Please reach our 24/7 helpdesk directly." });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with our diagnostic systems. Please try again shortly or call our Erode helpdesk." });
  }
});

// ------------------------------------
// Express & Vite server routing
// ------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Mahalakshmi Hospital Fullstack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
