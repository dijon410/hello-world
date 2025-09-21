import { cn } from '@/lib/utils';

export const Logo = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('text-primary', className)}
    {...props}
  >
    {/* Book */}
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    
    {/* Train coming out of book */}
    {/* Smokestack */}
    <path d="M14.5 10V8h2v2" />
    {/* Smoke */}
    <path d="M15.5 8c.33-1.5 1.5-2.5 3-2.5" />
    
    {/* Train Body */}
    <path d="M9 17h10v-3.5a1.5 1.5 0 0 0-1.5-1.5h-7A1.5 1.5 0 0 0 9 13.5V17z" />
    {/* Cab */}
    <path d="M9 13.5v-3h4v3" />
    {/* Front/Cowcatcher */}
    <path d="M19 17l2-3h-2" />
    
    {/* Wheels */}
    <circle cx="11" cy="17" r="1" />
    <circle cx="16" cy="17" r="1" />
  </svg>
);
