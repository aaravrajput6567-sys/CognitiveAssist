/**
 * Accessible Button Component — CognitiveAssist Warm Retro-Flat Style
 */

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'subtle';
  size?: 'normal' | 'large';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'normal',
  icon,
  className = '',
  disabled = false,
  ...props
}) => {
  const sizeClass = size === 'large' ? 'ca-btn-lg' : '';

  return (
    <button
      className={`ca-btn ca-btn-${variant} ${sizeClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0 inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
