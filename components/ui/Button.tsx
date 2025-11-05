
import React, { ReactNode } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
}

const Button: React.FC<ButtonProps> = ({ children, icon: Icon, variant = 'primary', ...props }) => {
  const baseClasses = 'px-5 py-2.5 rounded-lg font-semibold flex items-center justify-center transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantClasses = {
    primary: 'bg-[var(--primary-color)] hover:bg-[var(--primary-color-hover)] text-white focus:ring-[var(--primary-color)]',
    secondary: 'bg-[var(--secondary-color)] hover:bg-[var(--secondary-color-hover)] text-white focus:ring-[var(--secondary-color)]',
    danger: 'bg-[var(--danger-color)] hover:bg-[var(--danger-color-hover)] text-white focus:ring-[var(--danger-color)]',
    outline: 'bg-transparent border border-[var(--primary-color)] text-[var(--primary-color)] hover:bg-[var(--primary-color)] hover:text-white focus:ring-[var(--primary-color)]',
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]}`} {...props}>
      {Icon && <Icon className="me-2 w-5 h-5" />}
      {children}
    </button>
  );
};

export default Button;
