'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Check, ChevronLeft, ChevronRight, Download, Heart, ImagePlus, Pencil, RotateCcw, Search, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const classmates = [
  { name: '王小晴', no: '01', color: '#F49A8E' }, { name: '李承恩', no: '02', color: '#78B7A4' },
  { name: '林語彤', no: '03', color: '#8F9BD4' }, { name: '張宇辰', no: '04', color: '#E2A65D' },
  { name: '陳品妤', no: '05', color: '#D47EAA' }, { name: '黃冠廷', no: '06', color: '#6EAFCC' },
  { name: '吳思妍', no: '07', color: '#AA8BC4' }, { name: '劉柏翰', no: '08', color: '#76A96C' },
];
const themes = [
  { id: 'sunny', name: '暖陽橘', bg: '#FFF7EA', ink: '#49372D', accent: '#F2875D', mark: '☀' },
  { id: 'forest', name: '森林綠', bg: '#EEF7F1', ink: '#253D34', accent: '#4E8B70', mark: '✦' },
  { id: 'sky', name: '晴空藍', bg: '#EFF7FC', ink: '#283A48', accent: '#5C9BC3', mark: '☁' },
  { id: 'berry', name: '莓果粉', bg: '#FFF1F5', ink: '#4A2E3B', accent: '#C96D91', mark: '♥' },
];
const prompts = ['謝謝你總是在我需要時幫助我。', '和你一起學習，讓每天都變得更有趣！', '你的一句鼓勵，讓我更有勇氣。'];

type ToolRegistry = { registerTool: (tool: object, options?: { signal?: AbortSignal }) => void | Promise<void> };

export default function Home() {
  const [step, setStep] = useState(1); const [selected, setSelected] = useState(classmates[0]); const [theme, setTheme] = useState(themes[0]);
  const [message, setMessage] = useState('謝謝你總是耐心地教我不會的題目，也會在我緊張時替我加油。和你同班真的很開心！');
  const [from, setFrom] = useState('你的同學'); const [title, setTitle] = useState('謝謝有你'); const [search, setSearch] = useState('');
  const [image, setImage] = useState<string | null>(null); const [imageScale, setImageScale] = useState(100); const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null); const filtered = useMemo(() => classmates.filter((c) => c.name.includes(search) || c.no.includes(search)), [search]);
  useEffect(() => {
    const registry = (document as Document & { modelContext?: ToolRegistry }).modelContext;
    if (!registry?.registerTool) return;
    const lifecycle = new AbortController();
    void Promise.resolve(registry.registerTool({
      name: 'prepare_thank_you_card', title: '準備感謝卡',
      description: '選擇同學並填入感謝文字，更新畫面中的感謝卡草稿。',
      inputSchema: { type: 'object', properties: { recipient: { type: 'string' }, message: { type: 'string', minLength: 1, maxLength: 120 }, sender: { type: 'string', maxLength: 12 } }, required: ['recipient', 'message'], additionalProperties: false },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute(input: unknown) {
        const value = input as { recipient?: string; message?: string; sender?: string };
        const person = classmates.find((c) => c.name === value.recipient);
        if (!person || !value.message?.trim() || value.message.length > 120) throw new Error('請提供班級名單中的同學姓名，以及 1 到 120 字的感謝內容。');
        setSelected(person); setMessage(value.message.trim()); if (value.sender) setFrom(value.sender.slice(0, 12)); setStep(2);
        return { status: 'draft_ready', recipient: person.name };
      },
    }, { signal: lifecycle.signal })).catch(() => undefined);
    return () => lifecycle.abort();
  }, []);
  const download = async () => { if (!cardRef.current) return; setDownloading(true); try { const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true }); const link = document.createElement('a'); link.download = `給${selected.name}的感謝卡.png`; link.href = dataUrl; link.click(); } finally { setDownloading(false); } };
  const upload = (file?: File) => { if (!file) return; const reader = new FileReader(); reader.onload = () => setImage(String(reader.result)); reader.readAsDataURL(file); };

  return <main className="min-h-screen bg-[#f6f0e7] text-[#352f2b]">
    <header className="border-b border-[#e7ded1] bg-[#fffaf3]/90 px-5 py-4 backdrop-blur sm:px-8"><div className="mx-auto flex max-w-[1440px] items-center justify-between">
      <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e86f51] text-white shadow-sm"><Heart className="h-5 w-5" fill="currentColor" /></span><div><p className="font-display text-xl font-bold tracking-tight">感謝小卡</p><p className="text-xs text-[#81756c]">把謝意，好好說出來</p></div></div>
      <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#75695f] shadow-sm sm:flex"><Users className="h-4 w-4 text-[#e86f51]" /> 六年一班・溫暖進行中</div>
    </div></header>
    <div className="mx-auto grid max-w-[1440px] gap-0 lg:grid-cols-[430px_1fr]">
      <section className="border-[#e7ded1] bg-[#fffaf3] p-5 sm:p-7 lg:min-h-[calc(100vh-73px)] lg:border-r">
        <div className="mb-7 flex items-center justify-between">{[['1','選同學'],['2','做卡片'],['3','完成']].map(([n,label], i) => <div key={n} className="flex items-center"><button onClick={() => step > Number(n) && setStep(Number(n))} className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold transition ${step >= Number(n) ? 'bg-[#e86f51] text-white' : 'bg-[#eadfd2] text-[#9c8e82]'}`}>{step > Number(n) ? <Check className="h-4 w-4"/> : n}</button><span className={`ml-2 hidden text-xs font-semibold sm:block ${step >= Number(n) ? 'text-[#4a4039]' : 'text-[#aa9d92]'}`}>{label}</span>{i < 2 && <span className="mx-3 h-px w-8 bg-[#dfd3c6] sm:w-10"/>}</div>)}</div>
        {step === 1 && <div className="animate-in fade-in slide-in-from-bottom-2"><p className="eyebrow">STEP 01</p><h1 className="section-title">你想謝謝誰？</h1><p className="section-copy">選一位同學，為他做一張專屬感謝卡。</p>
          <div className="relative mt-6"><Search className="absolute left-3 top-3 h-4 w-4 text-[#9b8d82]"/><Input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="搜尋姓名或座號" className="h-11 rounded-xl border-[#ded2c4] bg-white pl-10" /></div>
          <div className="mt-4 grid grid-cols-2 gap-3">{filtered.map((c)=><button key={c.no} onClick={()=>setSelected(c)} className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md ${selected.no===c.no?'border-[#e86f51] bg-[#fff3ed] ring-2 ring-[#e86f51]/10':'border-[#e4d9cc] bg-white'}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold text-white" style={{background:c.color}}>{c.name.slice(-1)}</span><span><b className="block text-sm">{c.name}</b><small className="text-[#93867c]">{c.no} 號</small></span>{selected.no===c.no&&<Check className="ml-auto h-4 w-4 text-[#e86f51]"/>}</button>)}</div>
          <Button onClick={()=>setStep(2)} className="mt-6 h-12 w-full rounded-xl bg-[#e86f51] text-base hover:bg-[#d95f43]">開始做卡片 <ChevronRight className="ml-1 h-4 w-4"/></Button></div>}
        {step === 2 && <div className="animate-in fade-in slide-in-from-bottom-2"><p className="eyebrow">STEP 02</p><h1 className="section-title">把心意放進卡片</h1><p className="section-copy">每個調整都會即時出現在右邊。</p>
          <div className="editor-block"><label className="editor-label">卡片風格</label><div className="grid grid-cols-4 gap-2">{themes.map((t)=><button key={t.id} aria-label={t.name} onClick={()=>setTheme(t)} className={`rounded-xl border p-2 transition ${theme.id===t.id?'border-[#e86f51] ring-2 ring-[#e86f51]/15':'border-[#e2d7ca]'}`}><span className="block h-8 rounded-lg" style={{background:t.bg,border:`2px solid ${t.accent}`}}/><small className="mt-1 block truncate text-[10px]">{t.name}</small></button>)}</div></div>
          <div className="editor-block"><label className="editor-label">卡片標題</label><Input value={title} maxLength={12} onChange={(e)=>setTitle(e.target.value)} className="rounded-xl bg-white"/></div>
          <div className="editor-block"><label className="editor-label">想說的話 <span>{message.length}/120</span></label><Textarea value={message} maxLength={120} onChange={(e)=>setMessage(e.target.value)} className="min-h-28 resize-none rounded-xl bg-white leading-6"/><div className="mt-2 flex flex-wrap gap-1.5">{prompts.map((p,i)=><button key={p} onClick={()=>setMessage(p)} className="rounded-full bg-[#f1e8dc] px-2.5 py-1 text-[11px] text-[#75685e] hover:bg-[#e9ddcf]">靈感 {i+1}</button>)}</div></div>
          <div className="editor-block"><label className="editor-label">加入圖片</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d7c7b8] bg-white p-3 text-sm font-medium text-[#76695f] hover:border-[#e86f51]"><ImagePlus className="h-4 w-4"/>{image?'更換圖片':'選擇一張圖片'}<input type="file" accept="image/*" className="hidden" onChange={(e)=>upload(e.target.files?.[0])}/></label>{image&&<div className="mt-3 flex items-center gap-3"><span className="text-xs">圖片大小</span><input aria-label="圖片大小" type="range" min="80" max="160" value={imageScale} onChange={(e)=>setImageScale(Number(e.target.value))} className="accent-[#e86f51]"/><button onClick={()=>setImage(null)} className="ml-auto text-xs text-[#b45c49]">移除</button></div>}</div>
          <div className="editor-block"><label className="editor-label">署名</label><Input value={from} maxLength={12} onChange={(e)=>setFrom(e.target.value)} className="rounded-xl bg-white"/></div>
          <div className="mt-6 flex gap-2"><Button variant="outline" onClick={()=>setStep(1)} className="h-12 rounded-xl border-[#dbcebf] bg-transparent"><ChevronLeft className="h-4 w-4"/> 返回</Button><Button onClick={()=>setStep(3)} className="h-12 flex-1 rounded-xl bg-[#e86f51] text-base hover:bg-[#d95f43]">完成預覽 <Sparkles className="ml-1 h-4 w-4"/></Button></div></div>}
        {step === 3 && <div className="animate-in fade-in slide-in-from-bottom-2"><div className="mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#e7f2e9] text-[#4c8a62]"><Check className="h-7 w-7"/></div><p className="eyebrow">STEP 03</p><h1 className="section-title">你的心意準備好了！</h1><p className="section-copy">再看一眼卡片，下載後就能分享或列印留存。</p>
          <div className="mt-7 rounded-2xl border border-[#ead9c8] bg-[#fff7ed] p-4 text-sm leading-6 text-[#6f5f54]"><b className="text-[#3e3631]">給 {selected.name}</b><br/>一張由你親手完成、獨一無二的感謝卡。</div><Button onClick={download} disabled={downloading} className="mt-5 h-12 w-full rounded-xl bg-[#e86f51] text-base hover:bg-[#d95f43]"><Download className="mr-2 h-4 w-4"/>{downloading?'正在製作圖片…':'下載 PNG 圖片'}</Button><Button variant="outline" onClick={()=>setStep(2)} className="mt-2 h-11 w-full rounded-xl border-[#dbcebf] bg-transparent"><Pencil className="mr-2 h-4 w-4"/>再修改一下</Button><button onClick={()=>{setStep(1);setMessage('');setImage(null)}} className="mt-5 flex w-full items-center justify-center gap-2 text-xs text-[#8b7d72] hover:text-[#e86f51]"><RotateCcw className="h-3.5 w-3.5"/>重新製作一張</button></div>}
      </section>
      <section className="flex min-h-[680px] items-center justify-center overflow-hidden p-5 sm:p-10 lg:sticky lg:top-0 lg:h-[calc(100vh-73px)]"><div className="w-full max-w-[760px]"><div className="mb-4 flex items-center justify-between px-1"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a09185]">LIVE PREVIEW</p><p className="mt-1 text-sm text-[#766b63]">你的卡片會長這樣</p></div><span className="rounded-full bg-white/70 px-3 py-1.5 text-xs text-[#7c6f65] shadow-sm">16 : 10</span></div><div className="rounded-[28px] bg-white/50 p-3 shadow-[0_30px_80px_rgba(87,64,47,.14)] sm:p-5">
        <div ref={cardRef} className="card-canvas" style={{background:theme.bg,color:theme.ink}}><div className="card-dot" style={{background:theme.accent}}/><span className="card-mark" style={{color:theme.accent}}>{theme.mark}</span><div className="relative z-10 flex h-full flex-col justify-between"><div><p className="text-sm font-bold tracking-[.16em] opacity-60">TO・{selected.name}</p><h2 className="mt-5 font-display text-4xl font-black leading-tight sm:text-6xl">{title || '謝謝有你'}</h2><div className="mt-5 h-1 w-16 rounded-full" style={{background:theme.accent}}/></div><div className="grid items-end gap-5 sm:grid-cols-[1fr_auto]"><div><p className="max-w-[470px] whitespace-pre-wrap text-base font-medium leading-8 sm:text-xl sm:leading-9">{message || '把想說的感謝寫在這裡…'}</p><p className="mt-5 text-sm font-bold opacity-65">— {from || '你的同學'}</p></div>{image ? <div className="card-photo"><img src={image} alt="自訂卡片圖片" style={{width:`${imageScale}%`,height:`${imageScale}%`}}/></div> : <div className="grid h-24 w-24 place-items-center rounded-full text-4xl font-black text-white shadow-lg sm:h-32 sm:w-32" style={{background:selected.color}}>{selected.name.slice(-1)}</div>}</div></div></div>
      </div><p className="mt-4 text-center text-xs text-[#9a8d83]">小提醒：下載後的圖片會更清晰，適合分享或列印。</p></div></section>
    </div>
  </main>;
}
