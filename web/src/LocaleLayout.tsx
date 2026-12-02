import {useEffect, useMemo} from 'react';
import {Navigate, Outlet, useLocation, useParams} from 'react-router-dom';
import {ThemeProvider} from '@/components/theme-provider';
import {AppShell} from '@/components/app-shell';
import {DataGate} from '@/components/data-gate';
import {NextIntlClientProvider} from 'next-intl';
import en from '@/messages/en.json';
import ar from '@/messages/ar.json';

const all = {en, ar} as const;

export default function LocaleLayout() {
  const {locale = ''} = useParams();
  const {pathname, search} = useLocation();
  const valid = locale === 'en' || locale === 'ar';
  const messages = useMemo(() => (valid ? all[locale as 'en' | 'ar'] : en), [valid, locale]);

  useEffect(() => {
    if (!valid) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.title = (messages as any).metadata.title;
  }, [valid, locale, messages]);

  if (!valid) return <Navigate to={`/en/${pathname.replace(/^\//, '')}${search}`} replace />;

  return (
    <NextIntlClientProvider locale={locale} messages={messages as any}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <AppShell>
          <DataGate routeKey={pathname}>
            <Outlet />
          </DataGate>
        </AppShell>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
