import styles from "./Chips.module.scss";

export type Chip = {
  /** Undefined for everything */
  value: string | undefined;
  label: string;
  amount: number;
};

type ChipsProps = {
  label: string;
  chips: Chip[];
  selected: string | undefined;
  onSelect: (value: string | undefined) => void;
};

/** Picks one part of a list */
export const Chips = ({ label, chips, selected, onSelect }: ChipsProps) => {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
      {chips.map(({ value, label, amount }) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === selected}
          onClick={() => onSelect(value)}
        >
          {label} <span>{amount}</span>
        </button>
      ))}
    </div>
  );
};
