import type { MouseEvent, ReactNode } from 'react';

export interface AppLinkProps {
  readonly to: string;
  readonly onNavigate: (to: string) => void;
  readonly className?: string;
  readonly ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | true;
  readonly children: ReactNode;
}

export function AppLink({
  to,
  onNavigate,
  className,
  ariaCurrent,
  children,
}: AppLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(to);
  };

  return (
    <a
      href={to}
      onClick={handleClick}
      aria-current={ariaCurrent}
      className={className}
    >
      {children}
    </a>
  );
}
