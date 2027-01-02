import { cn } from '@/lib/utils';

export const rowClass = (active: boolean) =>
  cn('flex min-h-11 w-full items-center gap-3 border-b px-3 py-2.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', active && 'bg-accent font-medium');
