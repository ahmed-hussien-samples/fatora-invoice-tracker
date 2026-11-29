'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  FileText,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Plus,
  ReceiptText,
  Users,
  X
} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {cn} from '@/lib/utils';
import {Button} from '@/components/ui/button';
import {ThemeToggle} from '@/components/theme-toggle';
import {LocaleSwitcher} from '@/components/locale-switcher';

function Brand() {
  const t = useTranslations('brand');
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ReceiptText className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-semibold">{t('name')}</span>
        <span className="block text-xs text-muted-foreground">
          {t('tagline')}
        </span>
      </span>
    </Link>
  );
}

function NavLinks({onNavigate}: {onNavigate?: () => void}) {
  const pathname = usePathname();
  const t = useTranslations('nav');

  const items = [
    {href: '/', label: t('dashboard'), icon: LayoutDashboard, exact: true},
    {href: '/clients', label: t('clients'), icon: Users, exact: false},
    {href: '/invoices', label: t('invoices'), icon: FileText, exact: false}
  ];

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SampleNote() {
  const t = useTranslations('brand');
  return (
    <div className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
      <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{t('sampleBadge')}</span>
    </div>
  );
}

export function AppShell({children}: {children: React.ReactNode}) {
  const t = useTranslations('invoices');
  const tNav = useTranslations('nav');
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e bg-card p-4 lg:flex">
        <div className="px-1 pb-5 pt-1">
          <Brand />
        </div>
        <NavLinks />
        <div className="mt-auto space-y-3">
          <Button asChild className="w-full">
            <Link href="/invoices/new">
              <Plus /> {t('new')}
            </Link>
          </Button>
          <SampleNote />
        </div>
      </aside>

      {/* Mobile slide-over nav */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/60 lg:hidden" />
          <DialogPrimitive.Content className="fixed inset-y-0 start-0 z-50 flex w-72 flex-col bg-card p-4 shadow-xl lg:hidden">
            <div className="mb-5 flex items-center justify-between px-1 pt-1">
              <Brand />
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Close">
                  <X className="h-4 w-4" />
                </Button>
              </DialogPrimitive.Close>
            </div>
            <DialogPrimitive.Title className="sr-only">
              {tNav('menu')}
            </DialogPrimitive.Title>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
            <div className="mt-auto space-y-3">
              <Button asChild className="w-full">
                <Link href="/invoices/new" onClick={() => setMobileOpen(false)}>
                  <Plus /> {t('new')}
                </Link>
              </Button>
              <SampleNote />
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Main column */}
      <div className="flex min-h-screen flex-col lg:ps-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={tNav('menu')}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="lg:hidden">
            <Brand />
          </div>
          <div className="ms-auto flex items-center gap-1">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
