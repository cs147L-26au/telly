// react-dom ships without types here; only flushSync is used, for View Transitions on web.
declare module 'react-dom' { export function flushSync<R>(fn: () => R): R; }
