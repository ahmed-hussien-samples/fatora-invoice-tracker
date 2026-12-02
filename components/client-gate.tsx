'use client';

import {Suspense, useEffect, useState} from 'react';

/** Renders the page only in the browser (demo data lives in localStorage) and re-renders when it changes. */
export function ClientGate({children}: {children: React.ReactNode}) {
  const [v, setV] = useState<number | null>(null);
  useEffect(() => {
    setV(0);
    const on = () => setV((n) => (n ?? 0) + 1);
    window.addEventListener('fatora-db', on);
    return () => window.removeEventListener('fatora-db', on);
  }, []);
  if (v === null) return <div className="min-h-[50vh]" aria-busy="true" />;
  return <Suspense key={v} fallback={<div className="min-h-[50vh]" />}>{children}</Suspense>;
}
