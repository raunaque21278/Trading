import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

interface ChadLogoProps {
  size?: number;
  showText?: boolean;
  href?: string;
}

export function ChadLogo({ size = 36, showText = true, href = "/" }: ChadLogoProps) {
  const content = (
    <>
      <Image
        src={BRAND.logo.dark}
        alt="ChadWallet"
        width={size}
        height={size}
        className="shrink-0"
      />
      {showText && (
        <span className="text-xl font-bold tracking-tight">
          Chad<span className="text-chad-green">Wallet</span>
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className="flex items-center gap-2.5">
        {content}
      </Link>
    );
  }

  return <div className="flex items-center gap-2.5">{content}</div>;
}
