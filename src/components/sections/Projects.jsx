import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github, FolderGit2 } from 'lucide-react';
import { db } from '../../firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { defaultProjects } from '../../data/defaultContent';

const Projects = () => {
  const [projects, setProjects] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchProjects = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "projects"), orderBy("order", "asc")));
        if (snapshot.empty) setProjects(defaultProjects);
        else setProjects(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      } catch (error) {
        setProjects(defaultProjects);
      } finally { setLoading(false); }
    };
    fetchProjects();
  }, []);

  return (
    <section id="projects" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 flex flex-col items-start"
        >
          <h2 className="text-4xl md:text-5xl font-space font-bold mb-4">
            Deployment <span className="text-cyber-400">Logs</span>
          </h2>
          <div className="w-12 h-1 bg-gradient-to-r from-cyber-400 to-violet-500 rounded-full"></div>
        </motion.div>

        {loading ? (
          <div className="flex gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-64 w-full glass-panel rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group relative h-full"
              >
                {/* Glowing Background Effect */}
                <div className="absolute -inset-[1px] bg-gradient-to-r from-cyber-400 to-violet-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
                
                <div className="relative h-full bg-dark-900 border border-white/10 rounded-2xl p-8 flex flex-col">
                  {/* Top Bar */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-cyber-400">
                      <FolderGit2 size={20} />
                    </div>
                    <div className="flex gap-3">
                      {project.githubLink && (
                        <a href={project.githubLink} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white transition-colors">
                          <Github size={20} />
                        </a>
                      )}
                      {project.liveLink && (
                        <a href={project.liveLink} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-cyber-400 transition-colors">
                          <ExternalLink size={20} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl font-space font-bold text-white mb-2 group-hover:text-cyber-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-violet-400 font-space text-sm tracking-wide uppercase mb-4">
                    {project.subtitle}
                  </p>
                  
                  <p className="text-gray-400 leading-relaxed font-light mb-8 flex-grow">
                    {project.description}
                  </p>
                  
                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {(project.tech || []).map((t, i) => (
                      <span key={i} className="text-xs font-space bg-white/5 text-gray-300 px-3 py-1.5 rounded-full border border-white/5">
                        {t}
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

export default Projects;
