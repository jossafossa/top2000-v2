import { PropsWithChildren } from "react";
import styles from "./Label.module.scss";
import classNames from "classnames";

export type LabelStyle = "positive" | "negative" | "neutral";

type LabelProps = PropsWithChildren<{
  title?: string;
  style?: LabelStyle;
}>;

export const Label = ({
  children,
  title,
  style = "neutral",
}: LabelProps) => {
  return (
    <span
      title={title}
      className={classNames(styles.label, styles[style])}
    >
      {children}
    </span>
  );
};
