export default function Loading() {
  return <div role="status" className="frame py-14 motion-safe:animate-pulse">
    <span className="sr-only">Loading DocMint</span>
    <div className="h-9 w-60 rounded-lg bg-gray-200"/>
    <div className="my-5 h-4 w-2/3 rounded bg-gray-100"/>
    <div className="grid gap-5 sm:grid-cols-3">
      {[1,2,3].map(i=><div key={i} className="h-52 rounded-2xl bg-gray-100"/>)}
    </div>
  </div>;
}
