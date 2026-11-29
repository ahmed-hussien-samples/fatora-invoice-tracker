import {Button} from '@/components/ui/button';
import {Link} from '@/i18n/navigation';

export function EmptyState({
  icon: Icon,
  title,
  hint,
  ctaLabel,
  ctaHref
}: {
  icon: React.ComponentType<{className?: string}>;
  title: string;
  hint?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-6 w-6" />
      </span>
      <p className="font-medium">{title}</p>
      {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      {ctaLabel && ctaHref ? (
        <Button asChild className="mt-3">
          <Link href={ctaHref}>{ctaLabel}</Link>
        </Button>
      ) : null}
    </div>
  );
}
