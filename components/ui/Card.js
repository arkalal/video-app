import styles from "./Card.module.scss";

export default function Card({
  children,
  className = "",
  hoverable = false,
  onClick,
  padding = "md",
}) {
  const classNames = [
    styles.card,
    hoverable ? styles["card--hoverable"] : "",
    onClick ? styles["card--clickable"] : "",
    styles[`card--pad-${padding}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classNames} onClick={onClick}>
      {children}
    </div>
  );
}
