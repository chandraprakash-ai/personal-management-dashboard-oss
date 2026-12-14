import { ComingSoon } from '@/components/common/ComingSoon';
import { Share2 } from 'lucide-react';

export default function TransferPage() {
  return (
    <ComingSoon 
      title="QuickDrop" 
      description="A secure way to temporarily share massive files and portfolios with recruiters without needing Google Drive." 
      icon={<Share2 size={48} color="var(--brand-color, #2563eb)" strokeWidth={1.5} />}
    />
  );
}
