import {Button} from '@/components/ui/button';
import {Link} from '@/i18n/navigation';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <p className="text-5xl font-semibold text-muted-foreground">404</p>
      <p className="text-muted-foreground">Page not found.</p>
      <Button asChild variant="outline">
        <Link href="/">Back to dashboard</Link>
      </Button>
    </div>
  );
}
