import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "relative overflow-hidden px-8 py-3 rounded-full font-space font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group";
  
  const variants = {
    primary: "bg-white text-dark-900 hover:bg-cyber-400 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(0,240,255,0.4)]",
    outline: "border border-white/20 text-white hover:border-cyber-400 hover:text-cyber-400 bg-white/5 backdrop-blur-sm",
    ghost: "text-gray-400 hover:text-white hover:bg-white/5",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {variant === 'primary' && (
        <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-cyber-400 to-violet-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-0"></div>
      )}
    </button>
  );
};

export default Button;
