import React from 'react';
import { Github, Linkedin, Mail, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-dark-900 py-12 relative z-10 overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-cyber-400/50 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <p className="text-gray-400 font-space tracking-wide text-sm">
            SYS.OP <span className="text-cyber-400">VAISHNAVI SONAWANE</span> &copy; {new Date().getFullYear()}
          </p>
          <p className="text-gray-600 text-xs mt-1 font-inter">Engineered with React & Tailwind</p>
        </div>
        
        <div className="flex space-x-8">
          <a href="https://github.com/VaishnaviSonawane2005" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-all group flex items-center gap-1">
            <Github size={20} /> <ArrowUpRight size={12} className="opacity-0 -translate-y-1 -translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" />
          </a>
          <a href="https://www.linkedin.com/in/vaishnavisonawane2005" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[#0077b5] transition-all group flex items-center gap-1">
            <Linkedin size={20} /> <ArrowUpRight size={12} className="opacity-0 -translate-y-1 -translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" />
          </a>
          <a href="mailto:vaishnavisonawane1118@gmail.com" className="text-gray-500 hover:text-cyber-400 transition-all group flex items-center gap-1">
            <Mail size={20} /> <ArrowUpRight size={12} className="opacity-0 -translate-y-1 -translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
