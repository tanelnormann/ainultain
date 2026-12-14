import type { ComponentChildren } from 'preact';

/**
 * Ekraani alaservas püsiv nupuriba: põhitegevus (Vasta, Näita vastust, Edasi, hinded)
 * on alati pöidla all ega jää pika tagasiside taha peitu.
 */
export function ActionBar({ children }: { children: ComponentChildren }) {
  return (
    <div class="actionbar">
      <div class="actionbar-inner">{children}</div>
    </div>
  );
}
