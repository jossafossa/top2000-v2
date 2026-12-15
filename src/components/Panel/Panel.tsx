import { useLayoutEffect, useRef, type ReactNode } from "react";
import { getScroller } from "@utils/menus";
import { t } from "@utils/translate";
import { useShortcuts } from "@utils/useShortcuts";
import styles from "./Panel.module.scss";

type PanelProps = {
  label: string;
  /** Changes when the panel shows something else, to start at the top again */
  contentKey: string;
  onClose: () => void;
  /** Next to the close button */
  toolbar?: ReactNode;
  children: ReactNode;
};

/** Beside the list, or on top of it on a small screen */
export const Panel = ({
  label,
  contentKey,
  onClose,
  toolbar,
  children,
}: PanelProps) => {
  const ref = useRef<HTMLElement>(null);

  useShortcuts({ Escape: onClose });

  useLayoutEffect(() => {
    if (ref.current) getScroller(ref.current).scrollTo(0, 0);
  }, [contentKey]);

  return (
    <aside
      ref={ref}
      className={styles.panel}
      aria-label={label}
    >
      <div className={styles.toolbar}>
        {toolbar}
        <button type="button" className={styles.close} onClick={onClose}>
          {t("Close")}
        </button>
      </div>
      {children}
    </aside>
  );
};

type PanelHeaderProps = {
  image: string;
  title: string;
  children?: ReactNode;
};

export const PanelHeader = ({ image, title, children }: PanelHeaderProps) => (
  <header className={styles.header}>
    {/* The key removes the previous cover while the next one loads */}
    <img key={image} src={image} alt="" />
    <div>
      <h2>{title}</h2>
      {children}
    </div>
  </header>
);

export type Fact = { label: string; value: ReactNode; detail?: string };

export const PanelFacts = ({ facts }: { facts: Fact[] }) => (
  <dl className={styles.facts}>
    {facts.map(({ label, value, detail }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>
          {value} {detail && <small>{detail}</small>}
        </dd>
      </div>
    ))}
  </dl>
);

type PanelListProps = {
  title: string;
  /** Between the title and the list */
  search?: ReactNode;
  minHeight?: number;
  children: ReactNode;
};

export const PanelList = ({
  title,
  search,
  minHeight,
  children,
}: PanelListProps) => (
  <section className={styles.list}>
    <h3>{title}</h3>
    {search}
    <ol style={{ minHeight }}>{children}</ol>
  </section>
);
