import type { Confidence } from '../lib/types';

const CHOICES: { value: Confidence; label: string }[] = [
  { value: 'sure', label: 'Kindel' },
  { value: 'unsure', label: 'Pole kindel' },
  { value: 'guess', label: 'Pakkusin' }
];

/**
 * Ohutuskriitilistel küsimustel on kindluse valik ühtlasi vastamine.
 * Näidatakse alles siis, kui vastus on valitud.
 */
export function ConfidenceButtons({ onPick }: { onPick: (c: Confidence) => void }) {
  return (
    <div class="confidence">
      <p class="bar-label">Vasta: kui kindel oled?</p>
      <div class="confidence-row">
        {CHOICES.map((c) => (
          <button key={c.value} class="primary" onClick={() => onPick(c.value)}>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
