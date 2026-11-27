import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../../lib/cn';

const EditorialSheet = DialogPrimitive.Root;
const EditorialSheetTrigger = DialogPrimitive.Trigger;
const EditorialSheetClose = DialogPrimitive.Close;

const EditorialSheetContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title?: string }
>(({ className, title, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-[90] bg-[#111111]/45 backdrop-blur-[2px] transition-opacity" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed inset-y-0 right-0 z-[95] flex w-full max-w-sm flex-col rounded-l-3xl border-l border-[#111111]/12 bg-[#FFFFFF] p-6 text-[#111111] shadow-2xl focus:outline-none',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between border-b border-[#111111]/12 pb-4">
        <DialogPrimitive.Title className="font-display text-base font-bold uppercase tracking-[0.06em]">
          {title ?? 'Bộ lọc'}
        </DialogPrimitive.Title>
        <DialogPrimitive.Close
          aria-label="Đóng bảng lọc"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B6B6A] transition-colors hover:bg-[#F5F5F4] hover:text-[#111111]"
        >
          <X size={17} strokeWidth={1.5} />
        </DialogPrimitive.Close>
      </div>
      <div className="mt-5 flex-1 overflow-y-auto">{children}</div>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
EditorialSheetContent.displayName = DialogPrimitive.Content.displayName;

export { EditorialSheet, EditorialSheetTrigger, EditorialSheetClose, EditorialSheetContent };
