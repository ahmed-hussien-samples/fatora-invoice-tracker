import {cn} from '@/lib/utils';

export function RevenueChart({
  data,
  formatValue
}: {
  data: {label: string; value: number}[];
  formatValue: (value: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex items-end gap-3 sm:gap-4" dir="ltr">
      {data.map((d, i) => {
        const height = Math.max((d.value / max) * 100, d.value > 0 ? 6 : 2);
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs tabular-nums text-muted-foreground">
              {d.value > 0 ? formatValue(d.value) : ''}
            </span>
            <div className="flex h-36 w-full items-end rounded-md bg-muted/60 px-1.5 pb-0 sm:px-2">
              <div
                className={cn(
                  'w-full rounded-t-md',
                  d.value > 0 ? 'bg-primary' : 'bg-border'
                )}
                style={{height: `${height}%`}}
                title={formatValue(d.value)}
              />
            </div>
            <span className="text-xs text-muted-foreground">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
