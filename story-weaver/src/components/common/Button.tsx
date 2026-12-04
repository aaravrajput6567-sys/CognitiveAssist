import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'normal' | 'large';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'normal',
  icon,
  children,
  className = '',
  ...rest
}) => {
  const variantClass =
    variant === 'secondary'
      ? 'sw-btn-secondary'
      : variant === 'outline'
      ? 'sw-btn-outline'
      : 'sw-btn-primary';
  const sizeClass = size === 'large' ? 'sw-btn-lg' : '';

  return (
    <button
      className={`sw-btn ${variantClass} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {icon && <span aria-hidden="true" style={{ display: 'inline-flex' }}>{icon}</span>}
      {children}
    </button>
  );
};
