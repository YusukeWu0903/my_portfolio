import type { ReactNode } from 'react';

type Props = {
  href: '/' | '/?venue=borrowed-dawn' | '/explore/park' | '/explore' | '/classic';
  className?: string;
  children: ReactNode;
};

// A layout switch starts a fresh map. A cached client transition can replay
// the initial #casino fragment even after the visitor closed the hall.
export default function LayoutLink({ href, className, children }: Props) {
  return <a href={href} className={className}>{children}</a>;
}
