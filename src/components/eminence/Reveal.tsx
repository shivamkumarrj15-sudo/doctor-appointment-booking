import { useEffect, useRef, useState } from 'react';
import type { FC, ReactNode } from 'react';

type RevealAnimation = 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in';

interface RevealProps {
  children: ReactNode;
  animation?: RevealAnimation;
  delayMs?: number;
  className?: string;
}

/**
 * Scroll-reveal wrapper powered by IntersectionObserver.
 * Animates elements smoothly into view as the visitor scrolls down the page.
 */
export const Reveal: FC<RevealProps> = ({
  children,
  animation = 'fade-up',
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const getInitialTransform = () => {
    switch (animation) {
      case 'fade-left':
        return 'opacity-0 -translate-x-8';
      case 'fade-right':
        return 'opacity-0 translate-x-8';
      case 'zoom-in':
        return 'opacity-0 scale-95';
      default:
        return 'opacity-0 translate-y-8';
    }
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        isVisible ? 'opacity-100 translate-y-0 translate-x-0 scale-100' : getInitialTransform()
      } ${className}`}
    >
      {children}
    </div>
  );
};
