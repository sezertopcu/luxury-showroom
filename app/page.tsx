"use client";

import {
  CalendarDays,
  Car,
  CheckCircle2,
  Clock3,
  Fuel,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserRound,
  Menu,
  X,
  Eye,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const phoneMuhammed = "05377461730";
const phoneBatuhan = "05397102718";

type LuxuryCar = {
  id: string;
  title: string;
  brand?: string | null;
  model_year?: string | null;
  package?: string | null;
  transmission?: string | null;
  fuel?: string | null;
  category?: string | null;
  daily_price?: string | null;
  weekly_price?: string | null;
  monthly_price?: string | null;
  description?: string | null;
  cover_image?: string | null;
  gallery?: string[] | null;
  is_active?: boolean | null;
};

const fallbackCars: LuxuryCar[] = [
  { id: "fallback-passat", title: "Volkswagen Passat", package: "1.4 TSI Trendline", model_year: "2018", category: "Sedan", fuel: "Benzin", transmission: "Otomatik" },
  { id: "fallback-polo", title: "Volkswagen Polo", package: "1.0 TSI", model_year: "2017", category: "Ekonomik", fuel: "Benzin", transmission: "Manuel" },
  { id: "fallback-ibiza", title: "Seat Ibiza", package: "1.0 TSI", model_year: "2024", category: "Hatchback", fuel: "Benzin", transmission: "Otomatik" },
  { id: "fallback-egea-2023", title: "Fiat Egea", package: "1.4", model_year: "2023", category: "Sedan", fuel: "Benzin", transmission: "Manuel" },
  { id: "fallback-egea-2019", title: "Fiat Egea", package: "1.2", model_year: "2019", category: "Sedan", fuel: "Benzin", transmission: "Manuel" },
  { id: "fallback-clio", title: "Renault Clio", package: "1.3", model_year: "2023", category: "Hatchback", fuel: "Benzin", transmission: "Otomatik" },
  { id: "fallback-scirocco", title: "Volkswagen Scirocco", package: "1.4 TSI", model_year: "2015", category: "Sport", fuel: "Benzin", transmission: "Otomatik" },
  { id: "fallback-egea-cross", title: "Fiat Egea Cross", package: "1.4", model_year: "2023", category: "SUV / Cross", fuel: "Benzin", transmission: "Manuel" },
];

function whatsappLink(message: string, phone = phoneMuhammed) {
  return `https://wa.me/90${phone.slice(1)}?text=${encodeURIComponent(message)}`;
}

function CarImage({ car }: { car: LuxuryCar }) {
  if (car.cover_image) {
    return <img src={car.cover_image} alt={car.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />;
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,#273247_0%,#151f30_55%,#0d1420_100%)]">
      <div className="absolute inset-x-8 bottom-7 h-6 rounded-full bg-black/35 blur-xl" />
      <Car className="relative h-16 w-16 text-white/48 transition duration-300 group-hover:scale-110 group-hover:text-[#d7a84f]" />
    </div>
  );
}

export default function Page() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dbCars, setDbCars] = useState<LuxuryCar[]>([]);
  const [loadingCars, setLoadingCars] = useState(true);

  useEffect(() => {
    async function loadCars() {
      const { data, error } = await supabase
        .from("luxury_cars")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) setDbCars(data as LuxuryCar[]);
      setLoadingCars(false);
    }
    loadCars();
  }, []);

  const cars = useMemo(() => (dbCars.length > 0 ? dbCars : fallbackCars), [dbCars]);

  return (
    <main className="min-h-screen bg-[#0b111b] text-[#101827]">
      <header className="fixed left-0 top-0 z-50 w-full border-b border-white/10 bg-[#0b111b]/88 text-white backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <a href="#home" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#d7a84f] shadow-lg shadow-black/20">
              <Image
                src="/luxury-car-logo.png"
                alt="Luxury Logo"
                width={128}
                height={128}
                priority
                className="h-[56px] w-[56px] max-w-none object-cover"
              />
            </div>
            <div className="leading-none"><div className="text-xl font-black tracking-wide text-white">LUXURY</div><div className="mt-1 text-[11px] font-bold tracking-[0.28em] text-[#d7a84f]">CAR RENTAL</div></div>
          </a>
          <nav className="hidden items-center gap-9 text-sm font-semibold text-white/70 lg:flex">
            <a className="text-[#d7a84f]" href="#home">Ana Sayfa</a><a className="transition hover:text-[#d7a84f]" href="#cars">Araçlar</a><a className="transition hover:text-[#d7a84f]" href="#services">Hizmetler</a><a className="transition hover:text-[#d7a84f]" href="#contact">İletişim</a>
          </nav>
          <a href={whatsappLink("Merhaba, Luxury Car Rental araç kiralama hakkında bilgi almak istiyorum.")} target="_blank" className="hidden items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-[#0b111b] transition hover:bg-[#d7a84f] md:inline-flex"><MessageCircle size={17} /> WhatsApp Rezervasyon</a>
          <button type="button" onClick={() => setMenuOpen((v) => !v)} className="rounded-xl border border-white/10 p-3 text-white lg:hidden" aria-label="Menü">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
        {menuOpen && <div className="border-t border-white/10 bg-[#0b111b] px-5 py-5 lg:hidden"><nav className="flex flex-col gap-4 text-sm font-bold text-white/80"><a onClick={() => setMenuOpen(false)} href="#home">Ana Sayfa</a><a onClick={() => setMenuOpen(false)} href="#cars">Araçlar</a><a onClick={() => setMenuOpen(false)} href="#services">Hizmetler</a><a onClick={() => setMenuOpen(false)} href="#contact">İletişim</a><a onClick={() => setMenuOpen(false)} href={whatsappLink("Merhaba, Luxury Car Rental araç kiralama hakkında bilgi almak istiyorum.")} target="_blank" className="mt-2 rounded-xl bg-[#d7a84f] px-5 py-3 text-center text-[#0b111b]">WhatsApp Rezervasyon</a></nav></div>}
      </header>

      <section id="home" className="relative min-h-[760px] overflow-hidden bg-[#0b111b] pt-[92px] md:min-h-[840px]">
        <div className="absolute inset-0 bg-cover bg-center lg:bg-[center_right]" style={{ backgroundImage: "url('/hero.png')" }} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0b111b_0%,rgba(11,17,27,0.99)_24%,rgba(11,17,27,0.86)_42%,rgba(11,17,27,0.38)_67%,rgba(11,17,27,0.10)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#0b111b] via-[#0b111b]/80 to-transparent" />
        <div className="relative flex min-h-[668px] w-full items-center px-5 pb-20 pt-16 sm:px-8 md:min-h-[748px] md:pt-24 lg:px-16 xl:px-24 2xl:px-28">
          <div className="max-w-[560px] text-white"><div className="mb-6 h-px w-20 bg-[#d7a84f]" /><p className="mb-5 text-xs font-black uppercase tracking-[0.32em] text-[#d7a84f] sm:text-sm">Erzurum’da Güvenilir Araç Kiralama</p><h1 className="text-4xl font-black leading-[1.03] tracking-[-0.04em] sm:text-6xl lg:text-[68px]">Konforlu Bir Yolculuk <span className="block text-[#d7a84f]">Sizinle Başlar.</span></h1><p className="mt-7 max-w-[520px] text-base leading-8 text-white/74 sm:text-lg">Bakımlı, sigortalı ve konforlu araç filomuz ile günlük, haftalık ve aylık kiralama seçenekleri sunuyoruz.</p><div className="mt-9 flex flex-col gap-4 sm:flex-row"><a href="#cars" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d7a84f] px-7 py-4 font-black text-[#0b111b] shadow-xl shadow-black/20 transition hover:bg-[#e5bd6c]"><Car size={19} /> Araçları İncele</a><a href={whatsappLink("Merhaba, Luxury Car Rental için rezervasyon yapmak istiyorum.")} target="_blank" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 px-7 py-4 font-bold text-white backdrop-blur transition hover:border-[#d7a84f] hover:text-[#d7a84f]"><MessageCircle size={19} /> WhatsApp ile Rezervasyon</a></div></div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-28 max-w-[1440px] px-5 lg:px-10 xl:px-14"><div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#111a28]/95 shadow-2xl shadow-black/30 backdrop-blur-xl md:grid-cols-2 lg:grid-cols-4">{[[CalendarDays,"Günlük / Haftalık / Aylık","Esnek kiralama seçenekleri"],[ShieldCheck,"Bakımlı ve Sigortalı Araçlar","Güvenli ve konforlu sürüş"],[Clock3,"7/24 İletişim","Her an yanınızdayız"],[MapPin,"Erzurum Merkez Teslim","Kolay ulaşım, hızlı teslim"]].map(([Icon,title,text]: any)=><div key={title} className="flex gap-4 border-b border-white/10 p-6 md:border-r lg:border-b-0"><Icon className="mt-1 h-9 w-9 shrink-0 text-[#d7a84f]"/><div><h3 className="font-black text-white">{title}</h3><p className="mt-1 text-sm leading-6 text-white/55">{text}</p></div></div>)}</div></section>

      <section id="cars" className="bg-[#0b111b] px-5 py-24 text-white lg:px-10 xl:px-14"><div className="mx-auto max-w-[1440px]"><div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"><div><p className="text-sm font-black uppercase tracking-[0.35em] text-[#d7a84f]">Araç Filomuz</p><h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight md:text-5xl">İhtiyacınıza uygun aracı seçin.</h2><p className="mt-4 max-w-2xl leading-7 text-white/58">Fiyat ve müsaitlik bilgisi için seçtiğiniz araç üzerinden doğrudan WhatsApp ile iletişime geçebilirsiniz.</p></div><a href={whatsappLink("Merhaba, araç filonuz hakkında genel bilgi almak istiyorum.")} target="_blank" className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/12 px-5 py-3 font-black text-white transition hover:border-[#d7a84f] hover:text-[#d7a84f]">Tüm Araçlar İçin Bilgi Al</a></div>{loadingCars && <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/60">Araçlar yükleniyor...</div>}<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{cars.map((car)=><article key={car.id} className="group overflow-hidden rounded-3xl border border-white/10 bg-[#111a28] p-5 transition hover:-translate-y-1 hover:border-[#d7a84f]/60 hover:bg-[#151f30]"><div className="relative h-40 overflow-hidden rounded-2xl"><CarImage car={car}/></div><div className="mt-5 flex items-center justify-between gap-3"><span className="rounded-full bg-[#d7a84f] px-3 py-1 text-xs font-black text-[#0b111b]">{car.model_year || "Model"}</span><span className="text-xs font-bold uppercase tracking-widest text-white/45">{car.category || "Araç"}</span></div><h3 className="mt-4 text-xl font-black text-white">{car.title}</h3><p className="mt-1 text-sm font-medium text-white/55">{car.package || "Kiralık araç"}</p><div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-white/68"><Fuel size={16} className="text-[#d7a84f]"/> {car.fuel || "Yakıt"}</div><div className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-white/68"><Car size={16} className="text-[#d7a84f]"/> {car.transmission || car.category || "Vites"}</div></div><div className="mt-5 grid grid-cols-1 gap-3"><Link href={`/cars/${car.id}`} className="flex items-center justify-center gap-2 rounded-xl border border-[#d7a84f]/45 px-4 py-3 text-sm font-black text-[#d7a84f] transition hover:bg-[#d7a84f] hover:text-[#0b111b]"><Eye size={17}/> Detaylı İncele</Link><a href={whatsappLink(`Merhaba, ${car.model_year || ""} ${car.title} ${car.package || ""} için fiyat ve müsaitlik bilgisi almak istiyorum.`)} target="_blank" className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-black text-[#0b111b] transition hover:bg-[#d7a84f]"><MessageCircle size={17}/> WhatsApp ile Kirala</a></div></article>)}</div></div></section>

      <section id="services" className="bg-[#101827] px-5 py-24 text-white lg:px-10 xl:px-14"><div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[0.9fr_1.1fr]"><div><p className="text-sm font-black uppercase tracking-[0.35em] text-[#d7a84f]">Neden Biz?</p><h2 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">Güvenilir, sade ve hızlı kiralama.</h2><p className="mt-5 max-w-xl leading-8 text-white/58">Luxury Car Rental olarak Erzurum’da temiz araç, net iletişim ve hızlı teslimat odaklı hizmet veriyoruz.</p></div><div className="grid gap-5 sm:grid-cols-2">{[[CheckCircle2,"Temiz Araç Filosu","Araçlar düzenli olarak kontrol edilir ve teslimata hazır tutulur."],[ShieldCheck,"Güvenli Süreç","Kiralama süreci açık, anlaşılır ve güven odaklı ilerler."],[Phone,"Hızlı İletişim","Telefon veya WhatsApp üzerinden hızlıca bilgi alabilirsiniz."],[MapPin,"Merkezi Konum","Çaykara Caddesi üzerindeki ofisimizden kolay ulaşım."]].map(([Icon,title,text]: any)=><div key={title} className="rounded-3xl border border-white/10 bg-white/[0.045] p-6"><Icon className="h-9 w-9 text-[#d7a84f]"/><h3 className="mt-5 font-black text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-white/55">{text}</p></div>)}</div></div></section>

      <section id="contact" className="bg-[#0b111b] px-5 text-white lg:px-10 xl:px-14"><div className="mx-auto grid max-w-[1440px] gap-8 py-20 lg:grid-cols-[0.85fr_1fr_1.15fr]"><div><p className="text-sm font-black uppercase tracking-[0.3em] text-[#d7a84f]">İletişim</p><h2 className="mt-3 text-4xl font-black">Bize ulaşın.</h2><p className="mt-4 leading-7 text-white/58">Rezervasyon, fiyat ve araç müsaitliği için direkt arayabilir veya WhatsApp’tan yazabilirsiniz.</p></div><div className="space-y-4"><a href={`tel:${phoneMuhammed}`} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-5 transition hover:border-[#d7a84f]"><UserRound className="text-[#d7a84f]"/><div><div className="font-black">Muhammed Ağyürek</div><div className="text-white/60">0 537 746 17 30</div></div></a><a href={`tel:${phoneBatuhan}`} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-5 transition hover:border-[#d7a84f]"><UserRound className="text-[#d7a84f]"/><div><div className="font-black">Batuhan Ağyürek</div><div className="text-white/60">0 539 710 27 18</div></div></a></div><div className="rounded-3xl border border-white/10 bg-white/[0.045] p-6"><h3 className="text-xl font-black">Ofis Adresi</h3><p className="mt-4 flex gap-3 leading-7 text-white/65"><MapPin className="mt-1 shrink-0 text-[#d7a84f]"/>Çaykara Cad. Dişcilik Karşısı, Yakutiye / Erzurum</p><div className="mt-6 flex flex-col gap-3 sm:flex-row"><a href={whatsappLink("Merhaba, Luxury Car Rental araç kiralama için bilgi almak istiyorum.")} target="_blank" className="rounded-xl bg-[#d7a84f] px-5 py-3 text-center font-black text-[#0b111b] transition hover:bg-[#e5bd6c]">WhatsApp Yaz</a><a href={`tel:${phoneMuhammed}`} className="rounded-xl border border-white/15 px-5 py-3 text-center font-black text-white transition hover:border-[#d7a84f] hover:text-[#d7a84f]">Hemen Ara</a></div></div></div><footer className="border-t border-white/10 py-7 text-center text-sm text-white/42">© 2024 Luxury Car Rental. Tüm hakları saklıdır.</footer></section>
    </main>
  );
}
