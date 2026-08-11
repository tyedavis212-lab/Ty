
import React from 'react';

// A simple map of icon names to SVG paths
const ICONS: { [key: string]: React.ReactElement<{ className?: string }> } = {
  xp: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15.8 5.8-3.4 3.4-3.4-3.4" />
      <path d="m19 12-7 7-7-7" />
      <path d="m12.4 12.4-3.4 3.4-3.4-3.4" />
    </svg>
  ),
  streak: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 22c-2.4 0-4-2-4-4v-7.2c0-.5.2-.9.6-1.1l5.4-3.1c.3-.2.7-.2 1 0l5.4 3.1c.4.2.6.6.6 1.1V18c0 2-1.6 4-4 4Z" />
      <path d="M10 14a2 2 0 1 0 4 0" />
      <path d="M12 6V5" />
      <path d="M12 4h.01" />
    </svg>
  ),
  back: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  ),
  check: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  x: (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  lock: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  )
};

interface IconProps {
  name: keyof typeof ICONS;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, className }) => {
  const Svg = ICONS[name];
  if (!Svg) return null;
  return React.cloneElement(Svg, { className });
};
