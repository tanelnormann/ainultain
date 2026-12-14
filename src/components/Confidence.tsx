import type { Confidence } from '../lib/types';

/**
 * Huupi pakkumise silt sõltub tulemusest: õige vastuse järel „Lihtsalt joppas“,
 * vale vastuse järel „Pakkusin huupi“ (vale vastusega ei saa „joppata“).
 */
export function confidenceChoices(correct: boolean): { value: Confidence; label: string }[] {
  return [
    { value: 'sure', label: 'Kindel' },
    { value: 'unsure', label: 'Pole kindel' },
    { value: 'guess', label: correct ? 'Lihtsalt joppas' : 'Pakkusin huupi' }
  ];
}

/**
 * Ohutuskriitilistel küsimustel küsitakse pärast tagasisidet, kui kindel kasutaja oli.
 * Valik salvestab vastuse ja viib edasi.
 */
export function ConfidenceButtons({ correct, onPick }: { correct: boolean; onPick: (c: Confidence) => void }) {
  return (
    <div class="confidence">
      <p class="bar-label">Kui kindel olid?</p>
      <div class="confidence-row">
        {confidenceChoices(correct).map((c) => (
          <button key={c.value} class="primary" onClick={() => onPick(c.value)}>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
