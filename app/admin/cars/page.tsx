"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  LogOut,
  PencilLine,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";

type LuxuryCar = {
  id: string;
  title: string;
  brand: string | null;
  model_year: string | null;
  package: string | null;
  transmission: string | null;
  fuel: string | null;
  category: string | null;
  daily_price: string | null;
  weekly_price: string | null;
  monthly_price: string | null;
  description: string | null;
  cover_image: string | null;
  gallery: string[] | string | null;
  is_active: boolean | null;
  created_at?: string;
};

type FormState = {
  title: string;
  brand: string;
  model_year: string;
  package: string;
  transmission: string;
  fuel: string;
  category: string;
  daily_price: string;
  weekly_price: string;
  monthly_price: string;
  description: string;
  is_active: boolean;
};

const emptyForm: FormState = {
  title: "",
  brand: "",
  model_year: "",
  package: "",
  transmission: "",
  fuel: "Benzin",
  category: "",
  daily_price: "",
  weekly_price: "",
  monthly_price: "",
  description: "",
  is_active: true,
};

const BUCKET_NAME = "luxury-cars";

function cleanFileName(name: string) {
  return name
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/-+/g, "-");
}

function normalizeGallery(gallery: LuxuryCar["gallery"]) {
  if (!gallery) return [];

  if (Array.isArray(gallery)) {
    return gallery.filter(Boolean);
  }

  if (typeof gallery === "string") {
    try {
      const parsed = JSON.parse(gallery);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return gallery
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

async function uploadFile(file: File, folder: string) {
  const filePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}-${cleanFileName(file.name)}`;

  const { error } = await supabase.storage.from(BUCKET_NAME).upload(filePath, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data.publicUrl;
}

export default function AdminCarsPage() {
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [cars, setCars] = useState<LuxuryCar[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");

  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [existingCoverImage, setExistingCoverImage] = useState("");
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>([]);

  const isEditMode = Boolean(editingCarId);

  const coverPreview = useMemo(() => {
    if (!coverFile) return "";
    return URL.createObjectURL(coverFile);
  }, [coverFile]);

  const galleryPreviews = useMemo(() => {
    return galleryFiles.map((file) => ({
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
    }));
  }, [galleryFiles]);

  async function fetchCars() {
    setFetching(true);
    const { data, error } = await supabase
      .from("luxury_cars")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setCars(data as LuxuryCar[]);
    setFetching(false);
  }

  useEffect(() => {
    const isAdmin =
      window.localStorage.getItem("luxury_admin_auth") === "true" ||
      window.localStorage.getItem("luxury_admin") === "true";

    if (!isAdmin) {
      window.location.href = "/admin";
      return;
    }

    setAuthorized(true);
    setCheckingAuth(false);
    fetchCars();
  }, []);

  function handleLogout() {
    window.localStorage.removeItem("luxury_admin_auth");
    window.localStorage.removeItem("luxury_admin");
    window.location.href = "/admin";
  }

  function updateField(key: keyof FormState, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleCoverSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
  }

  function handleGallerySelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    setGalleryFiles(files);
  }

  function resetForm() {
    setForm(emptyForm);
    setCoverFile(null);
    setGalleryFiles([]);
    setEditingCarId(null);
    setExistingCoverImage("");
    setExistingGalleryImages([]);
    setMessage("");
  }

  function startEdit(car: LuxuryCar) {
    setEditingCarId(car.id);
    setForm({
      title: car.title || "",
      brand: car.brand || "",
      model_year: car.model_year || "",
      package: car.package || "",
      transmission: car.transmission || "",
      fuel: car.fuel || "Benzin",
      category: car.category || "",
      daily_price: car.daily_price || "",
      weekly_price: car.weekly_price || "",
      monthly_price: car.monthly_price || "",
      description: car.description || "",
      is_active: car.is_active ?? true,
    });
    setCoverFile(null);
    setGalleryFiles([]);
    setExistingCoverImage(car.cover_image || "");
    setExistingGalleryImages(normalizeGallery(car.gallery));
    setMessage("Düzenleme modu açıldı. Değişiklikleri yaptıktan sonra Güncelle butonuna bas.");

    setTimeout(() => {
      document.getElementById("new-car")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function removeExistingGalleryImage(imageUrl: string) {
    setExistingGalleryImages((prev) => prev.filter((item) => item !== imageUrl));
  }

  function removeSelectedGalleryFile(fileIndex: number) {
    setGalleryFiles((prev) => prev.filter((_, index) => index !== fileIndex));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim()) {
      setMessage("Araç adı zorunlu.");
      return;
    }

    setLoading(true);
    setMessage(isEditMode ? "Araç güncelleniyor..." : "Fotoğraflar yükleniyor...");

    try {
      const folder = form.title.trim().replace(/\s+/g, "-").toLowerCase();

      let finalCoverUrl = existingCoverImage;
      if (coverFile) {
        finalCoverUrl = await uploadFile(coverFile, `${folder}/cover`);
      }

      const newGalleryUrls: string[] = [];
      for (const file of galleryFiles) {
        const url = await uploadFile(file, `${folder}/gallery`);
        newGalleryUrls.push(url);
      }

      const finalGalleryUrls = [...existingGalleryImages, ...newGalleryUrls];

      const payload = {
        title: form.title.trim(),
        brand: form.brand.trim(),
        model_year: form.model_year.trim(),
        package: form.package.trim(),
        transmission: form.transmission.trim(),
        fuel: form.fuel.trim(),
        category: form.category.trim(),
        daily_price: form.daily_price.trim(),
        weekly_price: form.weekly_price.trim(),
        monthly_price: form.monthly_price.trim(),
        description: form.description.trim(),
        cover_image: finalCoverUrl,
        gallery: finalGalleryUrls,
        is_active: form.is_active,
      };

      if (isEditMode && editingCarId) {
        const { error } = await supabase
          .from("luxury_cars")
          .update(payload)
          .eq("id", editingCarId);

        if (error) throw error;
        setMessage("Araç başarıyla güncellendi. Ana sayfa ve detay sayfası otomatik yenilenecek.");
      } else {
        const { error } = await supabase.from("luxury_cars").insert(payload);
        if (error) throw error;
        setMessage("Araç başarıyla kaydedildi. Ana sayfada otomatik görünecek.");
      }

      resetForm();
      await fetchCars();
    } catch (error: any) {
      setMessage(error?.message || "İşlem sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCar(id: string) {
    const ok = window.confirm("Bu aracı silmek istiyor musun?");
    if (!ok) return;

    const { error } = await supabase.from("luxury_cars").delete().eq("id", id);
    if (error) {
      setMessage(error.message);
      return;
    }
    setCars((prev) => prev.filter((car) => car.id !== id));
    if (editingCarId === id) resetForm();
    setMessage("Araç silindi.");
  }

  async function toggleActive(car: LuxuryCar) {
    const { error } = await supabase
      .from("luxury_cars")
      .update({ is_active: !car.is_active })
      .eq("id", car.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await fetchCars();
  }

  if (checkingAuth || !authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0b111b] px-5 text-center text-white">
        <div>
          <Loader2 className="mx-auto mb-5 h-8 w-8 animate-spin text-[#d7a84f]" />
          <h1 className="text-2xl font-black">Admin kontrol ediliyor...</h1>
          <p className="mt-2 text-white/55">Giriş yapılmadıysa admin giriş ekranına yönlendirileceksiniz.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b111b] px-4 py-6 text-white sm:px-5 sm:py-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-8 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 sm:pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.35em] text-[#d7a84f]">Admin Panel</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">Araç Yönetimi</h1>
            <p className="mt-3 text-white/58">Eklediğin aktif araçlar otomatik olarak ana sayfada ve detay sayfasında görünür.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
            <Link href="/" className="rounded-xl border border-white/10 px-5 py-3 text-center font-black transition hover:border-[#d7a84f] hover:text-[#d7a84f]">
              Siteye Dön
            </Link>
            <a href="#new-car" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d7a84f] px-5 py-3 font-black text-[#0b111b] transition hover:bg-[#e5bd6c]">
              <Plus size={18} /> Yeni Araç
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 px-5 py-3 font-black text-red-200 transition hover:bg-red-500 hover:text-white"
            >
              <LogOut size={18} /> Çıkış
            </button>
          </div>
        </header>

        <form id="new-car" onSubmit={handleSubmit} className="rounded-3xl border border-white/10 bg-[#111a28] p-5 shadow-2xl shadow-black/20 md:p-7">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-black">{isEditMode ? "Aracı Düzenle" : "Yeni Araç Ekle"}</h2>
              <p className="mt-1 text-sm text-white/50">
                {isEditMode
                  ? "Mevcut bilgileri güncelle. Yeni fotoğraf seçmezsen eski fotoğraflar korunur."
                  : "Fotoğraflar bilgisayardan veya telefondan seçilir; URL yazmana gerek yok."}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 text-sm font-bold text-white/80">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => updateField("is_active", e.target.checked)}
                  className="h-4 w-4 accent-[#d7a84f]"
                />
                Aktif
              </label>

              {isEditMode && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-black text-white/70 transition hover:border-red-400 hover:text-red-200"
                >
                  <XCircle size={16} /> Düzenlemeyi İptal Et
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <input className="input" placeholder="Araç adı" value={form.title} onChange={(e) => updateField("title", e.target.value)} />
            <input className="input" placeholder="Marka" value={form.brand} onChange={(e) => updateField("brand", e.target.value)} />
            <input className="input" placeholder="Model yılı" value={form.model_year} onChange={(e) => updateField("model_year", e.target.value)} />
            <input className="input" placeholder="Motor / Paket" value={form.package} onChange={(e) => updateField("package", e.target.value)} />
            <input className="input" placeholder="Yakıt" value={form.fuel} onChange={(e) => updateField("fuel", e.target.value)} />
            <input className="input" placeholder="Vites" value={form.transmission} onChange={(e) => updateField("transmission", e.target.value)} />
            <input className="input" placeholder="Kategori" value={form.category} onChange={(e) => updateField("category", e.target.value)} />
            <input className="input" placeholder="Günlük fiyat" value={form.daily_price} onChange={(e) => updateField("daily_price", e.target.value)} />
            <input className="input" placeholder="Haftalık fiyat" value={form.weekly_price} onChange={(e) => updateField("weekly_price", e.target.value)} />
            <input className="input" placeholder="Aylık fiyat" value={form.monthly_price} onChange={(e) => updateField("monthly_price", e.target.value)} />
          </div>

          <textarea
            className="input mt-4 min-h-28 w-full resize-y"
            placeholder="Araç açıklaması"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <label className="group cursor-pointer rounded-3xl border border-dashed border-white/15 bg-[#0b111b] p-5 transition hover:border-[#d7a84f]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 font-black"><UploadCloud className="text-[#d7a84f]" /> Kapak Fotoğrafı Seç</p>
                  <p className="mt-1 text-sm text-white/50">
                    {isEditMode ? "Yeni kapak seçersen mevcut kapak değişir." : "Ana sayfadaki kartta görünecek fotoğraf."}
                  </p>
                </div>
                <span className="rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-white/60">Tek foto</span>
              </div>
              <input type="file" accept="image/*" onChange={handleCoverSelect} className="hidden" />

              {coverPreview ? (
                <img src={coverPreview} alt="Yeni kapak önizleme" className="mt-5 h-56 w-full rounded-2xl object-cover" />
              ) : existingCoverImage ? (
                <img src={existingCoverImage} alt="Mevcut kapak" className="mt-5 h-56 w-full rounded-2xl object-cover" />
              ) : null}

              {coverFile && <p className="mt-3 text-sm text-[#d7a84f]">Yeni kapak seçildi: {coverFile.name}</p>}
              {isEditMode && existingCoverImage && !coverFile && <p className="mt-3 text-sm text-white/50">Mevcut kapak korunacak.</p>}
            </label>

            <div className="rounded-3xl border border-dashed border-white/15 bg-[#0b111b] p-5 transition hover:border-[#d7a84f]">
              <label className="group cursor-pointer">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-2 font-black"><ImagePlus className="text-[#d7a84f]" /> Galeri Fotoğrafları Seç</p>
                    <p className="mt-1 text-sm text-white/50">
                      {isEditMode
                        ? "Yeni seçilen fotoğraflar mevcut galeriye eklenir. İstersen mevcut fotoğrafları aşağıdan kaldırabilirsin."
                        : "Detay sayfasında görünecek çoklu fotoğraflar."}
                    </p>
                  </div>
                  <span className="rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-white/60">Çoklu seçim</span>
                </div>
                <input type="file" accept="image/*" multiple onChange={handleGallerySelect} className="hidden" />
              </label>

              {existingGalleryImages.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 text-sm font-black text-white/70">Mevcut Galeri</p>
                  <div className="grid grid-cols-3 gap-3">
                    {existingGalleryImages.map((image) => (
                      <div key={image} className="relative overflow-hidden rounded-xl">
                        <img src={image} alt="Mevcut galeri" className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeExistingGalleryImage(image)}
                          className="absolute right-1 top-1 rounded-full bg-red-500 px-2 py-1 text-xs font-black text-white"
                        >
                          Sil
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {galleryPreviews.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 text-sm font-black text-[#d7a84f]">Yeni Seçilen Fotoğraflar</p>
                  <div className="grid grid-cols-3 gap-3">
                    {galleryPreviews.map((file, index) => (
                      <div key={`${file.name}-${file.size}`} className="relative overflow-hidden rounded-xl">
                        <img src={file.url} alt={file.name} className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeSelectedGalleryFile(index)}
                          className="absolute right-1 top-1 rounded-full bg-red-500 px-2 py-1 text-xs font-black text-white"
                        >
                          Sil
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-[#d7a84f]">{galleryFiles.length} yeni fotoğraf seçildi.</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#d7a84f] px-7 py-4 font-black text-[#0b111b] transition hover:bg-[#e5bd6c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              {loading ? "Kaydediliyor" : isEditMode ? "Güncelle" : "Kaydet"}
            </button>
            {message && <p className="text-sm font-semibold text-white/70">{message}</p>}
          </div>
        </form>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-black">Kayıtlı Araçlar</h2>
            {fetching && <Loader2 className="animate-spin text-[#d7a84f]" />}
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {cars.map((car) => (
              <article key={car.id} className="overflow-hidden rounded-3xl border border-white/10 bg-[#111a28] p-5">
                <div className="relative h-48 overflow-hidden rounded-2xl bg-[#0b111b]">
                  {car.cover_image ? (
                    <img src={car.cover_image} alt={car.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center"><Car className="h-16 w-16 text-white/30" /></div>
                  )}
                  <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-black ${car.is_active ? "bg-emerald-400 text-[#0b111b]" : "bg-white/15 text-white"}`}>
                    {car.is_active ? "Aktif" : "Pasif"}
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d7a84f]">{car.category || "Araç"}</p>
                  <h3 className="mt-2 text-xl font-black">{car.title}</h3>
                  <p className="mt-1 text-sm text-white/55">{car.model_year} • {car.package}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold text-white/70">
                    <div className="rounded-xl bg-white/5 p-3">Günlük<br /><span className="text-[#d7a84f]">{car.daily_price || "-"}</span></div>
                    <div className="rounded-xl bg-white/5 p-3">Haftalık<br /><span className="text-[#d7a84f]">{car.weekly_price || "-"}</span></div>
                    <div className="rounded-xl bg-white/5 p-3">Aylık<br /><span className="text-[#d7a84f]">{car.monthly_price || "-"}</span></div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href={`/cars/${car.id}`} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-black transition hover:border-[#d7a84f] hover:text-[#d7a84f]">
                      <Eye size={16} /> Detay
                    </Link>
                    <button onClick={() => startEdit(car)} className="inline-flex items-center gap-2 rounded-xl border border-[#d7a84f]/35 px-4 py-3 text-sm font-black text-[#d7a84f] transition hover:bg-[#d7a84f] hover:text-[#0b111b]">
                      <PencilLine size={16} /> Düzenle
                    </button>
                    <button onClick={() => toggleActive(car)} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-black transition hover:border-[#d7a84f] hover:text-[#d7a84f]">
                      <CheckCircle2 size={16} /> {car.is_active ? "Pasif Yap" : "Aktif Yap"}
                    </button>
                    <button onClick={() => deleteCar(car.id)} className="inline-flex items-center gap-2 rounded-xl border border-red-400/20 px-4 py-3 text-sm font-black text-red-300 transition hover:bg-red-500 hover:text-white">
                      <Trash2 size={16} /> Sil
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <style jsx>{`
        .input {
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #0b111b;
          border-radius: 14px;
          padding: 14px 16px;
          color: white;
          outline: none;
        }
        .input::placeholder {
          color: rgba(255, 255, 255, 0.44);
        }
        .input:focus {
          border-color: #d7a84f;
          box-shadow: 0 0 0 3px rgba(215, 168, 79, 0.12);
        }
      `}</style>
    </main>
  );
}
