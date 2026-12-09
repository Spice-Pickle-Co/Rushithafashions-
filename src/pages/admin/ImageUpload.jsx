import { useRef, useState } from 'react';
import { uploadImage } from '../../lib/adminApi';
import { ACCEPT_ATTR, compressImage, isSupportedImage, kb } from './imageTools';

/**
 * One photo slot: click or drop a photo → it is shrunk, uploaded to the category's folder, and onChange(url) fires.
 * onUploaded(url)  – a new file now exists in storage (the editor deletes it again if the form is cancelled)
 * onDiscard(url)   – the previous photo was replaced/removed (the editor deletes it once the product is saved)
 */
export default function ImageUpload({ label, hint, value, category, nameHint, onChange, onUploaded, onDiscard }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef(null);

  const handle = async (file) => {
    if (!file) return;
    setError(''); setNote('');
    if (!category?.trim()) return setError('Choose a category first, so the photo is filed in the right folder.');
    if (!isSupportedImage(file)) return setError('Please choose a JPG, PNG or WebP photo.');
    setBusy(true);
    try {
      const blob = await compressImage(file);
      const url = await uploadImage(blob, category, nameHint);
      onUploaded?.(url);
      if (value) onDiscard?.(value);
      onChange(url);
      setNote(`Shrunk ${kb(file.size)} → ${kb(blob.size)}`);
    } catch (e) {
      setError(e.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const remove = () => { if (value) onDiscard?.(value); onChange(''); setNote(''); };

  return (
    <div className="upload">
      <div className="upload-label">{label}</div>
      <div
        className={`upload-box ${over ? 'over' : ''} ${busy ? 'busy' : ''}`}
        onClick={() => !busy && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); }}
        role="button" tabIndex={0} aria-label={`${label}: choose a photo`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click(); } }}
      >
        {value ? <img src={value} alt="" /> : <div className="upload-empty"><b>＋</b><span>Click or drop a photo</span></div>}
        {busy && <div className="upload-busy">Uploading…</div>}
      </div>
      <input ref={input} type="file" accept={ACCEPT_ATTR} hidden onChange={(e) => handle(e.target.files?.[0])} />
      {value && !busy && <div className="upload-actions"><button type="button" onClick={() => input.current?.click()}>Replace</button><button type="button" className="danger" onClick={remove}>Remove</button></div>}
      {hint && !error && !note && <small className="muted">{hint}</small>}
      {note && <small className="ok">{note}</small>}
      {error && <small className="err">{error}</small>}
    </div>
  );
}
