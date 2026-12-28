import Image from "next/image";
import Link from "next/link";

// The brand mark is 1500x450 (10:3). `invert` renders it white for dark backgrounds.
export function Logo({
  height = 30,
  invert = false,
  href = "/",
  className = "",
  alt = "Aionion Multi Strategy Fund",
}: {
  height?: number;
  invert?: boolean;
  href?: string | null;
  className?: string;
  alt?: string;
}) {
  const img = (
    <Image
      src="/logo.png"
      alt={alt}
      width={Math.round((height * 1500) / 450)}
      height={height}
      priority
      className={`${invert ? "logo-invert" : ""} ${className}`.trim()}
    />
  );
  if (href === null) return img;
  return (
    <Link href={href} className="inline-flex items-center">
      {img}
    </Link>
  );
}
