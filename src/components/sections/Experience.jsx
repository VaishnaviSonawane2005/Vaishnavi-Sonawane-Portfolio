import React from 'react';
import { motion } from 'framer-motion';
import { db } from '../../firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { defaultInternships, defaultTrainings } from '../../data/defaultContent';

const Experience = () => {
  const [internships, setInternships] = React.useState([]);
  const [trainings, setTrainings] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchExperience = async () => {
      try {
        const [internshipSnapshot, trainingSnapshot] = await Promise.all([
          getDocs(query(collection(db, "internships"), orderBy("order", "asc"))),
          getDocs(query(collection(db, "trainings"), orderBy("order", "asc")))
        ]);

        setInternships(
          internshipSnapshot.empty
            ? defaultInternships
            : internshipSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))
        );
        setTrainings(
          trainingSnapshot.empty
            ? defaultTrainings
            : trainingSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))
        );
      } catch (error) {
        setInternships(defaultInternships);
        setTrainings(defaultTrainings);
      } finally {
        setLoading(false);
      }
    };
    fetchExperience();
  }, []);

  const experiences = [...internships.map(item => ({ ...item, category: 'Internship' })), ...trainings.map(item => ({ ...item, category: 'Training' }))]
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section id="experience" className="py-12 sm:py-24 relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 sm:mb-16 flex flex-col items-center text-center"
        >
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-space font-bold mb-3 sm:mb-4">
            Operational <span className="text-violet-400">History</span>
          </h2>
          <div className="w-12 h-1 bg-gradient-to-r from-violet-400 to-cyber-400 rounded-full"></div>
        </motion.div>

        {loading ? (
          <div className="text-center text-gray-400 font-space animate-pulse">Loading timeline...</div>
        ) : (
          <div className="relative">
            {/* Vertical Glowing Line */}
            <div className="absolute left-0 md:left-1/2 transform md:-translate-x-1/2 top-0 bottom-0 w-[1px] bg-white/10">
              <motion.div 
                className="absolute top-0 w-full bg-gradient-to-b from-cyber-400 via-violet-400 to-transparent"
                initial={{ height: "0%" }}
                whileInView={{ height: "100%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: "circOut" }}
              ></motion.div>
            </div>

            <div className="space-y-12">
              {experiences.map((exp, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <motion.div
                    key={exp.id || `${exp.title}-${idx}`}
                    initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className={`relative flex flex-col md:flex-row items-center ${isEven ? 'md:flex-row-reverse' : ''}`}
                  >
                    {/* Timeline Dot */}
                    <div className="absolute left-[-5px] md:left-1/2 transform md:-translate-x-1/2 w-3 h-3 bg-dark-900 border-2 border-cyber-400 rounded-full z-10 glow-cyber"></div>

                    {/* Spacer for alternating layout */}
                    <div className="hidden md:block md:w-1/2"></div>

                    {/* Content Card */}
                    <div className={`w-full md:w-1/2 pl-6 sm:pl-8 md:pl-0 ${isEven ? 'md:pr-12 text-left md:text-right' : 'md:pl-12 text-left'}`}>
                      <div className="glass-panel p-4 sm:p-6 md:p-8 rounded-2xl group hover:border-violet-400/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-cyber-400 font-space text-[10px] sm:text-sm font-semibold tracking-widest uppercase">{exp.date}</p>
                          {exp.category && <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest">{exp.category}</span>}
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 group-hover:text-violet-400 transition-colors">{exp.title}</h3>
                        <p className="text-gray-400 font-space text-xs sm:text-sm mb-3 sm:mb-4">{exp.organization || exp.company}</p>
                        
                        <ul className={`list-none space-y-2 sm:space-y-3 mt-3 sm:mt-4 text-gray-400 font-light text-xs sm:text-sm ${isEven ? 'md:mr-0' : ''}`}>
                          {(exp.points || []).map((point, pIdx) => (
                            <li key={pIdx} className="leading-relaxed">{point}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Experience;
