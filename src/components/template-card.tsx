'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowRight, Eye, X } from 'lucide-react';
import { samples } from './template-samples';
import './template-card.css';

interface Props {
  template: { id:string; name:string; description?:string; thumbnail?:string; isPremium?:boolean; visibility?:string };
  category:string;
  href:string;
  instant?:boolean;
}

function Sheet({template,category}:Pick<Props,'template'|'category'>) {
  const {name,description,thumbnail,id}=template;
  const [failed,setFailed]=useState(false);
  const sample=Object.hasOwn(samples,name) ? samples[name] : undefined;
  if(thumbnail && !id.startsWith('sample-') && !failed) {
    return <Image src={thumbnail} alt={name} fill unoptimized className="object-contain" onError={()=>setFailed(true)}/>;
  }
  const {format,heading,intro,body,rows}=sample ?? {
    format:'brief',heading:name,intro:description || category,body:'Open this template to review its fields and layout.'
  };
  const cover=name==='Cover Letter';
  const company=cover || format==='resume' ? 'Anika Rao' : name==='Medical Certificate' ? 'Example Clinic' : name==='Bonafide Certificate' ? 'Alder College' : 'Alder Studio';
  const recipient=cover ? 'Hiring Team' : name==='Experience Letter' ? '' : 'Anika';
  const variant = name==='Promotion Letter' ? 'promotion' : name==='Professional Letterhead' ? 'stationery' : name==='Appointment Letter' ? 'appointment' : '';
  return <div className={'specimen '+format+' '+variant}>
    <div className="mast"><i/>{company}<small>BENGALURU &nbsp; / &nbsp; IN</small></div>
    <section>
      <small>{format==='resume'?'PRODUCT DESIGNER':format==='campaign'?'STUDIO NOTES':format==='certificate'?'SAMPLE COPY':'08 JUNE 2026'}</small>
      <h4>{heading}</h4>
      {format==='letter' && <p>{recipient ? 'Dear '+recipient+',' : 'To whom it may concern,'}</p>}
      {format==='certificate' && <p>This certifies that</p>}
      {format==='brief' && sample && <b>01 &nbsp; Overview</b>}
      <p className="opening">{intro}</p>
      {rows && <table><tbody>{rows.map(row=><tr key={row[0]}>{row.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody></table>}
      {format==='brief' && sample && <b>02 &nbsp; Details</b>}
      {format==='resume' && <b>Experience &nbsp; / &nbsp; 2022–2026</b>}
      <p>{body}</p>
      {format==='resume' && <><b>Skills</b><p>Prototyping, user research, Figma</p></>}
      {format==='letter' && <p>Kind regards,</p>}
      {sample && !['resume','campaign'].includes(format) && <div className="sign">{name==='Medical Certificate'?'Practitioner signature':cover?'Anika Rao':'Mira Shah'}</div>}
    </section>
    <div className="folio">{company} &nbsp; · &nbsp; Sample document <span>01</span></div>
  </div>;
}

export function TemplateCard({template,category,href,instant}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const [sample, setSample] = useState('');
  const [pending, setPending] = useState(false);
  async function open() {
    dialog.current?.showModal();
    if (sample || pending || template.isPremium || (!instant && template.visibility !== 'PUBLIC')) return;
    setPending(true);
    try {
      const response = await fetch('/api/instant/sample', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ templateId: template.id, format: 'pdf', variables: {} }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) return;
      const result = await response.json();
      if (result.data?.isSample && typeof result.data.html === 'string') setSample(result.data.html);
    } catch {
      // Keep the labelled illustrative sheet if the renderer is unavailable.
    } finally {
      setPending(false);
    }
  }
  const useLink=<Link href={href} onClick={()=>dialog.current?.close()}>Use template <ArrowRight size={14}/></Link>;
  const price=template.isPremium?'Premium':instant || template.visibility==='PUBLIC'?'₹9 instant':template.visibility==='ORGANIZATION'?'Team':'Private';
  return <article className="catalog-card">
    <button className="mini" aria-label={'Preview '+template.name} onClick={open}>
      <div className="sheet-holder" aria-hidden="true"><Sheet template={template} category={category}/></div>
    </button>
    <div className="catalog-info">
      <div className="meta">{category}<span className={template.isPremium?'paid':''}>{price}</span></div>
      <h3>{template.name}</h3>
      <p>{template.description}</p>
      <div className="doc-actions"><button onClick={open}><Eye size={15}/>Preview</button>{useLink}</div>
    </div>
    <dialog ref={dialog} className="reader" aria-label={template.name+' preview'}>
      <div className="reader-head"><strong>{template.name}</strong><button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button></div>
      {sample ? <iframe title={template.name + ' export preview'} sandbox="" referrerPolicy="no-referrer"
        className="mx-auto my-3 w-full max-w-[820px] flex-1 bg-white"
        srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">${sample}`} /> :
      <div className="reader-pages"><div className="sheet-holder"><Sheet template={template} category={category}/></div></div>}
      <div className="doc-actions"><span>{pending ? 'Loading export preview...' : sample ? 'Watermarked export preview' : 'Example layout - final formatting may vary'}</span>{useLink}</div>
    </dialog>
  </article>;
}
