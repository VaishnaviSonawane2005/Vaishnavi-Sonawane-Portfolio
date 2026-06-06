import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Network, Database } from 'lucide-react';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { defaultAbout } from '../../data/defaultContent';

const About = () => {
  const [about, setAbout] = React.useState(defaultAbout);

  React.useEffect(() => {
    const fetchAbout = async () => {
      try {
        const snapshot = await getDoc(doc(db, "about", "main"));
        if (snapshot.exists()) {
          setAbout({ ...defaultAbout, ...snapshot.data() });
        } else {
          setAbout(defaultAbout);
        }
      } catch (error) {
        setAbout(defaultAbout);
      }
    };
    fetchAbout();
  }, []);

  const iconMap = {
    shield: <ShieldCheck className="text-cyber-400 mb-2 group-hover:scale-110 transition-transform" />,
    network: <Network className="text-violet-400 mb-2 group-hover:scale-110 transition-transform" />,
    database: <Database className="text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
  };

  return (
    <section id="about" className="py-12 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex flex-col md:flex-row gap-8 sm:gap-12 items-center"
        >
          {/* Left Side: Profile Intro */}
          <div className="w-full md:w-1/2 space-y-4 sm:space-y-6">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-space font-bold">
              {about.heading || 'System'} <span className="text-cyber-400">{about.highlight || 'Architecture'}</span>
            </h2>
            <div className="w-12 h-1 bg-gradient-to-r from-cyber-400 to-violet-500 rounded-full"></div>
            
            <p className="text-gray-400 leading-relaxed font-light text-sm sm:text-base md:text-lg">
              {about.paragraphOne}
            </p>
            <p className="text-gray-400 leading-relaxed font-light text-sm sm:text-base md:text-lg">
              {about.paragraphTwo}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-6">
              {(about.highlights || []).map((item, index) => (
                <div key={`${item.label}-${index}`} className="glass-panel p-3 sm:p-4 rounded-xl flex flex-col items-center justify-center text-center group">
                  {iconMap[item.icon] || <ShieldCheck className="text-cyber-400 mb-2 group-hover:scale-110 transition-transform" />}
                  <span className="text-sm font-space text-gray-300">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Education Terminal */}
          <div className="w-full md:w-1/2 mt-4 sm:mt-0">
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
              {/* Terminal Header */}
              <div className="bg-dark-800/80 px-3 sm:px-4 py-2 sm:py-3 flex gap-2 border-b border-white/5 items-center">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/80"></div>
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-green-500/80"></div>
                <span className="ml-2 sm:ml-4 font-space text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest">education.log</span>
              </div>
              
              {/* Terminal Body */}
              <div className="p-4 sm:p-6 font-space text-xs sm:text-sm space-y-4 sm:space-y-6">
                
                <div>
                  <div className="flex justify-between items-start mb-1 text-cyber-400">
                    <span className="font-semibold">B.Tech in Information Technology</span>
                    <span>9.31 CGPA</span>
                  </div>
                  <p className="text-gray-400 mb-1">Honors in Cybersecurity</p>
                  <p className="text-gray-500 text-xs flex items-center gap-2">
                    <span className="text-violet-400">&gt;</span> Sanjivani College of Engineering [2023-Present]
                  </p>
                </div>

                <div className="w-full h-[1px] bg-white/5"></div>

                <div>
                  <div className="flex justify-between items-start mb-1 text-white">
                    <span className="font-semibold">HSC (Science)</span>
                    <span className="text-cyber-400">85%</span>
                  </div>
                  <p className="text-gray-500 text-xs flex items-center gap-2 mt-1">
                    <span className="text-violet-400">&gt;</span> Preetisudhaji Junior College [2022-2023]
                  </p>
                </div>

                <div className="w-full h-[1px] bg-white/5"></div>

                <div>
                  <div className="flex justify-between items-start mb-1 text-white">
                    <span className="font-semibold">SSC</span>
                    <span className="text-cyber-400">97%</span>
                  </div>
                  <p className="text-gray-500 text-xs flex items-center gap-2 mt-1">
                    <span className="text-violet-400">&gt;</span> Sadhvi Preetisudhaji School [2020-2021]
                  </p>
                </div>

                <div className="mt-4 flex gap-2 items-center text-cyber-400 animate-pulse">
                  <span>_</span>
                </div>
              </div>
            </div>
          </div>

        </motion.div>
      </div>
    </section>
  );
};

export default About;
