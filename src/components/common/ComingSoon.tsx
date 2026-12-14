import React from 'react';
import { Sparkles } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export const ComingSoon: React.FC<ComingSoonProps> = ({ title, description, icon }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '70vh',
      textAlign: 'center',
      padding: '24px'
    }}>
      <div style={{
        background: 'rgba(37, 99, 235, 0.05)',
        padding: '24px',
        borderRadius: '50%',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon ? icon : <Sparkles size={48} color="var(--brand-color, #2563eb)" strokeWidth={1.5} />}
      </div>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', letterSpacing: '-0.02em' }}>
        {title}
      </h1>
      <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: '500px', lineHeight: 1.6 }}>
        {description}
      </p>
      <div style={{ 
        marginTop: '32px', 
        display: 'inline-block', 
        padding: '8px 20px', 
        background: 'var(--bg-card)', 
        border: '1px solid var(--border-subtle)', 
        borderRadius: '24px', 
        fontSize: '0.85rem', 
        fontWeight: 600, 
        color: 'var(--text-muted)' 
      }}>
        Coming Soon
      </div>
    </div>
  );
};
