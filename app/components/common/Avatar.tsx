import React from 'react';

interface AvatarProps {
  name?: string;
  email?: string;
  src?: string;
  size?: number; // px
  className?: string;
}

export function Avatar({ name, email, src, size = 40, className = '' }: AvatarProps) {
  // Initials logic
  let initials = 'U';
  if (
    name &&
    typeof name === 'string' &&
    name.trim() &&
    name.trim().toLowerCase() !== 'undefined' &&
    name.trim().toLowerCase() !== 'null'
  ) {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
      initials = (parts[0][0] + parts[1][0]).toUpperCase();
    } else {
      initials = name.substring(0, 2).toUpperCase();
    }
  } else if (email) {
    initials = email.substring(0, 2).toUpperCase();
  }
  // Fallback color classes
  const bg = 'bg-primary/10';
  const text = 'text-primary';
  const border = 'border-primary';

//   return src ? (
//     <img
//       src={src}
//       alt={name || email || 'Avatar'}
//       className={`rounded-full object-cover border ${border} shadow-sm ${className}`}
//       style={{ width: size, height: size }}
//     />
//   ) : (
//     <span
//       className={`flex items-center justify-center rounded-full font-bold text-lg ${bg} ${text} border ${border} shadow-sm ${className}`}
//       style={{ width: size, height: size }}
//     >
//       {initials}
//     </span>
//   );
    return (
        <span
        className={`flex items-center justify-center rounded-full font-bold text-lg ${bg} ${text} border ${border} shadow-sm ${className}`}
        style={{ width: size, height: size }}
        >
        {initials}
        </span>
    )
} 