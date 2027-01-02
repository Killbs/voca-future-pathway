import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

const SIZES = { small: '93.75%', medium: '', large: '118.75%' };

/** Aplica de verdade o que a pessoa escolheu em Acessibilidade. */
const AccessibilityEffects = () => {
  const { user } = useAuth();
  const { fontSize, animations } = user?.accessibilityPreferences ?? {};
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = SIZES[fontSize ?? 'medium'];
    root.classList.toggle('sem-animacao', animations === false);
    return () => { root.style.fontSize = ''; root.classList.remove('sem-animacao'); };
  }, [fontSize, animations]);
  return null;
};

export default AccessibilityEffects;
