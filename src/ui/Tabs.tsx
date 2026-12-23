interface Props<T extends string> {
  name: string;
  legend: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}

/** Abas de escolha única; por baixo são botões de rádio, então as setas do teclado funcionam. */
export function Tabs<T extends string>({ name, legend, options, value, onChange }: Props<T>) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="tabs">
        {options.map(([id, label]) => (
          <label key={id}>
            {/* onClick também dispara ao tocar na aba já marcada: assim a escolha fica registrada como sua */}
            <input
              type="radio"
              name={name}
              value={id}
              checked={id === value}
              onChange={() => onChange(id)}
              onClick={() => onChange(id)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
