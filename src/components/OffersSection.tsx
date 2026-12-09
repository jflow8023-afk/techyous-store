import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Clock3, ArrowLeft, ChevronLeft, ChevronRight, BadgePercent } from "lucide-react";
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
  const discount = Math.max(1, Math.round((1 - Number(current.offer.sale_price) / Number(current.offer.old_price)) * 100));
  const change = (step: number) => setActive((n) => (n + step + visible.length) % visible.length);
  return <section className="mx-auto max-w-7xl px-3 pt-5 sm:px-5 sm:pt-7" aria-label="عروض TechYous">
    <div className="mb-3 flex items-center justify-between gap-3 px-1">
      <div><div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold text-primary sm:text-xs"><Flame className="h-3.5 w-3.5"/> عروض مختارة</div><h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">فرصتك توفّر مع TechYous</h2><p className="mt-0.5 text-[11px] text-muted-foreground sm:text-sm">أثمنة خاصة على منتجات محدودة</p></div>
      <span className="shrink-0 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary sm:px-3 sm:text-xs">لفترة محدودة</span>
    </div>
    <div className="relative overflow-hidden rounded-[22px] border border-cyan-300/15 bg-[#0b1b2e] text-white shadow-lg shadow-black/15 sm:rounded-[28px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgba(0,190,220,.16),transparent_48%),linear-gradient(120deg,#0a192a,#102b43_58%,#0a192a)]"/>
      <div className="relative grid min-h-[225px] grid-cols-[40%_60%] items-center gap-0 p-3 sm:min-h-[300px] sm:grid-cols-2 sm:p-6 md:p-8">
        <div className="relative flex h-full min-h-[195px] items-center justify-center sm:min-h-[260px]">
          <div className="absolute h-28 w-28 rounded-full bg-cyan-300/20 blur-3xl sm:h-48 sm:w-48"/>
          <div className="relative h-[155px] w-full overflow-hidden rounded-xl bg-white p-1.5 shadow-xl sm:h-[245px] sm:max-w-[330px] sm:rounded-2xl sm:p-3">
            <img src={p.images[0]} alt={pt(p).name} loading="lazy" decoding="async" className="h-full w-full object-contain"/>
          </div>
          <span className="absolute -left-1 top-2 rounded-lg bg-[#ef4658] px-2 py-1 text-[10px] font-extrabold text-white shadow sm:left-3 sm:top-4 sm:px-3 sm:py-1.5 sm:text-sm">-{discount}%</span>
        </div>
        <div className="relative z-10 flex min-w-0 flex-col justify-center py-2 pl-1 pr-2 text-right sm:px-5 sm:py-5">
          <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-1 text-[9px] font-bold text-amber-200 sm:text-[11px]"><BadgePercent className="h-3 w-3"/> عرض TechYous</span>
          <h3 className="line-clamp-2 text-[15px] font-extrabold leading-[1.55] tracking-tight sm:text-2xl sm:leading-relaxed">{pt(p).name}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <strong className="text-[25px] font-extrabold leading-none text-cyan-300 sm:text-4xl">{money(Number(current.offer.sale_price))}</strong>
            <del className="text-[11px] text-white/45 sm:text-sm">{money(Number(current.offer.old_price))}</del>
          </div>
          <span className="mt-1 text-[10px] font-semibold text-emerald-300 sm:text-xs">وفّر {money(Number(current.offer.old_price)-Number(current.offer.sale_price))}</span>
          <Link to="/product/$id" params={{id:p.id}} className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-2 text-[11px] font-extrabold text-[#061525] shadow-md transition hover:bg-cyan-300 sm:mt-5 sm:rounded-xl sm:px-5 sm:py-3 sm:text-sm">اكتشف العرض <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4"/></Link>
          <span className="mt-2 flex items-center gap-1 text-[9px] text-white/55 sm:text-xs"><Clock3 className="h-3 w-3"/> صالح حتى {new Date(current.offer.ends_at).toLocaleDateString("ar-MA")}</span>
        </div>
      </div>
      {visible.length > 1 && <div className="relative flex items-center justify-center gap-3 border-t border-white/10 px-3 py-2">
        <button type="button" aria-label="العرض السابق" onClick={()=>change(-1)} className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"><ChevronRight className="h-4 w-4"/></button>
        <div className="flex items-center gap-1.5">{visible.map((item,i)=><button type="button" key={item.offer.id} aria-label={`العرض ${i+1}`} aria-current={i===active} onClick={()=>setActive(i)} className={`h-1.5 rounded-full transition-all ${i===active?"w-6 bg-cyan-300":"w-1.5 bg-white/35"}`}/>)}</div>
        <button type="button" aria-label="العرض التالي" onClick={()=>change(1)} className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"><ChevronLeft className="h-4 w-4"/></button>
      </div>}
    </div>
  </section>;
}
