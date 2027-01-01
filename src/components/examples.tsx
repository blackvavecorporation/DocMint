'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, X, ReceiptText, BriefcaseBusiness, Handshake, ScrollText, Layers } from 'lucide-react';

const samples = [
  {title:'Invoice', icon:ReceiptText, detail:'Bill a client for your work', tone:'#caf2e1', ink:'#006450'},
  {title:'Offer letter', icon:BriefcaseBusiness, detail:'Welcome a new hire', tone:'#e6e0ff', ink:'#5a48af'},
  {title:'Service agreement', icon:Handshake, detail:'Define the scope of a project', tone:'#ffe4ca', ink:'#9d4918'},
  {title:'Experience letter', icon:ScrollText, detail:'Confirm employment history', tone:'#dcecff', ink:'#235699'},
];

export function Paper({index}:{index:number}) {
  return <div className="paper">
    <div className="brandline"><Layers/> Forma Studio <small>BENGALURU, IN</small></div>
    <strong>{samples[index].title}</strong>
    {index===0 ? <>
      <div className="billing"><div><small>BILLED TO</small>Harbor &amp; Co.</div><div><small>INVOICE NO.</small>INV-0248</div><div><small>ISSUED</small>08 Jun 2026</div></div>
      <table><thead><tr><th>Description</th><th>Qty</th><th>Amount</th></tr></thead>
        <tbody><tr><td>Brand identity</td><td>1</td><td>₹24,000</td></tr><tr><td>Website design</td><td>1</td><td>₹18,000</td></tr><tr><td>Social media kit</td><td>2</td><td>₹6,000</td></tr></tbody>
      </table>
      <div className="sum">Total due <b>₹48,000</b></div>
      <p>Payment due by 22 June 2026.</p>
    </> : <div className="letter"><p>8 June 2026</p>{[
      [],
      ['Dear Anika,','We are pleased to offer you the position of Visual Designer at Forma Studio in Bengaluru, starting 1 July 2026. You will report to the Creative Director.','Your annual gross salary will be ₹8,40,000. Please confirm your acceptance in writing by 15 June 2026.'],
      ['Forma Studio and Harbor & Co. agree to the following terms.','Scope — Forma Studio will deliver a logo, colour palette and brand guide by 30 June 2026. The fee includes two rounds of revisions.','Payment — Harbor & Co. will pay ₹12,000 on signing and ₹12,000 on final delivery. Both parties must approve additional work in writing.'],
      ['To whom it may concern,','This letter confirms that Riya Rao worked full time as a Graphic Designer at Forma Studio from 1 April 2023 to 31 May 2026.','Riya developed brand identities, prepared artwork for print and coordinated design reviews with clients. We wish her success in her next role.']
    ][index].map(line=><p key={line}>{line}</p>)}</div>}
    <div className="signature">Mira Shah</div>
  </div>;
}

export function Examples(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [index,setIndex]=useState(0);
  return <section className="frame examples" id="examples">
    <div className="exhead"><h2>Popular documents</h2><Link href="/templates">All templates <ArrowRight size={16}/></Link></div>
    <div className="choices">{samples.map(({title,detail,icon:Icon,tone,ink},i)=>
      <button key={title} onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
        <span style={{background:tone,color:ink}}><Icon size={24}/></span><ArrowUpRight size={19}/>
        <b>{title}</b>{detail}
      </button>)}</div>
    <dialog ref={dialog} aria-label="Example document">
      <div>Sample preview <button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button></div>
      <Paper index={index}/>
      <Link href={'/templates?search='+encodeURIComponent(index === 2 ? 'Agreement' : samples[index].title)} onClick={()=>dialog.current?.close()}>Browse related templates <ArrowRight size={16}/></Link>
    </dialog>
  </section>
}
