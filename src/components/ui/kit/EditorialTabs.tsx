import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../../lib/cn';

const EditorialTabs = TabsPrimitive.Root;

const EditorialTabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#F4F4F5] p-1 no-scrollbar',
      className
    )}
    {...props}
  />
));
EditorialTabsList.displayName = TabsPrimitive.List.displayName;

const EditorialTabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium text-[#52525B] transition-all outline-none active:scale-95',
      'hover:text-[#111111] focus-visible:ring-1 focus-visible:ring-[#111111]',
      'data-[state=active]:bg-[#111111] data-[state=active]:font-semibold data-[state=active]:text-white data-[state=active]:shadow-xs sm:text-[13px]',
      className
    )}
    {...props}
  />
));
EditorialTabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const EditorialTabsContent = TabsPrimitive.Content;

export { EditorialTabs, EditorialTabsList, EditorialTabsTrigger, EditorialTabsContent };
