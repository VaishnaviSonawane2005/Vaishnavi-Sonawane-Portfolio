import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Terminal } from 'lucide-react';
import Button from '../Button';

const Hero = () => {
  return (
    <section id="hero" className="min-h-screen flex items-center justify-center pt-16 sm:pt-20 relative z-10 px-4 sm:px-6 overflow-hidden">
      {/* Abstract Cyber Elements */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyber-500/10 rounded-full blur-[100px] animate-pulse-glow"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-5xl mx-auto w-full grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
        
        {/* Text Content */}
        <div className="text-left relative z-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="flex items-center gap-2 mb-3 sm:mb-6">
              <Terminal size={14} className="text-cyber-400 sm:w-4 sm:h-4" />
              <span className="text-cyber-400 font-space tracking-[0.2em] uppercase text-[9px] sm:text-xs font-semibold">
                System Initialized
              </span>
            </div>
            
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-space font-bold mb-3 sm:mb-6 leading-[1.1] tracking-tight">
              Engineering <br/>
              <span className="text-white">Secure</span> <span className="text-gradient font-light italic">Futures.</span>
            </h1>
          </motion.div>

          <motion.p 
            className="text-base sm:text-lg md:text-xl text-gray-400 mb-8 sm:mb-10 max-w-lg font-light leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            I'm <span className="text-white font-medium">Vaishnavi Sonawane</span>. A Cybersecurity Engineer & Full-Stack Developer crafting resilient, high-performance architectures.
          </motion.p>

          <motion.div 
            className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3 sm:gap-4 w-full sm:w-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            <Button onClick={() => document.getElementById('projects').scrollIntoView({ behavior: 'smooth' })}>
              Deploy Projects <ArrowRight size={18} />
            </Button>
            <Button variant="outline" onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}>
              Initialize Contact
            </Button>
          </motion.div>
        </div>

        {/* Visual Element */}
        <motion.div 
          className="hidden lg:block relative h-full min-h-[500px]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <div className="absolute inset-0 flex items-center justify-center animate-float">
            <div className="relative w-72 h-72">
              {/* Outer Ring */}
              <div className="absolute inset-0 border border-white/10 rounded-full animate-[spin_10s_linear_infinite]"></div>
              {/* Inner Ring */}
              <div className="absolute inset-4 border border-cyber-400/30 rounded-full animate-[spin_15s_linear_infinite_reverse] border-dashed"></div>
              {/* Core */}
              <div className="absolute inset-20 bg-gradient-to-tr from-cyber-500/20 to-violet-500/20 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center shadow-[0_0_50px_rgba(0,240,255,0.2)]">
                <span className="font-space font-bold text-4xl text-white">VS</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
