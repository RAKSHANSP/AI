import { cn } from '@/lib/utils';

type RiskLevel = 'low' | 'medium' | 'high';

interface RiskIndicatorProps {
  level: RiskLevel;
  score?: number;
  showScore?: boolean;
  className?: string;
}

const riskConfig: Record<RiskLevel, { label: string; className: string; color: string }> = {
  low: {
    label: 'Low Risk',
    className: 'risk-low',
    color: 'hsl(var(--success))',
  },
  medium: {
    label: 'Medium Risk',
    className: 'risk-medium',
    color: 'hsl(var(--warning))',
  },
  high: {
    label: 'High Risk',
    className: 'risk-high',
    color: 'hsl(var(--destructive))',
  },
};

export function RiskIndicator({ level, score, showScore = false, className }: RiskIndicatorProps) {
  const config = riskConfig[level] || riskConfig.low;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className={config.className}>{config.label}</span>
      {showScore && score !== undefined && (
        <span className="text-sm text-muted-foreground">
          ({score.toFixed(0)}%)
        </span>
      )}
    </div>
  );
}

export function RiskMeter({ score, className }: { score: number; className?: string }) {
  const getLevel = (score: number): RiskLevel => {
    if (score < 35) return 'low';
    if (score < 70) return 'medium';
    return 'high';
  };

  const level = getLevel(score);
  const config = riskConfig[level];

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Risk Score</span>
        <span className={config.className}>{score.toFixed(0)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${score}%`,
            backgroundColor: config.color,
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {level === 'low' && 'This application shows good creditworthiness'}
        {level === 'medium' && 'This application requires careful review'}
        {level === 'high' && 'This application carries significant risk factors'}
      </p>
    </div>
  );
}
