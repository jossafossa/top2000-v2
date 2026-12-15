import { useState } from "react";
import styles from "./Sorter.module.scss";
import { Label } from "@components/Label";

type SorterProps = {
  label: string;
  onChange: (direction: boolean) => void;
  active: boolean;
};

export const Sorter = ({ label, onChange, active }: SorterProps) => {
  const [order, setOrder] = useState(true);

  const change = (direction: boolean) => {
    setOrder(direction);
    onChange(direction);
  };

  return (
    <label className={styles.label}>
      <input
        className={styles.input}
        type="checkbox"
        onChange={({ target }) => change(target.checked)}
      />
      <Label>
        {label}

        <span className={styles.icon}>{active && (order ? "▼" : "▲")}</span>
      </Label>
    </label>
  );
};
