/** On-screen number pad for Grade 9 numeric answers. Presentation only: it appends text to the answer field. */
const DIGITS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '−'];

export function Grade9Keypad({ value, onChange, disabled = false }: { value: string; onChange: (next: string) => void; disabled?: boolean }) {
  const press = (key: string) => {
    if (disabled) return;
    if (value.length >= 14) return;
    onChange(value + key);
  };
  const back = () => {
    if (disabled) return;
    onChange(value.slice(0, -1));
  };
  const clear = () => {
    if (disabled) return;
    onChange('');
  };
  return (
    <div className="lp-keypad" role="group" aria-label="რიცხვების კლავიატურა">
      <div className="lp-keypad-grid">
        {DIGITS.map((key) => (
          <button key={key} type="button" disabled={disabled} onClick={() => press(key)} aria-label={key === '−' ? 'მინუსი' : key === ',' ? 'მძიმე' : key}>
            {key}
          </button>
        ))}
      </div>
      <div className="lp-keypad-actions">
        <button type="button" disabled={disabled || value.length === 0} onClick={back} aria-label="წაშლა">
          ⌫ წაშალე
        </button>
        <button type="button" disabled={disabled || value.length === 0} onClick={clear}>
          გასუფთავება
        </button>
      </div>
    </div>
  );
}
