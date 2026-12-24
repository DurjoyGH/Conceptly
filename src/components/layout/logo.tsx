import Image from "next/image";
import { BRAND_NAME, LOGO } from "@/config/brand";

/**
 * Both versions render and CSS picks one. The hidden one is never downloaded.
 * On a surface that is dark in every theme, only the light-ink version is used.
 */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  const { src, darkSrc, width, height } = LOGO;
  if (onDark) return <Image src={darkSrc} alt={BRAND_NAME} width={width} height={height} />;
  return (
    <>
      <Image src={src} alt={BRAND_NAME} width={width} height={height} className="dark:hidden" />
      <Image src={darkSrc} alt={BRAND_NAME} width={width} height={height} className="hidden dark:block" />
    </>
  );
}
