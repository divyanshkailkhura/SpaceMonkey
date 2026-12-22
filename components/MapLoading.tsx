/** Shown until the star-map engine has started. */
export function MapLoading() {
  return (
    <div role="status" className="absolute inset-0 z-30 grid place-items-center bg-[#0a0d14] text-white">
      <p className="font-display text-3xl tracking-tight">Setting up tonight&apos;s sky…</p>
    </div>
  )
}
