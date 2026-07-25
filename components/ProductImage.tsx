import styles from "./shared.module.css";

export default function ProductImage({
  label,
  imageUrl,
  height,
  radius = 8,
  children,
}: {
  label: string;
  imageUrl?: string | null;
  height: number;
  radius?: number;
  children?: React.ReactNode;
}) {
  if (imageUrl) {
    return (
      <div
        className={styles.placeholder}
        style={{
          height,
          borderRadius: radius,
          position: "relative",
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "transparent",
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={styles.placeholder}
      style={{ height, borderRadius: radius, position: "relative" }}
    >
      {label}
      {children}
    </div>
  );
}
