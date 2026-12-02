import {Component, Suspense, useCallback, useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {isLoaded, loadDb} from '@/lib/store';
import {NotFoundSignal} from '@/shims/next-navigation';
import NotFound from '@/pages/NotFound';

class Boundary extends Component<{children: ReactNode}, {notFound: boolean}> {
  state = {notFound: false};
  static getDerivedStateFromError(e: unknown) {
    if (e instanceof NotFoundSignal) return {notFound: true};
    throw e;
  }
  render() {
    return this.state.notFound ? <NotFound /> : this.props.children;
  }
}

/** Loads this visitor's workspace from the API, then renders the page. Re-renders when data changes. */
export function DataGate({children, routeKey}: {children: ReactNode; routeKey: string}) {
  const t = useTranslations('data');
  useLocale();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(isLoaded() ? 'ready' : 'loading');
  const [v, setV] = useState(0);

  const load = useCallback(() => {
    setState('loading');
    loadDb().then(() => setState('ready'), () => setState('error'));
  }, []);

  useEffect(() => {
    if (!isLoaded()) load();
    const on = () => setV((n) => n + 1);
    window.addEventListener('fatora-db', on);
    return () => window.removeEventListener('fatora-db', on);
  }, [load]);

  if (state === 'error') {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="font-medium">{t('errorTitle')}</p>
        <p className="max-w-sm text-sm text-muted-foreground">{t('errorBody')}</p>
        <Button variant="outline" onClick={load}>{t('retry')}</Button>
      </div>
    );
  }
  if (state === 'loading') {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground" aria-busy="true">{t('loading')}</div>;
  }
  return (
    <Boundary key={routeKey + ':' + v}>
      <Suspense fallback={<div className="min-h-[50vh]" />}>{children}</Suspense>
    </Boundary>
  );
}
