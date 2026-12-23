import Image from "next/image";
import { BRAND_NAME, LOGO } from "@/config/brand";

/** Both versions render and CSS picks one. The hidden one is never downloaded. */
export function Logo() {
  const { src, darkSrc, width, height } = LOGO;
  return (
    <>
      <Image src={src} alt={BRAND_NAME} width={width} height={height} className="dark:hidden" />
      <Image src={darkSrc} alt={BRAND_NAME} width={width} height={height} className="hidden dark:block" />
    </>
  );
}
