import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Clock3, ArrowLeft, Sparkles, Truck, ShieldCheck, Headphones, ChevronLeft, ChevronRight, BadgePercent } from "lucide-react";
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
  return <section className="mx-auto max-w-7xl px-3 pt-5 sm:px-5 sm:pt-8" aria-label="عروض TechYous">
    <div className="mb-3 flex items-end justify-between gap-3 px-1 sm:mb-4">
      <div><div className="mb-1 flex items-center gap-2 text-[11px] font-extrabold tracking-wider text-primary"><Sparkles className="h-4 w-4"/> اختيارات الأسبوع</div><h2 className="text-2xl font-black tracking-tight sm:text-3xl">عروض تستاهل الفرصة</h2><p className="mt-1 text-xs text-muted-foreground sm:text-sm">تخفيضات حقيقية على منتجات مختارة من TechYous</p></div>
      <span className="mb-1 hidden items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary sm:inline-flex"><Flame className="h-4 w-4"/> عروض محدودة</span>
    </div>
    <div className="relative isolate overflow-hidden rounded-[26px] border border-white/10 bg-[#071525] text-white shadow-[0_18px_55px_rgba(0,0,0,.28)] sm:rounded-[34px]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_38%,rgba(0,205,230,.23),transparent_38%),radial-gradient(ellipse_at_12%_100%,rgba(12,86,150,.28),transparent_42%),linear-gradient(115deg,#071525_0%,#102c49_54%,#061321_100%)]"/>
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[.13]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)",backgroundSize:"34px 34px"}}/>
      <div className="grid min-h-[440px] grid-cols-1 sm:min-h-[410px] sm:grid-cols-[1.04fr_.96fr]">
        <div className="relative z-10 order-2 flex flex-col justify-center px-5 pb-6 pt-3 text-right sm:order-1 sm:px-8 sm:py-9 md:px-12">
          <div className="mb-4 flex items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-[11px] font-extrabold text-amber-200"><BadgePercent className="h-4 w-4"/> عرض خاص لفترة محدودة</span><span className="text-[10px] font-bold text-white/45">TECHYOUS PICKS</span></div>
          <p className="mb-2 text-sm font-semibold text-cyan-100/75 sm:text-base">الثمن اللي كيعجبك… دابا فرصة أحسن</p>
          <h3 className="max-w-xl text-[27px] font-black leading-[1.35] tracking-tight sm:text-4xl md:text-[42px]">{pt(p).name}</h3>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <strong className="text-[34px] font-black leading-none text-cyan-300 sm:text-[42px]">{money(Number(current.offer.sale_price))}</strong>
            <del className="text-sm font-semibold text-white/45 sm:text-base">{money(Number(current.offer.old_price))}</del>
            <span className="rounded-lg bg-[#f04455] px-3 py-1.5 text-sm font-black text-white shadow-lg shadow-red-950/30">ناقص {discount}%</span>
          </div>
          <p className="mt-2 text-xs font-bold text-emerald-300 sm:text-sm">ربحتي {money(Number(current.offer.old_price) - Number(current.offer.sale_price))} مقارنة بالثمن القديم</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/product/$id" params={{id:p.id}} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-cyan-300 to-sky-400 px-5 py-3 text-sm font-black text-[#061525] shadow-[0_8px_24px_rgba(0,200,230,.22)] transition hover:-translate-y-0.5 hover:brightness-110">شوف العرض دابا <ArrowLeft className="h-4 w-4"/></Link>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/55"><Clock3 className="h-4 w-4 text-cyan-200"/> صالح حتى {new Date(current.offer.ends_at).toLocaleDateString("ar-MA")}</span>
          </div>
          {visible.length > 1 && <div className="mt-6 flex items-center gap-2">
            <button type="button" aria-label="العرض السابق" onClick={() => change(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:bg-white/15"><ChevronRight className="h-4 w-4"/></button>
            <div className="flex items-center gap-1.5">{visible.map((item,i)=><button type="button" key={item.offer.id} aria-label={`العرض ${i+1}`} aria-current={i===active} onClick={()=>setActive(i)} className={`h-2 rounded-full transition-all ${i===active?"w-7 bg-cyan-300":"w-2 bg-white/35 hover:bg-white/70"}`}/>)}</div>
            <button type="button" aria-label="العرض التالي" onClick={() => change(1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:bg-white/15"><ChevronLeft className="h-4 w-4"/></button>
          </div>}
        </div>
        <div className="relative order-1 flex min-h-[215px] items-center justify-center px-7 pb-2 pt-7 sm:order-2 sm:min-h-[410px] sm:px-8 sm:py-9">
          <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300/20 blur-[55px] sm:h-72 sm:w-72"/>
          <div className="absolute bottom-8 left-1/2 h-8 w-[68%] -translate-x-1/2 rounded-[50%] bg-cyan-300/25 blur-xl"/>
          <div className="relative h-[185px] w-full max-w-[390px] overflow-hidden rounded-[22px] border border-white/15 bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,.35)] sm:h-[320px] sm:rounded-[28px] sm:p-3">
            <img src={p.images[0]} alt={pt(p).name} loading="lazy" decoding="async" className="h-full w-full rounded-[16px] object-contain"/>
          </div>
          <span className="absolute right-5 top-5 inline-flex rotate-[-7deg] items-center gap-1 rounded-xl bg-[#f04455] px-3 py-2 text-sm font-black text-white shadow-xl sm:right-8 sm:top-8 sm:px-4 sm:text-base">-{discount}% OFF</span>
          <span className="absolute bottom-5 left-5 rounded-full border border-white/15 bg-[#071525]/75 px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-cyan-100 backdrop-blur sm:bottom-8 sm:left-8">TECHYOUS • SMART CHOICE</span>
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
