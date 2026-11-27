import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '../../../lib/cn';

const EditorialSwitch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-[#111111]/20 bg-[#F5F5F4] p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B24] data-[state=checked]:border-[#9E1B24] data-[state=checked]:bg-[#9E1B24]',
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb className="pointer-events-none block h-3.5 w-3.5 rounded-full bg-[#FFFFFF] shadow-xs transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0" />
  </SwitchPrimitive.Root>
));
EditorialSwitch.displayName = SwitchPrimitive.Root.displayName;

export { EditorialSwitch };
