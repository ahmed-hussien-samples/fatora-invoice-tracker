import {forwardRef, useCallback, useMemo} from 'react';
import type {ComponentProps} from 'react';
import {Link as RRLink, useLocation, useNavigate, useParams} from 'react-router-dom';

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];

function useLocaleParam(): Locale {
  const {locale} = useParams();
  return (locales as readonly string[]).includes(locale ?? '') ? (locale as Locale) : 'en';
}

const withLocale = (locale: string, href: string) =>
  `/${locale}${href === '/' ? '' : href}`;

type LinkProps = Omit<ComponentProps<typeof RRLink>, 'to'> & {href: string};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({href, ...rest}, ref) {
  const locale = useLocaleParam();
  return <RRLink ref={ref} to={withLocale(locale, href)} {...rest} />;
});

/** Path without the locale prefix, like next-intl's usePathname. */
export function usePathname(): string {
  const {pathname} = useLocation();
  return pathname.replace(/^\/(en|ar)(?=\/|$)/, '') || '/';
}

export function useRouter() {
  const navigate = useNavigate();
  const locale = useLocaleParam();
  const {search} = useLocation();
  return useMemo(
    () => ({
      push: (href: string) => navigate(withLocale(locale, href)),
      replace: (href: string, opts?: {locale?: string}) =>
        navigate(withLocale(opts?.locale ?? locale, href) + (opts?.locale ? search : ''), {replace: true}),
      back: () => navigate(-1),
      refresh: () => {}
    }),
    [navigate, locale, search]
  );
}
