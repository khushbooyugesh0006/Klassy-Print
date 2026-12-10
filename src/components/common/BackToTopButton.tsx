import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      id="back-to-top-btn"
      aria-label="Back to top"
      className="fixed bottom-20 sm:bottom-8 left-4 sm:left-6 z-30 p-2.5 sm:p-3 bg-white hover:bg-slate-900 text-slate-700 hover:text-white rounded-full shadow-lg border border-slate-200 transition-all duration-300 hover:-translate-y-1"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};
