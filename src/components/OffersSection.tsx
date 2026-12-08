import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Clock } from "lucide-react";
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
  return <section className="mx-auto max-w-7xl px-4 pt-5" aria-label="عروض TechYous">
    <div className="mb-3 flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary"><Flame className="h-5 w-5" /></span><div><h2 className="text-xl font-black sm:text-2xl">عروض TechYous</h2><p className="text-xs text-muted-foreground">تخفيضات لفترة محدودة</p></div></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{visible.map(({offer, product}) => {
      const p = product!;
      const discount = Math.round((1 - Number(offer.sale_price) / Number(offer.old_price)) * 100);
      return <article key={offer.id} className="overflow-hidden rounded-2xl border border-primary/30 bg-card shadow-sm">
        <Link to="/product/$id" params={{id:p.id}} className="relative block aspect-square bg-secondary"><img src={p.images[0]} alt={pt(p).name} loading="lazy" decoding="async" className="h-full w-full object-cover"/><span className="absolute start-2 top-2 rounded-full bg-destructive px-2.5 py-1 text-xs font-black text-white">-{discount}%</span></Link>
        <div className="space-y-2 p-3"><Link to="/product/$id" params={{id:p.id}} className="line-clamp-2 min-h-10 text-sm font-bold hover:text-primary">{pt(p).name}</Link>
          <div className="flex flex-wrap items-baseline gap-2"><strong className="text-lg font-black text-primary">{money(Number(offer.sale_price))}</strong><del className="text-xs text-muted-foreground">{money(Number(offer.old_price))}</del></div>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><Clock className="h-3 w-3"/>ينتهي {new Date(offer.ends_at).toLocaleDateString("ar-MA")}</p>
        </div>
      </article>;
    })}</div>
  </section>;
}
