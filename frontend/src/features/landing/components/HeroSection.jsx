import React from 'react';
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection"; // <-- Import the new Hero
import { 
  Compass, 
  Target, 
  Map, 
  TrendingUp, 
  Award, 
  Activity, 
  Layers,
  Database
} from 'lucide-react';

export default function CareerOS() {
  return (
    <div className="min-h-screen relative overflow-hidden font-sans text-slate-800 bg-[url('/images/image.png')] bg-cover bg-center bg-no-repeat bg-fixed">
      
      {/* Background Overlay for better text contrast */}
      <div className="absolute inset-0 bg-white/20 -z-10 pointer-events-none" />

      {/* Navigation */}
      <Navbar />

      {/* New Hero Section Component */}
      <HeroSection />

      {/* Section 2: Five Questions */}
      <section id="features" className="relative z-10 py-24 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Five Questions. One Clear Direction.</h2>
          <p className="text-slate-600 text-lg">Each addressing a vital part of your career journey.</p>
        </div>

        <div className="relative h-[450px] w-full max-w-4xl mx-auto bg-white/20 backdrop-blur-md border border-white/40 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] flex items-center justify-center">
          
          {/* Connecting Lines SVG */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ filter: 'drop-shadow(0 0 4px rgba(167, 139, 250, 0.3))' }}>
            <line x1="50%" y1="50%" x2="50%" y2="22%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="50%" y1="50%" x2="75%" y2="35%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="50%" y1="50%" x2="70%" y2="70%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="50%" y1="50%" x2="30%" y2="70%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="50%" y1="50%" x2="25%" y2="35%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            
            {/* Glowing dots on lines */}
            <circle cx="50%" cy="36%" r="3" fill="#a78bfa" />
            <circle cx="62.5%" cy="42.5%" r="3" fill="#a78bfa" />
            <circle cx="60%" cy="60%" r="3" fill="#a78bfa" />
            <circle cx="40%" cy="60%" r="3" fill="#a78bfa" />
            <circle cx="37.5%" cy="42.5%" r="3" fill="#a78bfa" />
          </svg>

          {/* Central Node */}
          <div className="absolute z-10 w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-indigo-100/90 to-purple-200/90 backdrop-blur-md border border-white flex items-center justify-center shadow-[0_0_50px_rgba(167,139,250,0.5)]">
            <span className="font-bold text-slate-800 text-xl">CareerOS</span>
          </div>

          {/* Nodes */}
          <div className="absolute top-[10%] md:top-[12%] left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2.5 shadow-sm flex items-center gap-2 z-10">
             <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-600"><Target size={14} /></div>
             <span className="text-xs md:text-sm font-medium text-slate-700">01 Where am I in my skill journey?</span>
          </div>

          <div className="absolute top-[30%] md:top-[32%] right-[5%] md:right-[10%] bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2.5 shadow-sm flex items-center gap-2 z-10">
             <div className="w-6 h-6 rounded-full bg-pink-100 flex items-center justify-center text-pink-600"><Compass size={14} /></div>
             <span className="text-xs md:text-sm font-medium text-slate-700">02 Which tech careers match me?</span>
          </div>

          <div className="absolute bottom-[15%] md:bottom-[20%] right-[10%] md:right-[15%] bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2.5 shadow-sm flex items-center gap-2 z-10">
             <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-600"><TrendingUp size={14} /></div>
             <span className="text-xs md:text-sm font-medium text-slate-700">03 Which skills need improvement?</span>
          </div>

          <div className="absolute bottom-[15%] md:bottom-[20%] left-[10%] md:left-[15%] bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2.5 shadow-sm flex items-center gap-2 z-10">
             <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><Map size={14} /></div>
             <span className="text-xs md:text-sm font-medium text-slate-700">04 What should I learn or build next?</span>
          </div>

          <div className="absolute top-[30%] md:top-[32%] left-[5%] md:left-[10%] bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2.5 shadow-sm flex items-center gap-2 z-10">
             <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-orange-600"><Award size={14} /></div>
             <span className="text-xs md:text-sm font-medium text-slate-700">05 How do I measure my progress?</span>
          </div>

        </div>
      </section>

      {/* Section 3: End-to-End Flow */}
      <section id="how-it-works" className="relative z-10 py-24 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">The End-to-End CareerOS Flow</h2>
          <p className="text-slate-600 text-lg">From onboarding to continuous adaptation</p>
        </div>

        <div className="relative max-w-5xl mx-auto h-[500px]">
           {/* Background Path SVG (S-Curve) */}
           <svg className="absolute inset-0 w-full h-full -z-10" viewBox="0 0 1200 500" fill="none" preserveAspectRatio="none">
              <path d="M 150 80 L 1050 80 C 1100 80, 1100 150, 1050 180 L 150 180 C 100 180, 100 250, 150 280 L 1050 280 C 1100 280, 1100 350, 1050 380 L 150 380" 
                    stroke="url(#pathGrad)" strokeWidth="2" strokeDasharray="8 8" strokeLinecap="round" />
              <defs>
                <linearGradient id="pathGrad" x1="0" y1="0" x2="1200" y2="0">
                   <stop offset="0%" stopColor="#fbcfe8" />
                   <stop offset="50%" stopColor="#c4b5fd" />
                   <stop offset="100%" stopColor="#bfdbfe" />
                </linearGradient>
              </defs>
           </svg>

           <div className="grid grid-cols-3 gap-y-32 h-full content-center relative z-10">
              
              {/* Row 1 */}
              <div className="col-start-1 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">01</div>
                    <span className="text-sm font-medium text-slate-700">Register / Login</span>
                 </div>
              </div>
              <div className="col-start-2 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">02</div>
                    <span className="text-sm font-medium text-slate-700">Student Onboarding</span>
                 </div>
              </div>
              <div className="col-start-3 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">03</div>
                    <span className="text-sm font-medium text-slate-700">Explore & Select Career</span>
                 </div>
              </div>

              {/* Row 2 (Reversed Order) */}
              <div className="col-start-1 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">06</div>
                    <span className="text-sm font-medium text-slate-700">Personalised Roadmap</span>
                 </div>
              </div>
              <div className="col-start-2 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-xs font-bold">05</div>
                    <span className="text-sm font-medium text-slate-700">Calculate Skill Gaps</span>
                 </div>
              </div>
              <div className="col-start-3 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">04</div>
                    <span className="text-sm font-medium text-slate-700">Skill Assessment</span>
                 </div>
              </div>

              {/* Row 3 */}
              <div className="col-start-1 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-xs font-bold">07</div>
                    <span className="text-sm font-medium text-slate-700">Learning Tasks</span>
                 </div>
              </div>
              <div className="col-start-2 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-xs font-bold">08</div>
                    <span className="text-sm font-medium text-slate-700">Track Progress</span>
                 </div>
              </div>
              <div className="col-start-3 flex justify-center">
                 <div className="bg-white/70 backdrop-blur-md border border-white rounded-full pl-2 pr-5 py-2 shadow-sm flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">09</div>
                    <span className="text-sm font-medium text-slate-700">Reassess & Adapt</span>
                 </div>
              </div>

           </div>
        </div>
      </section>

      {/* Section 4: Architecture */}
      <section id="architecture" className="relative z-10 py-24 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Modular Monolith. Hybrid Intelligence.</h2>
          <p className="text-slate-600 text-lg">Deterministic precision paired with validated AI reasoning</p>
        </div>

        <div className="relative max-w-5xl mx-auto">
           {/* Connecting lines SVG */}
           <svg className="absolute inset-0 w-full h-full pointer-events-none -z-10" viewBox="0 0 1000 400">
              <path d="M 300 120 C 400 120, 450 200, 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />
              <path d="M 300 200 L 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />
              <path d="M 300 280 C 400 280, 450 200, 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />
              
              <path d="M 700 120 C 600 120, 550 200, 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />
              <path d="M 700 200 L 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />
              <path d="M 700 280 C 600 280, 550 200, 500 200" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" fill="none" />

              <line x1="500" y1="250" x2="500" y2="350" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 4" />
           </svg>

           <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10 mb-16">
              
              {/* Left Column */}
              <div className="w-full md:w-[300px] bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl p-5 shadow-sm space-y-3 relative">
                 <div className="absolute -top-3 left-4 bg-white/80 border border-white px-2 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                    <Layers size={12} className="text-indigo-500" />
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Deterministic Logic</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center mt-2">
                    <span className="text-sm font-medium text-slate-700">Skill-Gap Calculation</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center">
                    <span className="text-sm font-medium text-slate-700">Assessment Scoring</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center">
                    <span className="text-sm font-medium text-slate-700">Career Ranking</span>
                 </div>
              </div>

              {/* Center Column */}
              <div className="w-full md:w-auto flex justify-center">
                 <div className="w-40 h-40 rounded-full bg-gradient-to-br from-indigo-100/90 to-purple-200/90 backdrop-blur-md border border-white flex flex-col items-center justify-center shadow-[0_0_40px_rgba(167,139,250,0.4)] text-center p-4">
                    <span className="text-base font-bold text-slate-800">Pydantic</span>
                    <span className="text-sm text-slate-600">Validation</span>
                 </div>
              </div>

              {/* Right Column */}
              <div className="w-full md:w-[300px] bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl p-5 shadow-sm space-y-3 relative">
                 <div className="absolute -top-3 right-4 bg-white/80 border border-white px-2 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                    <Activity size={12} className="text-purple-500" />
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Structured LLM Layer</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center mt-2">
                    <span className="text-sm font-medium text-slate-700">Roadmap Generation</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center">
                    <span className="text-sm font-medium text-slate-700">Gap Explanations</span>
                 </div>
                 <div className="bg-white/60 border border-white rounded-xl p-3 shadow-sm text-center">
                    <span className="text-sm font-medium text-slate-700">Groq / Ollama Adapter</span>
                 </div>
              </div>

           </div>

           {/* Bottom Bar (Database) */}
           <div className="w-full max-w-2xl mx-auto bg-white/50 backdrop-blur-md border border-white rounded-full py-3 px-6 shadow-sm text-center mb-12 flex items-center justify-center gap-2">
              <Database size={16} className="text-slate-500" />
              <span className="text-sm font-medium text-slate-700">PostgreSQL Persistence</span>
           </div>

           {/* Tech Stack Tags */}
           <div className="flex flex-wrap justify-center gap-3">
              <span className="px-5 py-2 bg-red-100/60 text-red-700 rounded-full text-xs font-semibold border border-red-200/50 shadow-sm">React</span>
              <span className="px-5 py-2 bg-purple-100/60 text-purple-700 rounded-full text-xs font-semibold border border-purple-200/50 shadow-sm">Vite</span>
              <span className="px-5 py-2 bg-cyan-100/60 text-cyan-700 rounded-full text-xs font-semibold border border-cyan-200/50 shadow-sm">Tailwind CSS</span>
              <span className="px-5 py-2 bg-orange-100/60 text-orange-700 rounded-full text-xs font-semibold border border-orange-200/50 shadow-sm">TanStack Query</span>
              <span className="px-5 py-2 bg-emerald-100/60 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200/50 shadow-sm">FastAPI</span>
              <span className="px-5 py-2 bg-slate-200/60 text-slate-700 rounded-full text-xs font-semibold border border-slate-300/50 shadow-sm">SQLAlchemy</span>
           </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 px-4 max-w-4xl mx-auto text-center">
         <div className="bg-white/30 backdrop-blur-xl border border-white/50 rounded-3xl p-12 shadow-[0_8px_32px_0_rgba(31,38,135,0.05)]">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8 leading-tight">
               Ready to turn career confusion<br/>into a structured journey?
            </h2>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
               <button className="w-full sm:w-auto bg-white/80 backdrop-blur-md border border-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-white transition shadow-sm text-slate-800">
                  Start Your Assessment
               </button>
               <button className="w-full sm:w-auto bg-white/80 backdrop-blur-md border border-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-white transition shadow-sm text-slate-800">
                  Explore Documentation
               </button>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-8 max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-500">
         <div className="font-bold text-slate-800 text-lg">CareerOS</div>
         <div className="flex space-x-6 font-medium">
            <a href="#" className="hover:text-slate-800 transition">Features</a>
            <a href="#" className="hover:text-slate-800 transition">How it Works</a>
            <a href="#" className="hover:text-slate-800 transition">Status</a>
         </div>
      </footer>
    </div>
  );
}