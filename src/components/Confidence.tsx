import type { Confidence } from '../lib/types';

const CHOICES: { value: Confidence; label: string }[] = [
  { value: 'sure', label: 'Kindel' },
  { value: 'unsure', label: 'Pole kindel' },
  { value: 'guess', label: 'Joppas' }
];

/**
 * Ohutuskriitilistel küsimustel küsitakse pärast tagasisidet, kui kindel kasutaja oli.
 * Valik salvestab vastuse ja viib edasi.
 */
export function ConfidenceButtons({ onPick }: { onPick: (c: Confidence) => void }) {
  return (
    <div class="confidence">
      <p class="bar-label">Kui kindel olid?</p>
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
