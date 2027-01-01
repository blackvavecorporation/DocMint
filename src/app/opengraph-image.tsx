import { ImageResponse } from 'next/og';

export const alt = 'DocMint business document studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div style={{display:'flex',flexDirection:'column',padding:86,width:'100%',height:'100%',background:'linear-gradient(110deg,#fbfaf2,#c8efdf)',color:'#112f2d'}}>
      <div style={{fontSize:48,color:'#00755f',marginBottom:70}}>DocMint</div>
      <div style={{fontSize:91,letterSpacing:-5}}>Business documents,</div>
      <div style={{fontSize:91,color:'#00755f',letterSpacing:-5}}>made simple.</div>
    </div>, size);
}
