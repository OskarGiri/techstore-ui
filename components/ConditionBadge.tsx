import { CONDITION_META, type Condition } from "@/lib/categories";
import styles from "./shared.module.css";

export default function ConditionBadge({ condition }: { condition: Condition | string }) {
  const meta = CONDITION_META[condition as Condition] ?? CONDITION_META.New;
  return (
    <span
      className={styles.conditionBadge}
      style={{ background: meta.bg, color: meta.fg }}
    >
      {condition}
    </span>
  );
}
