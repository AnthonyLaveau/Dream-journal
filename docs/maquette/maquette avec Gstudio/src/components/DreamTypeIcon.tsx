import { DreamType } from '../types/dream';

interface DreamTypeIconProps {
  type: DreamType;
  className?: string;
}

export function DreamTypeIcon({ type, className = 'w-4 h-4' }: DreamTypeIconProps) {
  switch (type) {
    case 'Lucide':
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3.5 16S8 8.5 16 8.5 28.5 16 28.5 16 24 23.5 16 23.5 3.5 16 3.5 16Z" />
          <path
            d="M16 11.8l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1 1.1-2.9Z"
            className="fill-current"
          />
        </svg>
      );
    case 'Récurrent':
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M24 11.5A9.5 9.5 0 0 0 7.5 10" />
          <path d="M21 11.5h3.5V8" />
          <path d="M8 20.5A9.5 9.5 0 0 0 24.5 22" />
          <path d="M11 20.5H7.5V24" />
          <circle cx="16" cy="16" r="2.2" className="fill-current" />
        </svg>
      );
    case 'Cauchemar':
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 20.5H8a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 18.2 10a4.5 4.5 0 0 1 6.3 4.1 3.5 3.5 0 0 1-1 6.4H21" />
          <path
            d="M16.5 14.5L13 20.5h4l-2 6 4.5-6.5h-4l1-5.5Z"
            className="fill-current"
          />
        </svg>
      );
    case 'Ordinaire':
    default:
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19.5 6.5a8.5 8.5 0 1 0 6 14.5 7 7 0 0 1-6-14.5Z" />
          <path d="M9 24.5h12.5a3.5 3.5 0 0 0 .5-6.96A4.5 4.5 0 0 0 13.5 16a3.8 3.8 0 0 0-4.5 3.7A2.6 2.6 0 0 0 9 24.5Z" />
        </svg>
      );
  }
}

export function getDreamTypeBadgeClass(type: DreamType): string {
  switch (type) {
    case 'Lucide':
      return 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container';
    case 'Récurrent':
      return 'bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container';
    case 'Cauchemar':
      return 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container';
    case 'Ordinaire':
    default:
      return 'bg-light-surface-variant text-light-primary dark:bg-dark-surface-variant dark:text-dark-primary';
  }
}
