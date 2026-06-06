import React from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink } from 'lucide-react';
import { db } from '../../firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';

const Certificates = () => {
  const [certificates, setCertificates] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "certificates"), orderBy("order", "asc")));
        setCertificates(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        setCertificates([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  return (
    <section id="certificates" className="py-12 sm:py-24 relative z-10 bg-dark-900/40 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 sm:mb-16 flex flex-col items-start"
        >
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-space font-bold mb-3 sm:mb-4">
            Verified <span className="text-cyber-400">Certificates</span>
          </h2>
          <div className="w-12 h-1 bg-gradient-to-r from-cyber-400 to-violet-500 rounded-full"></div>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 w-full glass-panel rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <>
            {certificates.length === 0 ? (
              <p className="text-gray-400">No certificates uploaded yet.</p>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
                {certificates.map((cert, idx) => (
                  <motion.div
                    key={cert.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="group relative h-full"
                  >
                    <div className="absolute -inset-[1px] bg-gradient-to-r from-cyber-400 to-violet-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
                    
                    <div className="relative h-full bg-dark-900 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                      <div className="h-40 sm:h-48 w-full bg-dark-800 border-b border-white/10 overflow-hidden">
                        {cert.imageUrl ? (
                          <img src={cert.imageUrl} alt={cert.title} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-gray-500">
                            <Award size={32} />
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-6 flex flex-col flex-grow">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-base sm:text-lg font-space font-bold text-white group-hover:text-cyber-400 transition-colors">{cert.title}</h3>
                          {cert.imageUrl && (
                            <a href={cert.imageUrl} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-cyber-400">
                              <ExternalLink size={16} />
                            </a>
                          )}
                        </div>
                        <p className="text-gray-400 text-xs sm:text-sm">{cert.issuer}</p>
                        <p className="text-gray-500 text-[10px] sm:text-xs mt-2">{cert.date}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Certificates;
