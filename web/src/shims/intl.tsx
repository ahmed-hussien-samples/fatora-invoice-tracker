import {createContext, useCallback, useContext, useMemo} from 'react';
import type {ReactNode} from 'react';

type Messages = {[k: string]: string | Messages};
type Params = Record<string, string | number>;
const Ctx = createContext<{locale: string; messages: Messages}>({locale: 'en', messages: {}});

export function NextIntlClientProvider({locale, messages, children}: {locale: string; messages: Messages; children: ReactNode}) {
  const value = useMemo(() => ({locale, messages}), [locale, messages]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLocale = () => useContext(Ctx).locale;

function lookup(messages: Messages, path: string): string | undefined {
  let cur: string | Messages | undefined = messages;
  for (const part of path.split('.')) {
    if (typeof cur !== 'object' || cur === null) return undefined;
    cur = cur[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

// Minimal ICU: {name} and {name, plural, =0 {..} one {..} other {..}} with '#'.
function format(template: string, params: Params, locale: string): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i];
    if (ch !== '{') { out += ch; i++; continue; }
    let depth = 1, j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth++;
      else if (template[j] === '}') depth--;
      j++;
    }
    const body = template.slice(i + 1, j - 1);
    const m = body.match(/^\s*(\w+)\s*(?:,\s*plural\s*,([\s\S]*))?$/);
    if (m && m[2] === undefined) {
      out += String(params[m[1]] ?? '');
    } else if (m) {
      const n = Number(params[m[1]] ?? 0);
      const forms: Record<string, string> = {};
      const re = /(=\d+|zero|one|two|few|many|other)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
      let f: RegExpExecArray | null;
      while ((f = re.exec(m[2]))) forms[f[1]] = f[2];
      const cat = new Intl.PluralRules(locale).select(n);
      const pick = forms['=' + n] ?? forms[cat] ?? forms.other ?? '';
      out += format(pick.replace(/#/g, String(n)), params, locale);
    }
    i = j;
  }
  return out;
}

export function useTranslations(namespace?: string) {
  const {locale, messages} = useContext(Ctx);
  return useCallback(
    (key: string, params: Params = {}) => {
      const path = namespace ? `${namespace}.${key}` : key;
      const tpl = lookup(messages, path);
      return tpl === undefined ? path : format(tpl, params, locale);
    },
    [locale, messages, namespace]
  );
}
