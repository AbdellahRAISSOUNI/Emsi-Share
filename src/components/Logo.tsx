import Link from 'next/link';
import Image from 'next/image';

type LogoProps = {
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
};

export default function Logo({ size = 'md', withText = true }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <Link href="/" className="flex items-center gap-2">
      <div className={`${sizeClasses[size]} relative`}>
        <Image 
          src="/Emsi-share.png" 
          alt="EMSI-Share Logo" 
          fill
          className="object-contain"
        />
      </div>
      {withText && (
        <span className={`${textSizeClasses[size]} font-bold text-primary-600`}>
          EMSI-Share
        </span>
      )}
    </Link>
  );
} 