"use client";

import { useMemo, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { Search, ArrowLeft, Copy, Download, Wrench, Sparkles, FileText, Image as ImageIcon, Code2, Calculator, Check } from "lucide-react";

type Tool = { id: string; name: string; category: string; description: string; icon: string };
const tools: Tool[] = [
  {id:"word-counter",name:"Word Counter",category:"Text",description:"Count words, characters, sentences and paragraphs.",icon:"Aa"},
  {id:"case-converter",name:"Case Converter",category:"Text",description:"Convert text to upper, lower, title or sentence case.",icon:"Aa"},
  {id:"remove-duplicates",name:"Remove Duplicate Lines",category:"Text",description:"Keep only unique lines in your text.",icon:"≡"},
  {id:"sort-lines",name:"Sort Lines",category:"Text",description:"Sort lines alphabetically, ascending or descending.",icon:"↕"},
  {id:"reverse-text",name:"Reverse Text",category:"Text",description:"Reverse characters in a text string.",icon:"↔"},
  {id:"slug-generator",name:"Slug Generator",category:"Text",description:"Create clean URL slugs from titles.",icon:"/"},
  {id:"url-encode",name:"URL Encoder",category:"Text",description:"Encode text for safe use in URLs.",icon:"%"},
  {id:"url-decode",name:"URL Decoder",category:"Text",description:"Decode URL-encoded text.",icon:"%"},
  {id:"base64-encode",name:"Base64 Encoder",category:"Text",description:"Encode text to Base64.",icon:"64"},
  {id:"base64-decode",name:"Base64 Decoder",category:"Text",description:"Decode Base64 text.",icon:"64"},
  {id:"json-formatter",name:"JSON Formatter",category:"Developer",description:"Validate and pretty-print JSON data.",icon:"{}"},
  {id:"json-minifier",name:"JSON Minifier",category:"Developer",description:"Remove whitespace from JSON.",icon:"{}"},
  {id:"json-validator",name:"JSON Validator",category:"Developer",description:"Check whether JSON is valid.",icon:"✓"},
  {id:"uuid-generator",name:"UUID Generator",category:"Developer",description:"Generate random UUID identifiers.",icon:"#"},
  {id:"sha256",name:"SHA-256 Hash",category:"Developer",description:"Create a SHA-256 hash in your browser.",icon:"#"},
  {id:"html-escape",name:"HTML Escape",category:"Developer",description:"Escape special HTML characters.",icon:"<>"},
  {id:"css-minifier",name:"CSS Minifier",category:"Developer",description:"Minify CSS by removing comments and whitespace.",icon:"{}"},
  {id:"percentage",name:"Percentage Calculator",category:"Calculators",description:"Calculate a percentage of a number.",icon:"%"},
  {id:"discount",name:"Discount Calculator",category:"Calculators",description:"Calculate sale price and savings.",icon:"$"},
  {id:"tip",name:"Tip Calculator",category:"Calculators",description:"Calculate tip amount and total bill.",icon:"$"},
  {id:"unit-converter",name:"Length Converter",category:"Calculators",description:"Convert between millimetres, centimetres, metres, kilometres, inches and feet.",icon:"↔"},
  {id:"image-compressor",name:"Image Compressor",category:"Images",description:"Compress JPG, PNG and WebP images locally.",icon:"▧"},
  {id:"image-resizer",name:"Image Resizer",category:"Images",description:"Resize an image using your browser.",icon:"□"},
  {id:"image-converter",name:"Image Format Converter",category:"Images",description:"Convert images to PNG, JPEG or WebP.",icon:"▧"},
  {id:"image-color",name:"Image Color Picker",category:"Images",description:"Pick a pixel color from an uploaded image.",icon:"◉"},
{id:"pdf-merger",name:"PDF Merger",category:"PDF",description:"Combine multiple PDF files into one.",icon:"PDF"},
{id:"pdf-splitter",name:"PDF Splitter",category:"PDF",description:"Extract selected pages from a PDF.",icon:"PDF"},
{id:"pdf-editor",name:"PDF Editor",category:"PDF",description:"Add text to your PDF documents.",icon:"PDF"},
{id:"image-to-pdf",name:"Image to PDF",category:"PDF",description:"Convert images into a PDF document.",icon:"IMG"},
{id:"qr-generator",name:"QR Code Generator",category:"Developer",description:"Create QR codes from text or URLs.",icon:"QR"}
];
const categories = ["All","Text","Developer","Calculators","Images","PDF"];

function saveText(text: string, filename = "nexatools-output.txt") {
  const blob = new Blob([text], {type:"text/plain;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
function imageToCanvas(file: File): Promise<{canvas:HTMLCanvasElement;url:string}> {
  return new Promise((resolve,reject)=>{
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { const canvas=document.createElement("canvas"); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight; const ctx=canvas.getContext("2d"); if(!ctx){reject(new Error("Canvas is unavailable"));return;} ctx.drawImage(img,0,0); resolve({canvas,url}); };
    img.onerror=()=>reject(new Error("Could not read this image")); img.src=url;
  });
}
function ToolRunner({tool}:{tool:Tool}) {
  const [input,setInput]=useState("");
  const [output,setOutput]=useState("");
  const [message,setMessage]=useState("");
  const [file,setFile]=useState<File|null>(null);
  const [quality,setQuality]=useState("0.75");
  const [width,setWidth]=useState("800");
  const [height,setHeight]=useState("600");
  const [unitFrom,setUnitFrom]=useState("m");
  const [unitTo,setUnitTo]=useState("ft");
  const [a,setA]=useState("100");
  const [b,setB]=useState("10");
  const [format,setFormat]=useState("image/webp");
  const [preview,setPreview]=useState("");
  const [pixelColor,setPixelColor]=useState("");
  const [copied,setCopied]=useState(false);

  const run = async () => {
    setMessage(""); setOutput("");
    try {
      let result = "";
      switch(tool.id) {
        case "word-counter": {
          const words=input.trim()?input.trim().split(/\s+/).length:0;
          const sentences=(input.match(/[.!?]+(?=\s|$)/g)||[]).length;
          const paragraphs=input.trim()?input.trim().split(/\n\s*\n/).length:0;
          result=`Words: ${words}\nCharacters: ${input.length}\nCharacters (without spaces): ${input.replace(/\s/g,"").length}\nSentences: ${sentences}\nParagraphs: ${paragraphs}\nReading time: ${Math.max(1,Math.ceil(words/200))} min`;
          break;
        }
        case "case-converter": result=input.toUpperCase() + "\n\n--- lower case ---\n"+input.toLowerCase()+"\n\n--- title case ---\n"+input.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())+"\n\n--- sentence case ---\n"+input.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase()); break;
        case "remove-duplicates": result=[...new Set(input.split(/\r?\n/))].join("\n"); break;
        case "sort-lines": result=input.split(/\r?\n/).sort((x,y)=>x.localeCompare(y,undefined,{numeric:true,sensitivity:"base"})).join("\n"); break;
        case "reverse-text": result=Array.from(input).reverse().join(""); break;
        case "slug-generator": result=input.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); break;
        case "url-encode": result=encodeURIComponent(input); break;
        case "url-decode": result=decodeURIComponent(input); break;
        case "base64-encode": result=btoa(unescape(encodeURIComponent(input))); break;
        case "base64-decode": result=decodeURIComponent(escape(atob(input.trim()))); break;
        case "json-formatter": result=JSON.stringify(JSON.parse(input),null,2); break;
        case "json-minifier": result=JSON.stringify(JSON.parse(input)); break;
        case "json-validator": JSON.parse(input); result="Valid JSON ✓"; break;
        case "uuid-generator": result=Array.from({length:10},()=>crypto.randomUUID()).join("\n"); break;
        case "sha256": { const data=new TextEncoder().encode(input); const hash=await crypto.subtle.digest("SHA-256",data); result=Array.from(new Uint8Array(hash)).map(v=>v.toString(16).padStart(2,"0")).join(""); break; }
        case "html-escape": result=input.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); break;
        case "css-minifier": result=input.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{}:;,])\s*/g,"$1").replace(/;}/g,"}").trim(); break;
        case "percentage": result=`${b}% of ${a} = ${(Number(a)*Number(b)/100).toLocaleString(undefined,{maximumFractionDigits:6})}`; break;
        case "discount": {const price=Number(a),pct=Number(b),saving=price*pct/100; result=`Original price: ${price.toFixed(2)}\nDiscount: ${saving.toFixed(2)}\nFinal price: ${(price-saving).toFixed(2)}`;break;}
        case "tip": {const bill=Number(a),pct=Number(b),tip=bill*pct/100; result=`Tip: ${tip.toFixed(2)}\nTotal: ${(bill+tip).toFixed(2)}\nPer person (2 people): ${((bill+tip)/2).toFixed(2)}`;break;}
        case "unit-converter": {const factors:Record<string,number>={mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048}; result=`${a} ${unitFrom} = ${(Number(a)*factors[unitFrom]/factors[unitTo]).toLocaleString(undefined,{maximumFractionDigits:8})} ${unitTo}`;break;}
        default: result="";
      }
      setOutput(result);
      if(tool.id==="json-validator") setMessage("Your JSON is valid.");
    } catch(e) { setMessage(e instanceof Error?e.message:"Something went wrong. Check your input."); }
  };

  const processImage = async () => {
    if(!file){setMessage("Choose an image first.");return;}
    try {
      const {canvas,url}=await imageToCanvas(file);
      let w=canvas.width,h=canvas.height;
      if(tool.id==="image-resizer"){w=Math.max(1,Number(width)||1);h=Math.max(1,Number(height)||1);}
      if(tool.id==="image-compressor" || tool.id==="image-converter" || tool.id==="image-resizer"){
        const out=document.createElement("canvas"); out.width=w;out.height=h;
        const ctx=out.getContext("2d"); if(!ctx) throw new Error("Canvas unavailable");
        if(format==="image/jpeg"){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,w,h);}
        ctx.drawImage(canvas,0,0,w,h);
        const mime=tool.id==="image-compressor"?(file.type==="image/png"?"image/png":"image/jpeg"):tool.id==="image-resizer"?file.type:format;
        const blob:Blob=await new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(new Error("Could not export image")),mime,Number(quality)));
        const outUrl=URL.createObjectURL(blob);setPreview(outUrl);
        const ext=mime.split("/")[1]||"png"; const a=document.createElement("a");a.href=outUrl;a.download=`nexatools-${tool.id}.${ext}`;a.click();
        setMessage(`Done. Output size: ${(blob.size/1024).toFixed(1)} KB. Original: ${(file.size/1024).toFixed(1)} KB.`);
      } else {
        const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas unavailable");
        const x=Math.floor(canvas.width/2),y=Math.floor(canvas.height/2);
        const d=ctx.getImageData(x,y,1,1).data; const hex="#"+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,"0")).join("");
        setPixelColor(hex);setOutput(`Center pixel: ${hex}\nRGB: ${d[0]}, ${d[1]}, ${d[2]}`);
      }
      URL.revokeObjectURL(url);
    } catch(e){setMessage(e instanceof Error?e.message:"Image processing failed.");}
  };

  const isImage=tool.category==="Images";
  const isCalc=tool.category==="Calculators";
  const needsInput=!isImage && !isCalc;
  const calcLabel=tool.id==="percentage"?"Number":tool.id==="discount"?"Original price":tool.id==="tip"?"Bill amount":"Value";
  return <div className="tool-panel">
    <h1>{tool.name}</h1><p>{tool.description} Your data is processed in your browser for this tool.</p>
    {needsInput && <>
      <label className="label" htmlFor="tool-input">Input</label>
      <textarea id="tool-input" className="field" value={input} onChange={e=>setInput(e.target.value)} placeholder="Type or paste your content here..." />
      <div className="actions"><button className="btn" onClick={run}>Run tool</button><button className="btn secondary" onClick={()=>{setInput("");setOutput("");setMessage("");}}>Clear</button></div>
    </>}
    {isCalc && <>
      <label className="label">{calcLabel}</label><input className="field" type="number" value={a} onChange={e=>setA(e.target.value)}/>
      <label className="label">{tool.id==="unit-converter"?"From unit":"Percentage / rate"}</label>
      {tool.id==="unit-converter"?<select className="field" value={unitFrom} onChange={e=>setUnitFrom(e.target.value)}>{["mm","cm","m","km","in","ft"].map(x=><option key={x}>{x}</option>)}</select>:<input className="field" type="number" value={b} onChange={e=>setB(e.target.value)}/>}
      {tool.id==="unit-converter" && <><label className="label">To unit</label><select className="field" value={unitTo} onChange={e=>setUnitTo(e.target.value)}>{["mm","cm","m","km","in","ft"].map(x=><option key={x}>{x}</option>)}</select></>}
      <div className="actions"><button className="btn" onClick={run}>Calculate</button></div>
    </>}
    {isImage && <>
      <label className="label">Choose an image</label><input className="field" type="file" accept="image/*" onChange={e=>{setFile(e.target.files?.[0]||null);setMessage("");}}/>
      {tool.id!=="image-color" && <>
        {tool.id==="image-resizer" && <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}><div><label className="label">Width (px)</label><input className="field" type="number" value={width} onChange={e=>setWidth(e.target.value)}/></div><div><label className="label">Height (px)</label><input className="field" type="number" value={height} onChange={e=>setHeight(e.target.value)}/></div></div>}
        <label className="label">Output format / quality</label>
        {tool.id==="image-converter"?<select className="field" value={format} onChange={e=>setFormat(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select>:<input className="field" type="range" min="0.2" max="1" step="0.05" value={quality} onChange={e=>setQuality(e.target.value)}/>}
      </>}
      <div className="actions"><button className="btn" onClick={processImage}>{tool.id==="image-color"?"Pick center pixel":"Process and download"}</button></div>
      {preview && <img src={preview} alt="Processed preview" style={{maxWidth:"100%",maxHeight:280,marginTop:15,borderRadius:10}}/>}
    </>}
    {output && <><label className="label">Result</label><div className="output">{output}</div><div className="actions"><button className="btn secondary" onClick={()=>{navigator.clipboard.writeText(output);setCopied(true);setTimeout(()=>setCopied(false),1500);}}>{copied?<Check size={15}/>:<Copy size={15}/>} {copied?"Copied":"Copy result"}</button><button className="btn secondary" onClick={()=>saveText(output,`${tool.id}-result.txt`)}><Download size={15}/> Download</button></div></>}
    {message && <div className={message.includes("valid")||message.includes("Done")?"output":"notice"}>{message}</div>}
    {tool.id==="image-color" && pixelColor && <div className="stats"><div className="stat"><strong>{pixelColor}</strong><small>Center pixel</small></div><div style={{width:55,height:55,borderRadius:10,background:pixelColor,border:"1px solid #ddd"}}/></div>}
    <div className="notice">Privacy note: this tool runs locally in your browser. Avoid using public or shared devices for sensitive files.</div>
  </div>;
}

function AdvancedToolRunner({tool}:{tool:Tool}) {
  const [files,setFiles] = useState<File[]>([]);
  const [message,setMessage] = useState("");
  const [text,setText] = useState("");
  const [pages,setPages] = useState("1");
  const [qr,setQr] = useState("");
  const [preview,setPreview] = useState("");

  const download = (bytes:Uint8Array, filename:string, type="application/pdf") => {
    const blob = new Blob([new Uint8Array(bytes).buffer],{type});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url;
    a.download=filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const run = async () => {
    setMessage("");
    try {
      if(tool.id==="qr-generator") {
        if(!qr.trim()) throw new Error("Enter text or a website URL first.");
        const url = await QRCode.toDataURL(qr,{width:800,margin:2});
        setPreview(url);
        setMessage("QR code created successfully.");
        return;
      }

      if(tool.id==="image-to-pdf") {
        if(!files.length) throw new Error("Choose at least one JPG or PNG image.");
        const pdf = await PDFDocument.create();
        for(const file of files) {
          const bytes = await file.arrayBuffer();
          let image;
          if(file.type==="image/jpeg") image=await pdf.embedJpg(bytes);
          else if(file.type==="image/png") image=await pdf.embedPng(bytes);
          else throw new Error("Please use JPG or PNG images.");
          const page=pdf.addPage([595,842]);
          const scale=Math.min(555/image.width,802/image.height);
          const w=image.width*scale;
          const h=image.height*scale;
          page.drawImage(image,{x:(595-w)/2,y:(842-h)/2,width:w,height:h});
        }
        download(await pdf.save(),"nexatools-images.pdf");
        setMessage("Your PDF has been created.");
        return;
      }

      if(!files.length) throw new Error("Choose PDF file(s) first.");

      if(tool.id==="pdf-merger") {
        if(files.length<2) throw new Error("Choose at least two PDF files.");
        const merged=await PDFDocument.create();
        for(const file of files) {
          const source=await PDFDocument.load(await file.arrayBuffer());
          const copied=await merged.copyPages(source,source.getPageIndices());
          copied.forEach(page=>merged.addPage(page));
        }
        download(await merged.save(),"nexatools-merged.pdf");
        setMessage("PDF files merged successfully.");
        return;
      }

      const source=await PDFDocument.load(await files[0].arrayBuffer());

      if(tool.id==="pdf-splitter") {
        const indexes=new Set<number>();
        pages.split(",").forEach(part=>{
          const range=part.trim().split("-");
          const start=Number(range[0]);
          const end=range.length>1?Number(range[1]):start;
          if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start||end>source.getPageCount()) {
            throw new Error("Invalid page range. Example: 1,3-5");
          }
          for(let i=start;i<=end;i++) indexes.add(i-1);
        });
        if(!indexes.size) throw new Error("Enter page numbers to extract.");
        const result=await PDFDocument.create();
        const copied=await result.copyPages(source,[...indexes].sort((a,b)=>a-b));
        copied.forEach(page=>result.addPage(page));
        download(await result.save(),"nexatools-split.pdf");
        setMessage("Selected pages extracted successfully.");
        return;
      }

      if(tool.id==="pdf-editor") {
        if(!text.trim()) throw new Error("Enter the text you want to add.");
        const page=source.getPage(0);
        const font=await source.embedFont(StandardFonts.Helvetica);
        page.drawText(text,{x:50,y:page.getHeight()-80,size:16,font,color:rgb(0.1,0.1,0.1),maxWidth:page.getWidth()-100});
        download(await source.save(),"nexatools-edited.pdf");
        setMessage("Text added to the first PDF page.");
      }
    } catch(e) {
      setMessage(e instanceof Error?e.message:"Something went wrong. Check your files.");
    }
  };

  const isQr=tool.id==="qr-generator";
  const isSplit=tool.id==="pdf-splitter";
  const isEditor=tool.id==="pdf-editor";

  return <div className="tool-panel">
    <h1>{tool.name}</h1>
    <p>{tool.description} Files are processed in your browser.</p>

    {isQr ? <>
      <label className="label">Text or website URL</label>
      <input className="field" value={qr} onChange={e=>setQr(e.target.value)} placeholder="https://example.com"/>
    </> : <>
      <label className="label">{tool.id==="image-to-pdf"?"Choose JPG or PNG images":"Choose PDF file(s)"}</label>
      <input className="field" type="file" accept={tool.id==="image-to-pdf"?"image/jpeg,image/png":"application/pdf"} multiple={tool.id==="pdf-merger"||tool.id==="image-to-pdf"} onChange={e=>{setFiles(Array.from(e.target.files||[]));setMessage("");}}/>
      {files.length>0 && <div className="output">{files.map(f=>f.name).join("\n")}</div>}
    </>}

    {isSplit && <>
      <label className="label">Pages to extract</label>
      <input className="field" value={pages} onChange={e=>setPages(e.target.value)} placeholder="Example: 1,3-5"/>
      <p>Use page numbers separated by commas or ranges.</p>
    </>}

    {isEditor && <>
      <label className="label">Text to add to first page</label>
      <textarea className="field" value={text} onChange={e=>setText(e.target.value)} placeholder="Enter text to add to your PDF"/>
    </>}

    <div className="actions">
      <button className="btn" onClick={run}> {isQr?"Generate QR Code":isSplit?"Split PDF":isEditor?"Add Text and Download":"Process and Download"} </button>
    </div>

    {preview && <div style={{marginTop:18}}>
      <img src={preview} alt="Generated QR code" style={{width:220,maxWidth:"100%"}}/>
      <div className="actions">
        <button className="btn secondary" onClick={()=>{
          const a=document.createElement("a");
          a.href=preview;
          a.download="nexatools-qr.png";
          a.click();
        }}>Download QR Code</button>
      </div>
    </div>}

    {message && <div className="output">{message}</div>}
    <div className="notice">Your files are processed locally in your browser. PDF Editor currently adds new text to the first page; it does not edit existing PDF text.</div>
  </div>;
}

export default function Home() {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("All");
  const [active,setActive]=useState<Tool|null>(null);
  const filtered=useMemo(()=>tools.filter(t=>(category==="All"||t.category===category)&&(`${t.name} ${t.description} ${t.category}`).toLowerCase().includes(query.toLowerCase())),[category,query]);
  const countBy=(c:string)=>tools.filter(t=>t.category===c).length;
  return <main>
    <header className="header"><div className="container header-inner"><a href="#" className="logo">Nexa<span>Tools</span></a><nav className="nav"><a href="#tools">All tools</a><a href="#about">About</a><a href="mailto:hello@example.com">Contact</a></nav><span className="eyebrow">30 free tools</span></div></header>
    {!active ? <>
      <section className="hero"><div className="container"><span className="eyebrow"><Sparkles size={13}/> Simple tools for everyday work</span><h1>Get things done.<br/><span style={{color:"#536dfe"}}>Without the hassle.</span></h1><p>Fast, free online tools for text, images, calculations and development. No account needed.</p><div className="search"><Search size={18} className="search-icon"/><input aria-label="Search tools" placeholder="Search 30 free tools..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div></section>
      <section className="section container" id="tools"><div className="section-head"><div><h2>Explore tools</h2><div className="muted">Choose a tool and get started instantly.</div></div><div className="muted">{filtered.length} tools available</div></div>
        <div className="pills">{categories.map(c=><button key={c} className={`pill ${category===c?"active":""}`} onClick={()=>setCategory(c)}>{c}{c!=="All"?` (${countBy(c)})`:""}</button>)}</div>
        <div className="grid">{filtered.length?filtered.map(t=><button className="tool-card" key={t.id} onClick={()=>{setActive(t);window.scrollTo(0,0);}}><span className="tool-icon">{t.icon}</span><strong>{t.name}</strong><small>{t.description}</small></button>):<div className="empty">No tools match that search. Try another keyword.</div>}</div>
      </section>
      <section className="section container" id="about"><div className="tool-panel"><h2>Simple by design. Useful by default.</h2><p style={{marginTop:10}}>NexaTools brings everyday utilities together in one place. Many tools process your content directly in your browser, helping reduce unnecessary uploads.</p><div className="stats"><div className="stat"><strong>25</strong><small>Useful tools</small></div><div className="stat"><strong>4</strong><small>Categories</small></div><div className="stat"><strong>0</strong><small>Accounts required</small></div></div></div></section>
    </>:<section className="tool-page container"><button className="back" onClick={()=>{setActive(null);window.scrollTo(0,0);}}><ArrowLeft size={15} style={{verticalAlign:"middle"}}/> Back to all tools</button>{["pdf-merger","pdf-splitter","pdf-editor","image-to-pdf","qr-generator"].includes(active.id)
  ? <AdvancedToolRunner key={active.id} tool={active}/>
  : <ToolRunner key={active.id} tool={active}/>}
      </section>}
    <footer className="footer"><div className="container" style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><span>© {new Date().getFullYear()} NexaTools. All rights reserved.</span><span>Built for speed and simplicity.</span></div></footer>
  </main>;
}
