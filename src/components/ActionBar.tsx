import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/**
 * Ekraani alaservas püsiv nupuriba: põhitegevus (Vasta, Näita vastust, Edasi, hinded)
 * on alati pöidla all ega jää pika tagasiside taha peitu.
 *
 * Kui klaviatuur on lahti (vaba vastus), tõstetakse riba klaviatuuri kohale. Android järgib
 * viewport-sildi `interactive-widget=resizes-content` reeglit ise; iOS-i jaoks arvutatakse
 * nihe nähtava vaate (visualViewport) järgi.
 */
export function ActionBar({ children }: { children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const el = ref.current;
    if (!vv || !el) return;
    const place = () => {
      const hidden = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.transform = hidden > 1 ? `translateY(-${Math.round(hidden)}px)` : '';
    };
    place();
    vv.addEventListener('resize', place);
    vv.addEventListener('scroll', place);
    return () => {
      vv.removeEventListener('resize', place);
      vv.removeEventListener('scroll', place);
    };
  }, []);
  return (
    <div class="actionbar" ref={ref}>
      <div class="actionbar-inner">{children}</div>
    </div>
  );
}
