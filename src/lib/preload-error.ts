const key = 'preload-error-reloaded';

export function reloadOnPreloadError(
  target: Pick<EventTarget, 'addEventListener'>,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  reload: () => void,
) {
  target.addEventListener('vite:preloadError', (event) => {
    if (!navigator.onLine || storage.getItem(key)) return;
    storage.setItem(key, '1');
    event.preventDefault();
    reload();
  });
}

export function takePage<K extends string, T>(
  module: Record<K, T>,
  name: K,
  storage: Pick<Storage, 'removeItem'>,
) {
  const page = module[name];
  storage.removeItem(key);
  return page;
}
