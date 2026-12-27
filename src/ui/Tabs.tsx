interface Props<T extends string> {
  name: string;
  legend: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
  /** recebe o foco do teclado ao aparecer */
  focus?: boolean;
}

/** Abas de escolha única; por baixo são botões de rádio, então as setas do teclado funcionam. */
export function Tabs<T extends string>({ name, legend, options, value, onChange, focus = false }: Props<T>) {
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
              autoFocus={focus && id === value}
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
