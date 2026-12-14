'use client';

import React, { useState } from 'react';

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  size = 36,
  className,
}) => {
  const [hasError, setHasError] = useState(false);
  const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';

  if (!src || hasError) {
    return (
      <div
        className={className}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          minWidth: `${size}px`,
          minHeight: `${size}px`,
          borderRadius: '50%',
          background: 'var(--brand-color)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: `${Math.round(size * 0.42)}px`,
          flexShrink: 0,
          userSelect: 'none',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
        aria-hidden="true"
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        minHeight: `${size}px`,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        background: 'var(--bg-input)',
        display: 'inline-block',
        position: 'relative',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      }}
    >
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </div>
  );
};
