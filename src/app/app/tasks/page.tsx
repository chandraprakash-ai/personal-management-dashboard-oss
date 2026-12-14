import { ComingSoon } from '@/components/common/ComingSoon';
import { CheckSquare } from 'lucide-react';

export default function TasksPage() {
  return (
    <ComingSoon 
      title="Task Tracker" 
      description="Manage your interview prep tasks, coding challenges, and follow-up emails in a beautiful Kanban board." 
      icon={<CheckSquare size={48} color="var(--brand-color, #2563eb)" strokeWidth={1.5} />}
    />
  );
}
