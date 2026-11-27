import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../lib/cn';

const EditorialAccordion = AccordionPrimitive.Root;

const EditorialAccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn('border-b border-[#111111]/12', className)}
    {...props}
  />
));
EditorialAccordionItem.displayName = 'EditorialAccordionItem';

const EditorialAccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        'flex flex-1 items-center justify-between py-4 text-left text-xs font-semibold transition-colors hover:text-[#9E1B24] [&[data-state=open]>svg]:rotate-180',
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown
        size={15}
        strokeWidth={1.5}
        className="shrink-0 text-[#6B6B6A] transition-transform duration-200"
      />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
EditorialAccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const EditorialAccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-xs data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}
  >
    <div className={cn('pb-5 pt-1', className)}>{children}</div>
  </AccordionPrimitive.Content>
));
EditorialAccordionContent.displayName = AccordionPrimitive.Content.displayName;

export {
  EditorialAccordion,
  EditorialAccordionItem,
  EditorialAccordionTrigger,
  EditorialAccordionContent,
};
