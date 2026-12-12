import type { Confidence } from '../lib/types';

/** Ohutuskriitilistel küsimustel küsitakse enne vastuse näitamist, kui kindel kasutaja on. */
export function ConfidenceButtons({ disabled, onPick }: { disabled: boolean; onPick: (c: Confidence) => void }) {
  return (
    <div class="confidence">
      <p class="muted">Kui kindel oled?</p>
      <div class="row">
        <button disabled={disabled} onClick={() => onPick('sure')}>
          Kindel
        </button>
        <button disabled={disabled} onClick={() => onPick('unsure')}>
          Ebakindel
        </button>
        <button disabled={disabled} onClick={() => onPick('guess')}>
          Arvasin
        </button>
      </div>
    </div>
  );
}
