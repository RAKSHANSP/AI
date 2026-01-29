import { cn } from '@/lib/utils';

type StatusType = 'pending' | 'approved' | 'rejected' | 'active' | 'under_review' | 'expired' | 'claimed';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'status-pending',
  },
  approved: {
    label: 'Approved',
    className: 'status-approved',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
  },
  active: {
    label: 'Active',
    className: 'status-active',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-pending',
  },
  expired: {
    label: 'Expired',
    className: 'bg-muted text-muted-foreground status-badge',
  },
  claimed: {
    label: 'Claimed',
    className: 'status-approved',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={cn(config.className, className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}
