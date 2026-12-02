import {Card, CardContent} from '@/components/ui/card';
import {cn} from '@/lib/utils';

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'default'
}: {
  title: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{className?: string}>;
  tone?: 'default' | 'danger' | 'success';
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p
            className={cn(
              'mt-1 truncate text-2xl font-semibold tracking-tight',
              tone === 'danger' && 'text-amber-600 dark:text-amber-400',
              tone === 'success' && 'text-emerald-600 dark:text-emerald-400'
            )}
          >
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground'
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </CardContent>
    </Card>
  );
}
