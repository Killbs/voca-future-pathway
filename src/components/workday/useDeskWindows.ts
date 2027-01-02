import { useCallback, useEffect, useState } from 'react';

/** Duas janelas lado a lado só quando cabem. */
export function useWide(query: string) {
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return wide;
}

/** Quais aplicativos estão abertos: dois lado a lado quando cabem, um por vez no celular. */
export function useDeskWindows<App extends string>(first: App) {
  const twoPanes = useWide('(min-width: 1024px)');
  const [opened, setOpened] = useState<App[]>([first]);
  const visible = twoPanes ? opened.slice(-2) : opened.slice(-1);
  // Já visível: não troca as janelas de lugar. Senão, entra no lugar da mais antiga.
  const show = useCallback((app: App) => {
    setOpened((current) => (current.slice(twoPanes ? -2 : -1).includes(app) ? current : [...current.filter((a) => a !== app), app]));
  }, [twoPanes]);
  const close = useCallback((app: App) => setOpened((current) => current.filter((a) => a !== app)), []);
  return { visible, show, close };
}
