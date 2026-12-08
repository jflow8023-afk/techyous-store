import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Clock, ArrowLeft, Sparkles, Tag } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/store";
import { useT } from "@/lib/i18n";

type OfferRow = { id: string; product_id: string; old_price: number; sale_price: number; ends_at: string };
export function OffersSection({ products }: { products: Product[] }) {
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const { money, pt } = useT();
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.from("offers").select("id,product_id,old_price,sale_price,ends_at").eq("active", true).lte("starts_at", new Date().toISOString()).gt("ends_at", new Date().toISOString()).order("ends_at", { ascending: true });
      if (!error && alive) setOffers((data ?? []) as OfferRow[]);
    };
    void load();
    return () => { alive = false; };
  }, []);
  const visible = offers.map((o) => ({ offer: o, product: products.find((p) => p.id === o.product_id) })).filter((x) => x.product && x.product.stock > 0);
  if (!visible.length) return null;
  return <section className="mx-auto max-w-7xl px-4 pt-7 sm:pt-9" aria-label="عروض TechYous">
    <div className="relative mb-4 overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-l from-primary/15 via-card to-card p-4 sm:p-5">
      <div className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"><Flame className="h-6 w-6" /></span>
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-black sm:text-2xl">عروض TechYous</h2><span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">لفترة محدودة</span></div><p className="mt-1 text-xs text-muted-foreground sm:text-sm">فرصتك باش تشري بثمن أقل — سارع قبل نهاية العرض</p></div>
        </div>
        <span className="hidden shrink-0 items-center gap-1 rounded-xl bg-background/70 px-3 py-2 text-xs font-bold text-muted-foreground sm:flex"><Sparkles className="h-4 w-4 text-primary"/>{visible.length} {visible.length === 1 ? "عرض متاح" : "عروض متاحة"}</span>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {visible.map(({offer, product}) => {
        const p = product!;
        const discount = Math.round((1 - Number(offer.sale_price) / Number(offer.old_price)) * 100);
        return <article key={offer.id} className="group relative flex min-w-0 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
          <Link to="/product/$id" params={{id:p.id}} className="relative block w-[38%] min-w-[118px] shrink-0 bg-secondary sm:w-[36%]">
            <img src={p.images[0]} alt={pt(p).name} loading="lazy" decoding="async" className="h-full min-h-[178px] w-full object-cover transition duration-300 group-hover:scale-[1.03]"/>
            <span className="absolute start-2 top-2 rounded-full bg-destructive px-3 py-1.5 text-xs font-black text-white shadow-md">-{discount}%</span>
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
            <div><span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary"><Tag className="h-3 w-3"/>عرض خاص</span><Link to="/product/$id" params={{id:p.id}} className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-6 hover:text-primary sm:text-base">{pt(p).name}</Link>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1"><strong className="text-xl font-black text-primary sm:text-2xl">{money(Number(offer.sale_price))}</strong><del className="text-xs text-muted-foreground">{money(Number(offer.old_price))}</del></div>
              <p className="mt-1 text-[11px] font-semibold text-success">وفّر {money(Number(offer.old_price) - Number(offer.sale_price))}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground"><Clock className="h-3.5 w-3.5"/>ينتهي {new Date(offer.ends_at).toLocaleDateString("ar-MA")}</p>
              <Link to="/product/$id" params={{id:p.id}} className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:opacity-90">اكتشف العرض <ArrowLeft className="h-3.5 w-3.5"/></Link>
            </div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
