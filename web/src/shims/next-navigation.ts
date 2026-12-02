import {useSearchParams as useRRSearchParams} from 'react-router-dom';

export class NotFoundSignal extends Error {
  constructor() { super('not-found'); }
}

export function notFound(): never {
  throw new NotFoundSignal();
}

export function useSearchParams(): URLSearchParams {
  return useRRSearchParams()[0];
}
