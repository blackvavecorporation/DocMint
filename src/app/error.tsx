'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ErrorPage({reset}:{reset:()=>void}) {
  return <section className="frame py-20 text-center">
    <h1 className="text-3xl font-semibold">This page couldn’t load</h1>
    <p className="my-5 text-gray-600">Try again or contact support if the problem continues.</p>
    <Button onClick={reset}>Try again</Button>
    <Link className="ml-5 underline" href="/contact">Contact support</Link>
  </section>;
}
