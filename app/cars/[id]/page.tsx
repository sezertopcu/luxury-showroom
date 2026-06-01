"use client";

import {
  ArrowLeft,
  CalendarDays,
  Car,
  Fuel,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

const phoneMuhammed = "05377461730";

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
  gallery?: string[] | string | null;
  is_active?: boolean | null;
};

function whatsappLink(message: string, phone = phoneMuhammed) {
  return `https://wa.me/90${phone.slice(1)}?text=${encodeURIComponent(message)}`;
}

function normalizeGallery(gallery: LuxuryCar["gallery"]) {
  if (!gallery) return [];

  if (Array.isArray(gallery)) {
    return gallery.filter(Boolean);
  }

  if (typeof gallery === "string") {
    try {
      const parsed = JSON.parse(gallery);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean);
      }
    } catch {
      return gallery
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

export default function CarDetailPage() {
  const params = useParams<{ id: string }>();
  const carId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [car, setCar] = useState<LuxuryCar | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    async function loadCar() {
      if (!carId) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const cleanId = decodeURIComponent(carId).trim();

      const { data, error } = await supabase
        .from("luxury_cars")
        .select("*")
        .eq("id", cleanId)
        .maybeSingle();

      if (error) {
        console.error("Araç detay çekme hatası:", error.message);
        setCar(null);
        setLoading(false);
        return;
      }

      if (data) {
        const item = data as LuxuryCar;
        const galleryImages = normalizeGallery(item.gallery);
        const firstImage = item.cover_image || galleryImages[0] || "";

        setCar(item);
        setSelectedImage(firstImage);
      } else {
        setCar(null);
      }

      setLoading(false);
    }

    loadCar();
  }, [carId]);

  const images = useMemo(() => {
    if (!car) return [];
    const galleryImages = normalizeGallery(car.gallery);
    return [car.cover_image, ...galleryImages].filter(Boolean) as string[];
  }, [car]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0b111b] px-5 text-center text-white">
        <div>
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/15 border-t-[#d7a84f]" />
          <p className="font-black">Araç bilgileri yükleniyor...</p>
        </div>
      </main>
    );
  }

  if (!car) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0b111b] px-5 text-center text-white">
        <div className="rounded-3xl border border-white/10 bg-[#111a28] p-8">
          <h1 className="text-3xl font-black">Araç bulunamadı.</h1>
          <p className="mt-3 max-w-md text-white/55">
            Bu araç kaldırılmış olabilir veya bağlantı hatalı açılmış olabilir.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#d7a84f] px-5 py-3 font-black text-[#0b111b]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </main>
    );
  }

  const titleLine = `${car.model_year || ""} ${car.title || ""} ${car.package || ""}`.trim();

  return (
    <main className="min-h-screen bg-[#0b111b] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b111b]/95 px-5 py-5 backdrop-blur lg:px-10">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-black text-white/75 transition hover:text-[#d7a84f]"
          >
            <ArrowLeft size={18} /> Ana Sayfa
          </Link>

          <a
            href={whatsappLink(`Merhaba, ${titleLine} için rezervasyon yapmak istiyorum.`)}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full bg-[#d7a84f] px-5 py-3 font-black text-[#0b111b] transition hover:bg-[#e5bd6c]"
          >
            <MessageCircle size={17} /> WhatsApp Rezervasyon
          </a>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
        <div>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111a28]">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={car.title}
                className="h-[320px] w-full object-cover md:h-[520px]"
              />
            ) : (
              <div className="flex h-[320px] items-center justify-center md:h-[520px]">
                <Car className="h-24 w-24 text-white/25" />
              </div>
            )}
          </div>

          {images.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-3 md:grid-cols-5">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={`overflow-hidden rounded-2xl border transition ${
                    selectedImage === image ? "border-[#d7a84f]" : "border-white/10"
                  }`}
                >
                  <img src={image} alt={car.title} className="h-24 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="rounded-3xl border border-white/10 bg-[#111a28] p-6 lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-black uppercase tracking-[0.3em] text-[#d7a84f]">
            {car.model_year || "Model"} • {car.category || "Araç"}
          </p>

          <h1 className="mt-3 text-4xl font-black md:text-5xl">{car.title}</h1>
          <p className="mt-2 text-xl text-white/65">{car.package || car.brand || ""}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              [Fuel, "Yakıt", car.fuel || "-"],
              [Car, "Vites", car.transmission || "-"],
              [ShieldCheck, "Sınıf", car.category || "-"],
              [CalendarDays, "Model", car.model_year || "-"],
            ].map(([Icon, label, value]: any) => (
              <div key={label} className="rounded-2xl bg-white/[0.055] p-4">
                <Icon className="mb-3 h-6 w-6 text-[#d7a84f]" />
                <p className="text-xs font-bold uppercase tracking-widest text-white/35">{label}</p>
                <p className="mt-1 font-black">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-[#d7a84f]/25 bg-[#d7a84f]/10 p-5">
            <h2 className="text-xl font-black text-[#d7a84f]">Kiralama Seçenekleri</h2>

            <div className="mt-4 space-y-3">
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/60">Günlük</span>
                <strong>{car.daily_price ? `${car.daily_price} ₺` : "İletişime geçin"}</strong>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/60">Haftalık</span>
                <strong>{car.weekly_price ? `${car.weekly_price} ₺` : "İletişime geçin"}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Aylık</span>
                <strong>{car.monthly_price ? `${car.monthly_price} ₺` : "İletişime geçin"}</strong>
              </div>
            </div>
          </div>

          <p className="mt-6 leading-8 text-white/62">
            {car.description ||
              "Bu araç için detaylı fiyat, müsaitlik ve kiralama koşulları hakkında bilgi almak için bizimle iletişime geçebilirsiniz."}
          </p>

          <div className="mt-6 grid gap-3">
            <a
              href={whatsappLink(`Merhaba, ${titleLine} için günlük/haftalık/aylık kiralama bilgisi almak istiyorum.`)}
              target="_blank"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d7a84f] px-5 py-4 font-black text-[#0b111b] transition hover:bg-[#e5bd6c]"
            >
              <MessageCircle size={18} /> WhatsApp ile Kirala
            </a>

            <a
              href={`tel:${phoneMuhammed}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-4 font-black text-white transition hover:border-[#d7a84f] hover:text-[#d7a84f]"
            >
              <Phone size={18} /> Hemen Ara
            </a>
          </div>

          <div className="mt-6 flex gap-3 rounded-2xl bg-white/[0.045] p-4 text-sm text-white/58">
            <MapPin className="shrink-0 text-[#d7a84f]" />
            Çaykara Cad. Dişcilik Karşısı, Yakutiye / Erzurum
          </div>
        </aside>
      </section>
    </main>
  );
}
