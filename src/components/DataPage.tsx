import { useState } from 'preact/hooks';
import { backupFileName, BackupError, makeBackup, parseBackup } from '../lib/backup';
import { clearAll, loadAllProgress, loadLog, replaceAll } from '../lib/storage';
import type { ItemProgress } from '../lib/types';

interface Props {
  onBack: () => void;
  onReplaced: (p: Map<string, ItemProgress>) => void;
}

/** Varukoopia faili. Kõik andmed on ainult selles seadmes, seega on see ainus viis neid säilitada. */
export function DataPage({ onBack, onReplaced }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const doExport = async () => {
    const backup = makeBackup((await loadAllProgress()).values(), await loadLog());
    const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg('Varukoopia fail on tehtud. Hoia seda kindlas kohas.');
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { progress, log } = parseBackup(await file.text());
      await replaceAll(progress, log);
      onReplaced(await loadAllProgress());
      setMsg(`Taastatud: ${progress.length} küsimuse ajalugu.`);
    } catch (e) {
      setMsg(e instanceof BackupError ? e.message : 'Taastamine ebaõnnestus.');
    }
  };

  const doClear = async () => {
    await clearAll();
    onReplaced(new Map());
    setConfirmClear(false);
    setMsg('Kõik edenemise andmed on sellest seadmest kustutatud.');
  };

  return (
    <section class="data">
      <h2>Andmed ja varukoopia</h2>
      <p>
        Sinu edenemine on ainult selles seadmes. Serveris seda ei hoita ja kontot pole. Kui vahetad telefoni
        või brauser kustutab andmed, aitab ainult varukoopia fail.
      </p>
      <button class="primary" onClick={doExport}>
        Salvesta varukoopia faili
      </button>
      <label class="file">
        <span class="file-btn">Taasta varukoopiast</span>
        <span class="muted small">Asendab praeguse edenemise valitud faili sisuga.</span>
        <input
          class="visually-hidden"
          type="file"
          accept="application/json,.json"
          onChange={(e) => doImport((e.target as HTMLInputElement).files?.[0])}
        />
      </label>
      {msg && <p class="status">{msg}</p>}
      <hr />
      {!confirmClear ? (
        <button class="danger" onClick={() => setConfirmClear(true)}>
          Kustuta kogu edenemine
        </button>
      ) : (
        <div class="confirm">
          <p>Kas oled kindel? Seda ei saa tagasi võtta, kui sul pole varukoopiat.</p>
          <div class="row">
            <button class="danger" onClick={doClear}>
              Jah, kustuta
            </button>
            <button onClick={() => setConfirmClear(false)}>Tühista</button>
          </div>
        </div>
      )}
      <button class="link" onClick={onBack}>
        ← Avaleht
      </button>
    </section>
  );
}
