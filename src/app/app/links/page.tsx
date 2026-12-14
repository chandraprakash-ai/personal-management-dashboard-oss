import { ComingSoon } from '@/components/common/ComingSoon';
import { Link2 } from 'lucide-react';

export default function LinksPage() {
  return (
    <ComingSoon 
      title="Link Manager" 
      description="Keep all your portfolio links, GitHub repos, and LinkedIn profiles perfectly organized in one place." 
      icon={<Link2 size={48} color="var(--brand-color, #2563eb)" strokeWidth={1.5} />}
    />
  );
}
