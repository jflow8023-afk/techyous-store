import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Clock, ArrowLeft, Sparkles, Truck, ShieldCheck, Headphones, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/store";
import { useT } from "@/lib/i18n";

type OfferRow = { id: string; product_id: string; old_price: number; sale_price: number; ends_at: string };
export function OffersSection({ products }: { products: Product[] }) {
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [active, setActive] = useState(0);
  const { money, pt } = useT();
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.from("offers").select("id,product_id,old_price,sale_price,ends_at").eq("active", true).lte("starts_at", new Date().toISOString()).gt("ends_at", new Date().toISOString()).order("ends_at", { ascending: true });
      if (!error && alive) { setOffers((data ?? []) as OfferRow[]); setActive(0); }
    };
    void load();
    return () => { alive = false; };
  }, []);
  const visible = offers.map((o) => ({ offer: o, product: products.find((p) => p.id === o.product_id) })).filter((x) => x.product && x.product.stock > 0);
  if (!visible.length) return null;
  const current = visible[active % visible.length];
  const p = current.product!;
  const discount = Math.round((1 - Number(current.offer.sale_price) / Number(current.offer.old_price)) * 100);
  const change = (step: number) => setActive((n) => (n + step + visible.length) % visible.length);
  return <section className="mx-auto max-w-7xl px-3 pt-5 sm:px-4 sm:pt-8" aria-label="عروض TechYous">
    <div className="relative isolate min-h-[330px] overflow-hidden rounded-[28px] border border-primary/25 bg-[#071426] text-white shadow-xl shadow-black/10 sm:min-h-[390px] sm:rounded-[34px]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_40%,rgba(0,207,235,.30),transparent_42%),radial-gradient(ellipse_at_10%_100%,rgba(0,111,180,.28),transparent_42%),linear-gradient(115deg,#071426_0%,#0b2540_55%,#071426_100%)]"/>
      <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border border-cyan-300/10 sm:h-96 sm:w-96"/>
      <div className="absolute -right-8 -top-16 -z-10 h-56 w-56 rounded-full border border-cyan-300/10 sm:h-80 sm:w-80"/>
      <div className="grid min-h-[330px] grid-cols-1 items-center gap-0 sm:min-h-[390px] sm:grid-cols-[1.05fr_.95fr]">
        <div className="relative z-10 order-2 px-5 pb-6 pt-1 text-right sm:order-1 sm:px-9 sm:py-10 md:px-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1.5 text-[11px] font-bold text-cyan-200 sm:text-xs"><Flame className="h-4 w-4"/> عروض TechYous الحصرية</div>
          <p className="mb-2 text-sm font-bold text-white/65 sm:text-base">لفترة محدودة — لا تفوّت الفرصة</p>
          <h2 className="max-w-xl text-2xl font-black leading-tight sm:text-4xl md:text-5xl">{pt(p).name}</h2>
          <div className="mt-4 flex flex-wrap items-center justify-start gap-3">
            <strong className="text-3xl font-black text-cyan-300 sm:text-4xl">{money(Number(current.offer.sale_price))}</strong>
            <del className="text-base text-white/45 sm:text-lg">{money(Number(current.offer.old_price))}</del>
            <span className="rounded-full bg-rose-500 px-3 py-1.5 text-sm font-black text-white shadow-lg shadow-rose-950/30">خصم {discount}%</span>
          </div>
          <p className="mt-2 text-xs font-semibold text-emerald-300 sm:text-sm">كتوفّر {money(Number(current.offer.old_price) - Number(current.offer.sale_price))} في هاد العرض</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/product/$id" params={{id:p.id}} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:bg-cyan-300">اكتشف العرض <ArrowLeft className="h-4 w-4"/></Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-white/60"><Clock className="h-4 w-4"/>ينتهي {new Date(current.offer.ends_at).toLocaleDateString("ar-MA")}</span>
          </div>
          {visible.length > 1 && <div className="mt-6 flex items-center gap-2">
            <button type="button" aria-label="العرض السابق" onClick={() => change(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 hover:bg-white/15"><ChevronRight className="h-4 w-4"/></button>
            {visible.map((item,i)=><button type="button" key={item.offer.id} aria-label={`العرض ${i+1}`} aria-current={i===active} onClick={()=>setActive(i)} className={`h-2.5 rounded-full transition-all ${i===active?"w-8 bg-cyan-300":"w-2.5 bg-white/35 hover:bg-white/70"}`}/>)}
            <button type="button" aria-label="العرض التالي" onClick={() => change(1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 hover:bg-white/15"><ChevronLeft className="h-4 w-4"/></button>
          </div>}
        </div>
        <div className="relative order-1 flex h-[190px] items-center justify-center px-8 pt-6 sm:order-2 sm:h-full sm:min-h-[390px] sm:px-8 sm:py-8">
          <div className="absolute h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl sm:h-64 sm:w-64"/>
          <div className="absolute bottom-7 h-7 w-[72%] rounded-[50%] bg-cyan-300/20 blur-xl sm:bottom-12"/>
          <div className="relative h-full max-h-[260px] w-full max-w-[390px] overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] p-2 shadow-2xl shadow-black/30 backdrop-blur-sm sm:max-h-[310px] sm:p-3">
            <img src={p.images[0]} alt={pt(p).name} loading="lazy" decoding="async" className="h-full w-full rounded-2xl object-contain"/>
            <span className="absolute start-4 top-4 rounded-full bg-rose-500 px-3 py-1.5 text-sm font-black text-white shadow-lg">-{discount}%</span>
          </div>
          <div className="absolute bottom-5 end-5 hidden items-center gap-1 rounded-full border border-white/15 bg-slate-950/60 px-3 py-2 text-[11px] font-bold text-white/80 backdrop-blur sm:flex"><Sparkles className="h-4 w-4 text-cyan-300"/> اختيار TechYous</div>
        </div>
      </div>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card px-2 py-3 text-center"><Truck className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5"/><span className="text-[10px] font-bold sm:text-xs">توصيل لجميع المدن</span></div>
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card px-2 py-3 text-center"><ShieldCheck className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5"/><span className="text-[10px] font-bold sm:text-xs">منتجات مختارة</span></div>
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card px-2 py-3 text-center"><Headphones className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5"/><span className="text-[10px] font-bold sm:text-xs">مساعدة قبل الشراء</span></div>
    </div>
  </section>;
}
