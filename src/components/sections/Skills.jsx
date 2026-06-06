import React from 'react';
import { motion } from 'framer-motion';
import { Code, Database, Cloud, ShieldCheck } from 'lucide-react';
import { db } from '../../firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { defaultSkills } from '../../data/defaultContent';

const IconMap = {
  code: <Code className="text-cyber-400" size={24} />,
  database: <Database className="text-violet-400" size={24} />,
  cloud: <Cloud className="text-cyber-400" size={24} />,
  security: <ShieldCheck className="text-violet-400" size={24} />,
};

const Skills = () => {
  const [categories, setCategories] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchSkills = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "skills"), orderBy("order", "asc")));
        if (snapshot.empty) setCategories(defaultSkills);
        else setCategories(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      } catch (error) {
        setCategories(defaultSkills);
      } finally { setLoading(false); }
    };
    fetchSkills();
  }, []);

  return (
    <section id="skills" className="py-12 sm:py-24 relative z-10 bg-dark-800/20 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 sm:mb-16 flex flex-col items-center text-center"
        >
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-space font-bold mb-3 sm:mb-4">
            Technical <span className="text-cyber-400">Capabilities</span>
          </h2>
          <div className="w-12 h-1 bg-gradient-to-r from-cyber-400 to-violet-500 rounded-full"></div>
        </motion.div>

        {loading ? (
          <div className="text-center text-gray-400 font-space animate-pulse">Loading modules...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group relative"
              >
                {/* Glowing Background Effect */}
                <div className="absolute -inset-[1px] bg-gradient-to-b from-white/10 to-transparent rounded-2xl opacity-100 transition-all duration-500 group-hover:from-cyber-400 group-hover:to-violet-500 group-hover:blur-sm group-hover:opacity-50"></div>
                
                <div className="relative h-full bg-dark-900 rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-dark-800 border border-white/10 flex items-center justify-center group-hover:border-cyber-400/50 transition-colors shadow-inner">
                      {React.cloneElement(IconMap[category.iconString] || <Code className="text-gray-400" />, { size: 20 })}
                    </div>
                    <h3 className="text-lg sm:text-xl font-space font-bold text-white group-hover:text-cyber-400 transition-colors">{category.title}</h3>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {(category.skills || []).map((skill, sIdx) => (
                      <span 
                        key={sIdx} 
                        className="font-inter text-xs sm:text-sm text-gray-400 bg-white/5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md border border-transparent group-hover:border-white/5 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Skills;
