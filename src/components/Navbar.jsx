import React, { useState, useEffect } from 'react';
import { Menu, X, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setIsOpen(false);
    if (!isHome) return;
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: 'About', id: 'about' },
    { name: 'Skills', id: 'skills' },
    { name: 'Experience', id: 'experience' },
    { name: 'Projects', id: 'projects' },
    { name: 'Certificates', id: 'certificates' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-dark-900/80 backdrop-blur-xl border-b border-white/5 py-3 sm:py-4' : 'bg-transparent py-4 sm:py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-space font-bold tracking-tighter flex items-center gap-2 group">
            <div className="w-8 h-8 bg-white text-dark-900 flex items-center justify-center rounded-lg group-hover:bg-cyber-400 transition-colors">V</div>
            <span className="text-white group-hover:text-cyber-400 transition-colors">S.</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-10">
            {isHome ? (
              navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.id)}
                  className="text-gray-400 hover:text-white transition-colors text-sm font-space uppercase tracking-widest relative group"
                >
                  {link.name}
                  <span className="absolute -bottom-2 left-0 w-0 h-[2px] bg-cyber-400 transition-all duration-300 group-hover:w-full"></span>
                </button>
              ))
            ) : (
              <Link to="/" className="text-gray-400 hover:text-white transition-colors text-sm font-space uppercase tracking-widest">
                Return Home
              </Link>
            )}
            <Link to="/admin" className="text-gray-600 hover:text-cyber-400 transition-colors p-2 rounded-full hover:bg-white/5">
              <Shield size={16} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400 hover:text-white">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-dark-900/95 backdrop-blur-xl border-b border-white/10 flex flex-col items-center py-8 space-y-6">
          {isHome ? (
            navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.id)}
                className="text-gray-300 hover:text-cyber-400 text-lg font-space uppercase tracking-widest"
              >
                {link.name}
              </button>
            ))
          ) : (
            <Link to="/" onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-cyber-400 text-lg font-space uppercase tracking-widest">
              Return Home
            </Link>
          )}
          <Link to="/admin" onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-cyber-400 mt-4 flex items-center gap-2 font-space">
            <Shield size={18} /> Admin
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
