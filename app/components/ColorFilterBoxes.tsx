const COLOR_MAP: [string, string][] = [
  ['onyx', '#141414'],
  ['pitch', '#0d0d0d'],
  ['obsidian', '#111315'],
  ['jet', '#0a0a0a'],
  ['black', '#111111'],
  ['charcoal', '#363636'],
  ['graphite', '#43464b'],
  ['slate', '#5b6470'],
  ['ash', '#b2b6b8'],
  ['silver', '#c4c7ca'],
  ['grey', '#8a8d91'],
  ['gray', '#8a8d91'],
  ['optic white', '#ffffff'],
  ['chalk', '#f2f1ed'],
  ['ivory', '#f6f3e8'],
  ['cream', '#f3ede0'],
  ['ecru', '#e8e0cf'],
  ['off white', '#f4f3ee'],
  ['off-white', '#f4f3ee'],
  ['white', '#fcfcfc'],
  ['sand', '#d6c6ac'],
  ['stone', '#c8c0b4'],
  ['beige', '#d8cbb8'],
  ['camel', '#b88b5a'],
  ['khaki', '#a89f7c'],
  ['taupe', '#8c7e71'],
  ['espresso', '#3c2a21'],
  ['brown', '#6b4a33'],
  ['navy', '#1f2d42'],
  ['midnight', '#182232'],
  ['cobalt', '#2653a6'],
  ['steel blue', '#4f6d8a'],
  ['sky', '#8db4d9'],
  ['blue', '#2e5c9a'],
  ['olive', '#555d42'],
  ['moss', '#4e5d48'],
  ['sage', '#9aa694'],
  ['forest', '#243d2e'],
  ['emerald', '#1f6f54'],
  ['green', '#356644'],
  ['burgundy', '#5d1f2d'],
  ['maroon', '#6b222a'],
  ['wine', '#5b1f2a'],
  ['rust', '#9a432c'],
  ['terracotta', '#b45a40'],
  ['red', '#a82828'],
  ['gold', '#b59449'],
  ['mustard', '#c49a3a'],
  ['yellow', '#d4b24c'],
  ['lavender', '#b0a1c7'],
  ['purple', '#5e437a'],
  ['pink', '#d89aa7'],
  ['rose', '#c47c88'],
  ['orange', '#c96a32'],
];

export function resolveSwatchColor(label: string): string {
  const normalized = label.trim().toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(normalized)) return normalized;
  const hit = COLOR_MAP.find(([name]) => normalized.includes(name));
  return hit ? hit[1] : '#9e9e9e';
}

export function isLightSwatch(hex: string): boolean {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length !== 6) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 210;
}

export function ColorFilterBoxes({
  label,
  allLabel,
  colors,
  selected,
  onChange,
  ariaLabel,
}: {
  label?: string;
  allLabel?: string;
  colors: string[];
  selected: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}) {
  if (colors.length < 2) return null;
  return (
    <div className="color-filter-group" role="group" aria-label={ariaLabel || label || 'Color'}>
      {label && <span className="filter-group-label">{label}</span>}
      <div className="color-swatch-list">
        {allLabel && (
          <button
            type="button"
            className="color-swatch-all"
            aria-pressed={selected === 'all'}
            onClick={() => onChange('all')}
          >
            {allLabel}
          </button>
        )}
        {colors.map((c) => {
          const hex = resolveSwatchColor(c);
          const light = isLightSwatch(hex);
          return (
            <button
              key={c}
              type="button"
              className={'color-swatch-box' + (light ? ' is-light' : '')}
              style={{ backgroundColor: hex }}
              aria-label={c}
              aria-pressed={selected === c}
              title={c}
              onClick={() => onChange(c)}
            />
          );
        })}
      </div>
    </div>
  );
}
