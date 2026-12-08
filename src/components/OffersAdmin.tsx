import { useEffect, useState } from "react";
import { Plus, Trash2, Flame } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStore, formatMAD, type Product } from "@/lib/store";

type Offer = { id: string; product_id: string; old_price: number; sale_price: number; starts_at: string; ends_at: string; active: boolean };
const localDate = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
export function OffersAdmin() {
  const products = useStore((s) => s.products);
  const [offers,setOffers] = useState<Offer[]>([]);
  const [productId,setProductId] = useState("");
  const [oldPrice,setOldPrice] = useState("");
  const [salePrice,setSalePrice] = useState("");
  const [startsAt,setStartsAt] = useState(localDate(new Date()));
  const [endsAt,setEndsAt] = useState(localDate(new Date(Date.now()+7*86400000)));
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const load = async () => { const {data,error}=await supabase.from("offers").select("*").order("created_at",{ascending:false}); if(error) setMessage(error.message); else setOffers((data??[]) as Offer[]); };
  useEffect(()=>{void load();},[]);
  const selected = products.find(p=>p.id===productId);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMessage("");
    if(!productId || !oldPrice || !salePrice || Number(salePrice)>=Number(oldPrice) || new Date(endsAt)<=new Date(startsAt)){setMessage("تأكد من اختيار المنتج والأسعار وتواريخ العرض.");return;}
    setBusy(true);
    const {error}=await supabase.from("offers").insert({product_id:productId,old_price:Number(oldPrice),sale_price:Number(salePrice),starts_at:new Date(startsAt).toISOString(),ends_at:new Date(endsAt).toISOString(),active:true});
    if(error) setMessage("تعذر حفظ العرض: "+error.message); else {setMessage("تمت إضافة العرض بنجاح.");setOldPrice("");setSalePrice("");await load();}
    setBusy(false);
  };
  const remove = async (id:string) => { if(!confirm("هل تريد حذف هذا العرض؟")) return; const {error}=await supabase.from("offers").delete().eq("id",id); if(error) setMessage("تعذر حذف العرض: "+error.message); else await load(); };
  return <div className="space-y-5">
    <div className="flex items-center gap-2"><Flame className="h-5 w-5 text-primary"/><h2 className="text-lg font-bold">إدارة العروض</h2></div>
    <form onSubmit={save} className="space-y-3 rounded-2xl border bg-card p-4">
      <h3 className="font-bold">إضافة عرض جديد</h3>
      <select required value={productId} onChange={e=>{setProductId(e.target.value);const p=products.find(x=>x.id===e.target.value);if(p)setOldPrice(String(p.price));}} className="input-field"><option value="">اختر المنتج</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} — {formatMAD(p.price)}</option>)}</select>
      {selected && <p className="text-xs text-muted-foreground">السعر الحالي للمنتج: {formatMAD(selected.price)}</p>}
      <div className="grid grid-cols-2 gap-3"><label className="text-sm">الثمن قبل التخفيض<input required type="number" min="1" step="0.01" value={oldPrice} onChange={e=>setOldPrice(e.target.value)} className="input-field mt-1"/></label><label className="text-sm">ثمن العرض<input required type="number" min="1" step="0.01" value={salePrice} onChange={e=>setSalePrice(e.target.value)} className="input-field mt-1"/></label></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="text-sm">بداية العرض<input required type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)} className="input-field mt-1" /></label><label className="text-sm">نهاية العرض<input required type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)} className="input-field mt-1"/></label></div>
      <button disabled={busy || !products.length} className="btn-primary flex w-full items-center justify-center gap-2 py-3 disabled:opacity-60"><Plus className="h-4 w-4"/>{busy?"جارٍ الحفظ...":"حفظ العرض"}</button>
      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    </form>
    <div className="space-y-2"><h3 className="font-bold">العروض المضافة ({offers.length})</h3>{offers.length===0?<p className="rounded-xl border p-5 text-center text-sm text-muted-foreground">لم تضف أي عرض بعد.</p>:offers.map(o=>{const p=products.find(x=>x.id===o.product_id);return <div key={o.id} className="flex items-center gap-3 rounded-xl border bg-card p-3"><img src={p?.images[0]} alt="" className="h-14 w-14 rounded-lg object-cover"/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{p?.name??"منتج غير موجود"}</p><p className="text-xs text-muted-foreground"><del>{formatMAD(Number(o.old_price))}</del> <strong className="text-primary">{formatMAD(Number(o.sale_price))}</strong></p><p className="text-xs text-muted-foreground">ينتهي {new Date(o.ends_at).toLocaleString("ar-MA")}</p></div><button onClick={()=>void remove(o.id)} aria-label="حذف العرض" className="rounded-lg bg-secondary p-2 text-destructive"><Trash2 className="h-4 w-4"/></button></div>;})}</div>
  </div>;
}
