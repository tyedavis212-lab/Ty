import React from 'react';
import { Icon } from './Icons';

type CardVariant = 'panel' | 'section';

const CARD_CLASSES: Record<CardVariant, string> = {
  panel: 'border rounded-xl p-5 bg-white shadow-sm',
  section: 'bg-white rounded-xl p-6 shadow-md border border-slate-200',
};

interface CardProps {
  variant?: CardVariant;
  as?: 'div' | 'section';
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ variant = 'panel', as: Tag = 'div', className = '', children }) => (
  <Tag className={`${CARD_CLASSES[variant]}${className ? ` ${className}` : ''}`}>{children}</Tag>
);

export const CardTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-bold text-lg text-slate-800">{children}</h3>
);

export const CardDescription: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-sm text-slate-600 mt-1 mb-3">{children}</p>
);

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger';

const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: 'px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors flex items-center justify-center',
  secondary: 'px-4 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-sm font-medium transition-colors',
  success: 'px-5 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors',
  danger: 'px-4 py-2 rounded-lg border border-rose-300 text-rose-600 bg-rose-50 hover:bg-rose-100 text-sm font-medium transition-colors',
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'secondary', className = '', ...props }) => (
  <button {...props} className={`${BUTTON_CLASSES[variant]}${className ? ` ${className}` : ''}`} />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => (
  <textarea
    {...props}
    className={`w-full p-3 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition${
      className ? ` ${className}` : ''
    }`}
  />
);

interface StatProps {
  icon: 'xp' | 'streak';
  iconClassName: string;
  label: string;
  value: React.ReactNode;
}

export const Stat: React.FC<StatProps> = ({ icon, iconClassName, label, value }) => (
  <div className="flex items-center gap-2">
    <Icon name={icon} className={`w-6 h-6 ${iconClassName}`} />
    <div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="font-bold text-slate-800">{value}</div>
    </div>
  </div>
);

export const Spinner: React.FC = () => (
  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
);
