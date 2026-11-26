import { BRAND_LOGO_URL } from '../config/cartelConfig';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
};

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  return (
    <span
      className={`inline-block shrink-0 overflow-hidden rounded-full border border-[#1A2238]/20 bg-[#FFF4E0] ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={BRAND_LOGO_URL}
        alt="The Snack Cartel logo"
        className="h-full w-full scale-[1.09] object-cover object-center"
      />
    </span>
  );
}
