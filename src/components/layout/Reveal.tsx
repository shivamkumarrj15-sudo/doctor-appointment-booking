import { useEffect, useRef, useState } from 'react';
import type { FC, ReactNode } from 'react';

type RevealAnimation = 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in';

interface RevealProps {
  children: ReactNode;
  animation?: RevealAnimation;
  delayMs?: number;
  className?: string;
}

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
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.06,
        rootMargin: '40px 0px 40px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    animation === 'fade-left'
      ? 'opacity-0 -translate-x-5'
      : animation === 'fade-right'
      ? 'opacity-0 translate-x-5'
      : animation === 'zoom-in'
      ? 'opacity-0 scale-[0.97]'
      : 'opacity-0 translate-y-5';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
      className={`transition-all duration-600 ease-out ${
        isVisible ? 'opacity-100 translate-y-0 translate-x-0 scale-100' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
};
