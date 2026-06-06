import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, TerminalSquare } from 'lucide-react';
import Button from '../Button';
import { db } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "messages"), {
        ...formData,
        createdAt: new Date()
      });
      toast.success("Message transmitted successfully.");
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      toast.error("Transmission failed. Please ensure database connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-12 sm:py-24 relative z-10 border-t border-white/5 bg-gradient-to-b from-dark-900 to-dark-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 sm:mb-12"
        >
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 text-cyber-400">
            <TerminalSquare size={24} className="sm:w-8 sm:h-8" />
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-space font-bold mb-3 sm:mb-4">
            Open <span className="text-cyber-400">Connection</span>
          </h2>
          <p className="text-gray-400 font-light text-lg max-w-xl mx-auto">
            Currently seeking new challenges. Whether it's a security audit, a full-stack project, or just a ping to say hi—my inbox is open.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-12 rounded-3xl text-left max-w-2xl mx-auto border-t border-white/10 relative overflow-hidden">
            {/* Form Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-cyber-400 to-transparent"></div>
            
            <div className="space-y-4 sm:space-y-6">
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label htmlFor="name" className="block text-[10px] sm:text-xs font-space font-semibold text-gray-500 uppercase tracking-widest mb-2">Identifier</label>
                  <input 
                    type="text" 
                    id="name" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base text-white focus:outline-none focus:border-cyber-400 transition-colors font-space"
                    placeholder="Vaishnavi S."
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-[10px] sm:text-xs font-space font-semibold text-gray-500 uppercase tracking-widest mb-2">Return Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base text-white focus:outline-none focus:border-cyber-400 transition-colors font-space"
                    placeholder="vds@gmail.com"
                  />
                </div>
              </div>
              <div>
                  <label htmlFor="message" className="block text-[10px] sm:text-xs font-space font-semibold text-gray-500 uppercase tracking-widest mb-2">Message</label>
                <textarea 
                  id="message" 
                  required
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full bg-dark-900 border border-white/10 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base text-white focus:outline-none focus:border-cyber-400 transition-colors font-space resize-none"
                  placeholder="Enter your message here..."
                ></textarea>
              </div>
              <div className="pt-2">
                <Button type="submit" className="w-full text-sm sm:text-base py-3 sm:py-3" disabled={isSubmitting}>
                  {isSubmitting ? 'Transmitting...' : 'Execute Transmission'} <ArrowRight size={18} className="sm:w-5 sm:h-5" />
                </Button>
              </div>
            </div>
          </form>

          <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 text-xs sm:text-sm font-space">
            <a href="mailto:vaishnavisonawane1118@gmail.com" className="text-gray-400 hover:text-cyber-400 flex items-center gap-2 transition-colors">
              <Mail size={16} /> vaishnavisonawane1118@gmail.com
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
