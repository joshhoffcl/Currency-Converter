import Image from "next/image";
import { Coins } from "lucide-react";

const CODES_WITHOUT_FLAG = new Set(["ANG", "CMD"]);

export function CurrencyFlag({ code }: { code: string }) {
  if (code.startsWith("X") || CODES_WITHOUT_FLAG.has(code)) {
    return <Coins aria-hidden className="h-5 w-6 shrink-0 text-muted" />;
  }
  return (
    <Image
      src={`/flags/${code.slice(0, 2).toLowerCase()}.svg`}
      alt=""
      width={24}
      height={18}
      unoptimized
      className="h-[18px] w-6 shrink-0 rounded-[3px] object-cover ring-1 ring-ink/15"
    />
  );
}
