import Link from 'next/link';
import { ArrowRight, Check, Files } from 'lucide-react';
import { Examples, Paper } from '@/components/examples';

export default function Home() {
  return (
    <>
      <section className="studio">
        <div className="frame spread">
          <div className="intro">
            <div className="kicker"><i /> Business document studio</div>
            <h1>Business documents,<br/><em>made simple.</em></h1>
            <p>Create an offer letter, send an invoice or draft an agreement. Choose a template, add your details and download your document.</p>
            <div className="actions">
              <Link href="/templates">Browse templates <ArrowRight size={18}/></Link>
              <Link href="#examples"><Files size={18}/> View examples</Link>
            </div>
            <div className="benefits"><span><Check/> PDF &amp; Word export</span><span><Check/> No sign-up for instant downloads</span></div>
          </div>
          <div className="art" aria-hidden="true">
            <div className="orbit"/><div className="backpaper"/><Paper index={0}/>
            <div className="seal"><Check strokeWidth={3}/> <span>Ready to send</span></div>
          </div>
        </div>
      </section>
      <Examples/>
      <section className="steps"><div className="frame">
        <h2>From template to finished document</h2>
        <div>{[
          ['Choose a format','Find a template for your task. For a one-off document, open Instant Download.'],
          ['Fill in the details','Add names, dates and amounts. Check the preview for spelling and payment terms.'],
          ['Save your copy','Download the finished file. Sign in to manage saved documents in your workspace.']
        ].map(([title,copy],i)=><article key={title}><small>0{i+1}</small><h3>{title}</h3><p>{copy}</p></article>)}</div>
        <Link href="/instant">Explore instant downloads <ArrowRight size={16}/></Link>
      </div></section>
    </>
  );
}
