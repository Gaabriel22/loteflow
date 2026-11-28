import Image from "next/image"

export function Brand() {
  return (
    <span className="inline-flex max-w-full items-center gap-2.5">
      <Image
        src="/brand/loteflow-mark.svg"
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0"
      />
      <span className="min-w-0 text-xl font-extrabold tracking-tight sm:text-2xl">
        LoteFlow
      </span>
    </span>
  )
}
