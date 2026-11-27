import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';

interface WishlistHeartButtonProps {
  itemId: string;
  itemName?: string;
  preferredSize?: string;
  originRef?: React.RefObject<HTMLElement | null>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WishlistHeartButton({
  itemId,
  itemName,
  preferredSize,
  originRef,
  size = 'md',
  className = '',
}: WishlistHeartButtonProps) {
  const { isWished, toggleWishlist } = useWishlist();
  const { t } = useLanguage();
  const wished = isWished(itemId);

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
      ? 'h-11 w-11'
      : 'h-9 w-9';

  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 15;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(itemId, originRef?.current ?? e.currentTarget, preferredSize);
      }}
      aria-pressed={wished}
      aria-label={
        wished
          ? t(`Bỏ lưu ${itemName ?? 'sản phẩm'}`, `Remove ${itemName ?? 'item'} from wishlist`)
          : t(`Lưu yêu thích ${itemName ?? 'sản phẩm'}`, `Save ${itemName ?? 'item'} to wishlist`)
      }
      title={wished ? t('Đã lưu yêu thích', 'Saved to wishlist') : t('Lưu yêu thích', 'Save to wishlist')}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all active:scale-90 ${sizeClass} ${
        wished
          ? 'border-[#9E1B24]/30 bg-[#FFF5F6] text-[#9E1B24] shadow-2xs dark:border-[#9E1B24]/50 dark:bg-[#2A1519]'
          : 'border-[#111111]/15 bg-white text-[#52525B] hover:border-[#9E1B24]/40 hover:text-[#9E1B24] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#D4D4D8]'
      } ${className}`}
    >
      <Heart
        size={iconSize}
        strokeWidth={1.85}
        className={`transition-transform duration-200 ${
          wished ? 'scale-110 fill-[#9E1B24] text-[#9E1B24]' : ''
        }`}
      />
    </button>
  );
}
