import { useMemo, useState, useEffect } from 'react'
import {
  LayoutDashboard, Users, FileCheck2, CreditCard, MessageCircle, ChartNoAxesCombined,
  Bell, Search, Menu, X, ChevronRight, ArrowUpRight, ArrowDownRight,
  GraduationCap, BookOpenCheck, Clock3, CheckCircle2, CircleAlert, FileText,
  UploadCloud, Download, Printer, Plus, Filter, CalendarDays, Phone, Mail,
  ShieldCheck, Sparkles, Send, Eye, MoreHorizontal, CircleHelp, LogIn, LogOut, Home,
  WalletCards, ClipboardList, Check, XCircle, Info, Copy, ArrowRight,
  RefreshCw, CheckCheck, MapPin, AlertTriangle, Globe, ArrowLeft, ExternalLink,
  Award, Building2, HelpCircle, Lock, Shield
} from 'lucide-react'

// Initial dummy applicants conforming to SOT §5
const INITIAL_APPLICANTS = [
  {
    id: 'HM-2026-0018',
    name: 'Aisyah Putri Ramadhani',
    nik: '3201234567890001',
    program: 'Tahfidz Al-Qur’an',
    date: '22 Okt 2026',
    status: 'Menunggu',
    payment: 'Menunggu',
    phone: '081234567890',
    email: 'aisyah.putri@email.com',
    school: 'SMP Harapan Bangsa',
    initial: 'AP',
    tone: 'blue'
  },
  {
    id: 'HM-2026-0017',
    name: 'Muhammad Rayyan',
    nik: '3201234567890002',
    program: 'Reguler',
    date: '22 Okt 2026',
    status: 'Terverifikasi',
    payment: 'Lunas',
    phone: '081987654321',
    email: 'm.rayyan@email.com',
    school: 'MTs Al-Ikhlas',
    initial: 'MR',
    tone: 'purple'
  },
  {
    id: 'HM-2026-0016',
    name: 'Nadia Zahra',
    nik: '3201234567890003',
    program: 'Tahfidz Al-Qur’an',
    date: '21 Okt 2026',
    status: 'Perlu revisi',
    payment: 'Menunggu',
    phone: '081311223344',
    email: 'nadia.zahra@email.com',
    school: 'SMP Negeri 1 Cisarua',
    initial: 'NZ',
    tone: 'orange'
  },
  {
    id: 'HM-2026-0015',
    name: 'Ahmad Fathan',
    nik: '3201234567890004',
    program: 'Reguler',
    date: '21 Okt 2026',
    status: 'Terverifikasi',
    payment: 'Lunas',
    phone: '081555667788',
    email: 'ahmad.fathan@email.com',
    school: 'SMP IT Bina Insan',
    initial: 'AF',
    tone: 'green'
  },
  {
    id: 'HM-2026-0014',
    name: 'Salsabila Nurul Hidayah',
    nik: '3201234567890005',
    program: 'Bahasa Arab',
    date: '20 Okt 2026',
    status: 'Menunggu',
    payment: 'Menunggu',
    phone: '085712345678',
    email: 'salsa.nurul@email.com',
    school: 'MTs Nurul Iman',
    initial: 'SN',
    tone: 'pink'
  },
]

// Navigasi Khusus Portal Pendaftaran Santri
const santriNav = [
  {
    group: 'ALUR PENDAFTARAN',
    items: [
      ['Beranda Pendaftaran', 'home', Home],
      ['Form Pendaftaran', 'register', ClipboardList],
      ['Upload Berkas', 'documents', UploadCloud],
      ['Form Pembayaran', 'payment', CreditCard],
      ['Cetak Kartu Santri', 'card', Printer],
    ]
  }
]

// Navigasi Khusus Panel Panitia PPDB
const adminNav = [
  {
    group: 'PANEL PANITIA PPDB',
    items: [
      ['Dashboard Admin', 'dashboard', LayoutDashboard],
      ['Data Pendaftar', 'applicants', Users],
      ['Validasi Berkas & Bayar', 'validation', FileCheck2],
      ['WhatsApp Gateway', 'whatsapp', MessageCircle],
      ['Laporan Rekapitulasi', 'reports', ChartNoAxesCombined],
    ]
  }
]

const money = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

// Reusable UI Components
function Badge({ children, kind = 'blue' }) {
  const styles = {
    blue: 'bg-blue-50 text-blue-700 border border-blue-200/60',
    green: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
    yellow: 'bg-amber-50 text-amber-700 border border-amber-200/60',
    red: 'bg-rose-50 text-rose-700 border border-rose-200/60',
    gray: 'bg-slate-100 text-slate-600 border border-slate-200/60',
    purple: 'bg-violet-50 text-violet-700 border border-violet-200/60',
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[kind] || styles.blue}`}>
      {children}
    </span>
  )
}

function Button({ children, variant = 'primary', onClick, className = '', type = 'button', disabled = false }) {
  const v =
    variant === 'primary'
      ? 'bg-brand-700 text-white hover:bg-brand-900 shadow-sm focus:ring-2 focus:ring-brand-500/20'
      : variant === 'outline'
      ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
      : variant === 'ghost'
      ? 'bg-blue-50 text-brand-700 hover:bg-blue-100'
      : variant === 'secondary'
      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      : variant === 'danger'
      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
      : 'bg-brand-700 text-white'

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${v} ${className}`}
    >
      {children}
    </button>
  )
}

function Field({ label, placeholder, type = 'text', value, onChange, options, required = false, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">
        <span>
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
        {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
      </span>
      {options ? (
        <select className="field cursor-pointer" value={value} onChange={onChange} required={required}>
          <option value="">Pilih {label.toLowerCase()}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="field"
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
        />
      )}
    </label>
  )
}

function SectionTitle({ eyebrow, title, desc, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[.18em] text-brand-600">{eyebrow}</p>}
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        {desc && <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">{desc}</p>}
      </div>
      {action && <div className="no-print">{action}</div>}
    </div>
  )
}

function Stat({ label, value, change, icon: Icon, color = 'blue', trend = 'up' }) {
  return (
    <div className="panel p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div
          className={`rounded-2xl p-3 ${
            color === 'yellow'
              ? 'bg-amber-50 text-amber-600'
              : color === 'green'
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-blue-50 text-brand-700'
          }`}
        >
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-700">
        {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} className="text-rose-600" />}
        <span className={trend === 'down' ? 'text-rose-600' : ''}>{change}</span>
        <span className="font-normal text-slate-400">dari periode lalu</span>
      </p>
    </div>
  )
}

function ApplicantTable({ rows = [], compact = false, onSelect, onValidate }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[740px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 bg-slate-50/50">
            <th className="px-5 py-3 font-semibold">Nama pendaftar</th>
            <th className="px-4 py-3 font-semibold">Program</th>
            <th className="px-4 py-3 font-semibold">Tanggal</th>
            <th className="px-4 py-3 font-semibold">Status berkas</th>
            <th className="px-4 py-3 font-semibold">Pembayaran</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                Tidak ada data pendaftar yang cocok dengan pencarian / filter.
              </td>
            </tr>
          ) : (
            rows.map((a) => (
              <tr key={a.id} className="hover:bg-blue-50/30 transition">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`avatar ${a.tone}`}>{a.initial}</div>
                    <div>
                      <p className="font-semibold text-slate-800">{a.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{a.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-slate-600 font-medium">{a.program}</td>
                <td className="px-4 py-4 text-slate-500">{a.date}</td>
                <td className="px-4 py-4">
                  <Badge kind={a.status === 'Terverifikasi' ? 'green' : a.status === 'Perlu revisi' ? 'red' : 'yellow'}>
                    {a.status}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <Badge kind={a.payment === 'Lunas' ? 'green' : 'gray'}>{a.payment}</Badge>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => onSelect?.(a)}
                      aria-label={`Detail data ${a.name}`}
                      title="Lihat Aksi Detail Simulasi"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-blue-50 hover:text-brand-700 transition"
                    >
                      <Eye size={13} /> Detail
                    </button>
                    {onValidate && (
                      <button
                        onClick={() => onValidate?.(a)}
                        title="Buka Validasi"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-brand-700 transition"
                      >
                        <FileCheck2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      {!compact && (
        <div className="flex flex-wrap items-center justify-between border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 gap-3">
          <span>Menampilkan {rows.length} pendaftar (data dummy prototype)</span>
          <div className="flex items-center gap-1.5">
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50" disabled>
              Sebelumnya
            </button>
            <button className="rounded-lg border border-brand-700 bg-brand-700 px-3 py-1.5 text-white font-bold">1</button>
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50">2</button>
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50">Berikutnya</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ----------------------------------------------------
// F02: Landing Page PPDB (Standalone Public Website View)
// ----------------------------------------------------
function PublicLandingPage({ go }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const scrollTo = (id) => {
    setMobileNavOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Banner Notice for Prototype Mode Switcher */}
      <div className="bg-slate-900 px-4 py-2 text-center text-xs text-slate-300 border-b border-slate-800 flex flex-wrap items-center justify-center gap-2">
        <span className="flex items-center gap-1 text-sun font-semibold">
          <Globe size={13} /> Website Publik PPDB Ponpes Humairah
        </span>
        <span className="hidden sm:inline text-slate-500">•</span>
        <button
          onClick={() => go('register')}
          className="text-xs font-semibold text-blue-300 hover:text-white underline inline-flex items-center gap-1"
        >
          Portal Calon Santri <ArrowRight size={12} />
        </button>
        <span className="hidden sm:inline text-slate-500">•</span>
        <button
          onClick={() => go('login')}
          className="text-xs font-bold text-amber-300 hover:text-white underline inline-flex items-center gap-1"
        >
          <Lock size={12} /> Login Panitia PPDB
        </button>
      </div>

      {/* Public Sticky Navbar Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md md:px-8">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="brand-mark">
              <GraduationCap size={24} />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                humairah<span className="text-brand-700">.</span>
              </span>
              <p className="text-[10px] font-bold tracking-[.18em] text-slate-400 uppercase">
                PONDOK PESANTREN ISLAM
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-brand-700 hover:text-brand-900 transition">
              Beranda
            </button>
            <button onClick={() => scrollTo('programs-section')} className="hover:text-brand-700 transition">
              Program Santri
            </button>
            <button onClick={() => scrollTo('flow-section')} className="hover:text-brand-700 transition">
              Alur PPDB
            </button>
            <button onClick={() => scrollTo('fees-section')} className="hover:text-brand-700 transition">
              Biaya & Syarat
            </button>
            <button onClick={() => scrollTo('features-section')} className="hover:text-brand-700 transition">
              Keunggulan
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => go('login')}
              className="!border-slate-200 !text-slate-700 hover:!bg-slate-100 !px-3.5"
            >
              <Lock size={14} className="text-brand-700" /> Login Admin
            </Button>
            <Button
              onClick={() => go('register')}
              className="!bg-brand-700 !text-white hover:!bg-brand-900 font-bold shadow-sm"
            >
              Daftar Sekarang <ChevronRight size={16} />
            </Button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden hover:bg-slate-50"
            aria-label="Toggle Public Menu"
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileNavOpen && (
          <div className="border-t border-slate-100 py-4 px-2 space-y-2 lg:hidden">
            <button onClick={() => scrollTo('programs-section')} className="block w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 rounded-lg">
              Program Santri
            </button>
            <button onClick={() => scrollTo('flow-section')} className="block w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 rounded-lg">
              Alur PPDB
            </button>
            <button onClick={() => scrollTo('fees-section')} className="block w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 rounded-lg">
              Biaya & Syarat
            </button>
            <button onClick={() => scrollTo('features-section')} className="block w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 rounded-lg">
              Keunggulan
            </button>
            <div className="pt-3 flex flex-col gap-2 border-t border-slate-100">
              <Button onClick={() => go('register')} className="w-full">
                Daftar Santri Baru
              </Button>
              <Button variant="outline" onClick={() => go('login')} className="w-full">
                <Lock size={15} /> Login Panitia Admin
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Public Body Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-16">
        {/* Hero Section */}
        <section className="hero relative overflow-hidden rounded-[32px] p-8 text-white md:p-14 shadow-soft">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="relative z-10 max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
              <Sparkles size={14} className="text-sun" /> PENERIMAAN SANTRI BARU 2026/2027
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              Mulai perjalanan ilmu dan adab bersama <span className="text-sun">Ponpes Humairah.</span>
            </h1>
            <p className="mt-6 text-sm leading-7 text-blue-100 md:text-base max-w-xl">
              Mencetak generasi muslim pembelajar yang berakhlak mulia, hafal Al-Qur’an, fasih berbahasa Arab, dan unggul dalam prestasi akademik.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button onClick={() => go('register')} className="!bg-sun !text-slate-900 hover:!bg-yellow-400 font-extrabold !px-6 !py-3">
                Daftar Santri Baru <ChevronRight size={18} />
              </Button>
              <Button
                variant="outline"
                onClick={() => scrollTo('programs-section')}
                className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20 backdrop-blur-sm !px-5"
              >
                Pelajari Program
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-blue-100">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-sun" /> Pendaftaran 100% Online
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-sun" /> Biaya Terbuka & Transparan
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-sun" /> Notifikasi WhatsApp Resmi
              </span>
            </div>
          </div>

          {/* Right Highlight Box */}
          <div className="relative z-10 mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3 md:absolute md:bottom-12 md:right-12 md:mt-0 md:w-[320px] md:grid-cols-1">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-blue-100">Gelombang Aktif</p>
              <p className="mt-1 text-lg font-bold text-white">Gelombang 1</p>
              <p className="mt-1 text-xs text-blue-200">1 Oktober – 30 November 2026</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-blue-100">Pilihan Jenjang</p>
              <p className="mt-1 text-lg font-bold text-white">3 Program Unggulan</p>
              <p className="mt-1 text-xs text-blue-200">Tahfidz, Reguler & Bahasa Arab</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-blue-100">Kemudahan Layanan</p>
              <p className="mt-1 text-lg font-bold text-white">4 Langkah Mandiri</p>
              <p className="mt-1 text-xs text-blue-200">Formulir, Berkas, Pembayaran, Kartu</p>
            </div>
          </div>
        </section>

        {/* Programs Section */}
        <section id="programs-section" className="scroll-mt-28">
          <SectionTitle
            eyebrow="Pilihan Pendidikan"
            title="Program Pendidikan Ponpes Humairah"
            desc="Dirancang komprehensif untuk membimbing potensi spiritual, intelektual, dan bahasa santri secara seimbang."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Tahfidz Al-Qur’an',
                desc: 'Bimbingan intensif hafalan 30 juz bersanad, tahsin makharijul huruf, penguatan muraja’ah berkala, dan pembiasaan adab Qur’ani.',
                icon: BookOpenCheck,
                quota: 'Kuota: 60 Santri',
                highlights: ['Target 30 Juz Bersanad', 'Ujian Tasmi’ Terbuka', 'Karantina Tahfidz'],
              },
              {
                title: 'Program Reguler',
                desc: 'Pendidikan terpadu perpaduan kurikulum nasional Kemenag/Kemendikbud dan kurikulum kepesantrenan untuk bekal studi lanjutan.',
                icon: GraduationCap,
                quota: 'Kuota: 90 Santri',
                highlights: ['Kurikulum Nasional Unggul', 'Bahasa Asing & Sains', 'Ekstrakurikuler Pilihan'],
              },
              {
                title: 'Bahasa Arab Intensif',
                desc: 'Penguasaan kaidah nahwu, shorof, percakapan harian aktif, serta kajian literatur kitab kuning klasik dan kontemporer.',
                icon: MessageCircle,
                quota: 'Kuota: 30 Santri',
                highlights: ['Bi’ah Lughawiyyah (Lingkungan Bahasa)', 'Kajian Kitab Kuning', 'Debat & Pidato Bahasa'],
              },
            ].map((item) => (
              <div className="panel p-7 flex flex-col justify-between hover:border-brand-400 transition hover:shadow-md" key={item.title}>
                <div>
                  <div className="mb-4 inline-flex rounded-2xl bg-blue-50 p-3.5 text-brand-700">
                    <item.icon size={26} />
                  </div>
                  <h3 className="font-bold text-xl text-slate-900">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-500">{item.desc}</p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    {item.highlights.map((h) => (
                      <div key={h} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <Check size={14} className="text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <Badge kind="blue">{item.quota}</Badge>
                  </div>
                </div>
                <Button
                  onClick={() => go('register')}
                  className="mt-7 w-full !bg-brand-700 !text-white hover:!bg-brand-900 font-bold"
                >
                  Pilih Program Ini <ChevronRight size={16} />
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* 4-Step Registration Flow */}
        <section id="flow-section" className="scroll-mt-28 panel p-7 md:p-10">
          <SectionTitle
            eyebrow="Panduan Pendaftaran"
            title="Alur Pendaftaran Calon Santri Baru"
            desc="Empat langkah mudah registrasi online calon santri dari formulir hingga pencetakan kartu tanda peserta."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mt-8">
            {[
              {
                step: '01',
                title: 'Isi Formulir',
                desc: 'Lengkapi biodata diri calon santri, data orang tua/wali, dan tentukan pilihan program studi.',
                target: 'register',
                btnText: 'Buka Formulir',
              },
              {
                step: '02',
                title: 'Upload Dokumen',
                desc: 'Unggah file pas foto, scan Kartu Keluarga, Akta Kelahiran, dan dokumen keterangan sekolah asal.',
                target: 'documents',
                btnText: 'Upload Berkas',
              },
              {
                step: '03',
                title: 'Pembayaran Formulir',
                desc: 'Transfer biaya pendaftaran sebesar Rp150.000 ke rekening resmi atau scan QRIS dan unggah bukti transfer.',
                target: 'payment',
                btnText: 'Lihat Tagihan',
              },
              {
                step: '04',
                title: 'Cetak Kartu Tanda Masuk',
                desc: 'Dapatkan kartu tanda peserta PPDB resmi ber-QR code untuk dibawa saat jadwal observasi/wawancara.',
                target: 'card',
                btnText: 'Pratinjau Kartu',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-6 hover:bg-blue-50/40 hover:border-blue-200 transition"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-base font-bold text-white mb-4 shadow-sm">
                    {s.step}
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{s.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{s.desc}</p>
                </div>
                <button
                  onClick={() => go(s.target)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  {s.btnText} <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Fees and Requirements */}
        <section id="fees-section" className="scroll-mt-28 grid gap-6 lg:grid-cols-2">
          <div className="panel p-7 md:p-8">
            <SectionTitle
              eyebrow="Transparansi Biaya"
              title="Rincian Biaya Pendaftaran Formulir"
              desc="Biaya resmi untuk seleksi masuk calon santri baru Ponpes Humairah."
            />
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 mt-5">
              <div className="flex justify-between py-2.5 text-sm text-slate-600">
                <span>Biaya Formulir Pendaftaran PPDB</span>
                <span className="font-semibold text-slate-900">Rp 100.000</span>
              </div>
              <div className="flex justify-between py-2.5 text-sm text-slate-600">
                <span>Administrasi Berkas & Ujian Observasi</span>
                <span className="font-semibold text-slate-900">Rp 50.000</span>
              </div>
              <div className="flex justify-between pt-3.5 text-base font-bold text-brand-700">
                <span>Total Biaya Awal</span>
                <span>Rp 150.000</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              *Biaya daftar ulang (uang pangkal dan SPP) diinformasikan setelah pengumuman hasil kelulusan observasi.
            </p>
            <Button onClick={() => go('payment')} className="mt-6">
              Lihat Tata Cara Pembayaran <ChevronRight size={16} />
            </Button>
          </div>

          <div className="panel p-7 md:p-8">
            <SectionTitle
              eyebrow="Persyaratan Santri"
              title="Persyaratan Dokumen & Berkas"
              desc="Dokumen yang perlu disiapkan oleh calon santri dan orang tua/wali."
            />
            <ul className="mt-5 space-y-3.5 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Pas foto resmi santri terbaru ukuran 3x4 latar belakang merah/biru (format JPG/PNG).</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Scan / foto asli Kartu Keluarga (KK) yang masih berlaku.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Scan / foto asli Akta Kelahiran calon santri.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Scan Ijazah atau Surat Keterangan Lulus (SKL) dari sekolah/madrasah asal.</span>
              </li>
            </ul>
            <Button variant="outline" onClick={() => go('documents')} className="mt-6">
              Upload Berkas Sekarang <ChevronRight size={16} />
            </Button>
          </div>
        </section>

        {/* Features / Why Humairah */}
        <section id="features-section" className="scroll-mt-28">
          <SectionTitle
            eyebrow="Keunggulan Pondok"
            title="Mengapa Memilih Ponpes Humairah?"
            desc="Lingkungan islami asri dan asatidz berpengalaman untuk membentuk generasi tangguh."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mt-6">
            {[
              {
                title: 'Asatidz Berkompeten',
                desc: 'Dibimbing oleh ustadz dan ustadzah alumni pesantren terkemuka dalam dan luar negeri.',
                icon: Award,
              },
              {
                title: 'Kurikulum Seimbang',
                desc: 'Memadukan ketauhidan, adab salafush shalih, penguasaan bahasa, dan ilmu pengetahuan umum.',
                icon: GraduationCap,
              },
              {
                title: 'Lingkungan Kondusif',
                desc: 'Lokasi pesantren di Cisarua, Bogor dengan udara sejuk, asri, dan jauh dari kebisingan kota.',
                icon: Building2,
              },
              {
                title: 'Keamanan & Asrama Nyaman',
                desc: 'Pengawasan santri 24 jam dengan fasilitas asrama, masjid representatif, dan sanitasi bersih.',
                icon: ShieldCheck,
              },
            ].map((f) => (
              <div className="panel p-6" key={f.title}>
                <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-brand-700">
                  <f.icon size={22} />
                </div>
                <h4 className="font-bold text-slate-900 text-base">{f.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Call to Action Banner */}
        <section className="panel flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-12 bg-gradient-to-r from-brand-900 via-brand-700 to-blue-600 text-white shadow-soft rounded-[28px]">
          <div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-sun">
              KUOTA TERBATAS GELOMBANG 1
            </span>
            <h3 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Daftarkan Putra-Putri Anda Hari Ini
            </h3>
            <p className="mt-2 text-sm text-blue-100 max-w-xl">
              Dapatkan prioritas seleksi dan bimbingan langsung dari tim panitia penerimaan santri baru.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button
              onClick={() => go('register')}
              className="!bg-sun !text-slate-900 hover:!bg-yellow-400 font-extrabold !px-6 !py-3"
            >
              Mulai Pendaftaran Online <ChevronRight size={17} />
            </Button>
            <Button
              variant="outline"
              onClick={() => go('login')}
              className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
            >
              Portal Panitia PPDB
            </Button>
          </div>
        </section>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-200/80 bg-white px-5 py-12 md:px-8 mt-16">
        <div className="mx-auto max-w-7xl grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="brand-mark">
                <GraduationCap size={22} />
              </div>
              <span className="text-xl font-black text-slate-900">Ponpes Humairah</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              Pondok Pesantren Islam Humairah menyelenggarakan pendidikan santri berbasis tahfidz Al-Qur’an, adab islami, dan keilmuan kontemporer.
            </p>
            <div className="text-xs text-slate-500 space-y-1">
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-brand-600 shrink-0" /> Jl. Pesantren No. 12, Cisarua, Bogor, Jawa Barat
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-brand-600 shrink-0" /> WhatsApp Panitia: 0812-3456-7890 (08.00 - 16.00 WIB)
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3">Tautan Calon Santri</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button onClick={() => go('register')} className="hover:text-brand-700">Form Pendaftaran</button>
              </li>
              <li>
                <button onClick={() => go('documents')} className="hover:text-brand-700">Upload Dokumen</button>
              </li>
              <li>
                <button onClick={() => go('payment')} className="hover:text-brand-700">Instruksi Pembayaran</button>
              </li>
              <li>
                <button onClick={() => go('card')} className="hover:text-brand-700">Cetak Kartu Santri</button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3">Akses Panitia</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button onClick={() => go('login')} className="hover:text-brand-700 font-semibold text-brand-700 flex items-center gap-1.5">
                  <Lock size={13} /> Login Panitia Admin
                </button>
              </li>
              <li>
                <button onClick={() => go('dashboard')} className="hover:text-brand-700">Dashboard PPDB</button>
              </li>
              <li>
                <button onClick={() => go('reports')} className="hover:text-brand-700">Laporan Rekapitulasi</button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-7xl border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-3">
          <p>© 2026 PPDB Ponpes Humairah · Prototype Front-End SOT v0.1.0</p>
          <div className="flex gap-4">
            <span>Privasi & Keamanan (Simulasi)</span>
            <span>Panduan Calon Santri</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ----------------------------------------------------
// F07: Login Admin (Dedicated Standalone Screen)
// ----------------------------------------------------
function Login({ go, onLoginSuccess }) {
  const [email, setEmail] = useState('admin@humairah.sch.id')
  const [pass, setPass] = useState('admin123')
  const [showForgotModal, setShowForgotModal] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()
    onLoginSuccess?.()
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 md:p-8">
      {/* Top Bar Switcher */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between pb-6">
        <button
          onClick={() => go('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-700 transition"
        >
          <ArrowLeft size={15} /> Kembali ke Web Publik
        </button>
        <button
          onClick={() => go('register')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
        >
          Buka Pendaftaran Calon Santri <ArrowRight size={14} />
        </button>
      </div>

      {/* Main Login Box */}
      <div className="mx-auto my-auto grid max-w-4xl w-full overflow-hidden rounded-[32px] bg-white shadow-soft md:grid-cols-2 border border-slate-100">
        {/* Left Side Art / Branding */}
        <div className="login-art p-8 text-white md:p-12 flex flex-col justify-between">
          <div>
            <div className="inline-flex rounded-2xl bg-white/15 p-3.5 backdrop-blur-xs">
              <ShieldCheck size={32} className="text-sun" />
            </div>
            <h2 className="mt-8 text-3xl font-extrabold tracking-tight">Portal Panitia PPDB</h2>
            <p className="mt-3 text-sm leading-6 text-blue-100">
              Sistem manajemen internal penerimaan santri baru Pondok Pesantren Humairah tahun ajaran 2026/2027.
            </p>

            <div className="mt-10 space-y-4 text-sm text-blue-100">
              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-sun shrink-0" />
                Monitoring pendaftar harian terpusat
              </p>
              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-sun shrink-0" />
                Validasi berkas & bukti transfer santri
              </p>
              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-sun shrink-0" />
                Simulasi pesan WhatsApp gateway resmi
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-white/10 p-4 text-xs text-blue-100 border border-white/10">
            <span className="font-bold text-sun">Akses Akun Demo:</span> Kredensial telah disiapkan otomatis di form samping untuk pengujian antarmuka.
          </div>
        </div>

        {/* Right Form */}
        <form className="p-8 md:p-12 flex flex-col justify-between" onSubmit={handleLogin}>
          <div>
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-slate-900">ADMIN HUMAIRA</h3>
              <p className="mt-1 text-xs text-slate-500">Gunakan kredensial admin Anda untuk mengelola data pendaftar.</p>
            </div>

            <div className="space-y-4">
              <Field
                label="Email Panitia PPDB"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Field
                label="Kata Sandi"
                type="password"
                placeholder="Masukkan kata sandi"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-300 text-brand-600" />
                Ingat saya di perangkat ini
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="font-semibold text-brand-700 hover:underline"
              >
                Lupa sandi?
              </button>
            </div>

            <Button type="submit" className="mt-6 w-full !py-3">
              Masuk ke Dashboard Admin <ChevronRight size={17} />
            </Button>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-4 text-center">
            <p className="text-[11px] leading-relaxed text-slate-400">
              Simulasi autentikasi front-end lokal. Data kredensial tidak dikirimkan ke server nyata (SOT §8).
            </p>
          </div>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Lock size={18} className="text-brand-700" /> Pemulihan Kata Sandi
            </h4>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              Pada tahap prototype UI ini, sistem autentikasi riil dan reset password belum terhubung ke backend server
              (sesuai batasan SOT §8: Di luar scope). Anda dapat langsung mengklik tombol <strong>Masuk ke Dashboard Admin</strong> menggunakan kredensial dummy yang telah terisi.
            </p>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => setShowForgotModal(false)}>Mengerti</Button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Copyright */}
      <div className="text-center text-xs text-slate-400 pt-6">
        © 2026 PPDB Ponpes Humairah · Panel Administrasi Panitia
      </div>
    </div>
  )
}

// ----------------------------------------------------
// F03: Form Pendaftaran (Portal Calon Santri)
// ----------------------------------------------------
function Register({ go, onAddApplicant }) {
  const [form, setForm] = useState({
    name: '',
    nik: '',
    birth: '',
    gender: 'Laki-laki',
    program: 'Tahfidz Al-Qur’an',
    phone: '',
    email: '',
    school: '',
    address: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name || !form.phone) {
      alert('Mohon isi nama lengkap dan nomor WhatsApp terlebih dahulu.')
      return
    }

    const newId = `HM-2026-00${Math.floor(Math.random() * 80 + 20)}`
    const initials = form.name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()

    const newRecord = {
      id: newId,
      name: form.name,
      nik: form.nik || '3201000000000000',
      program: form.program || 'Reguler',
      date: 'Hari ini',
      status: 'Menunggu',
      payment: 'Menunggu',
      phone: form.phone,
      email: form.email || 'santri@example.com',
      school: form.school || 'SMP/MTs Asal',
      initial: initials || 'ST',
      tone: 'blue',
    }

    onAddApplicant?.(newRecord)
    setSubmitted(true)
  }

  return (
    <>
      <SectionTitle
        eyebrow="Langkah 1 dari 4"
        title="Formulir Pendaftaran Calon Santri"
        desc="Isi identitas calon santri dan nomor kontak orang tua/wali dengan data simulasi."
      />

      {submitted ? (
        <div className="panel p-8 text-center max-w-xl mx-auto">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Formulir Berhasil Disimulasikan!</h3>
          <p className="mt-2 text-sm text-slate-500">
            Data calon santri <strong>{form.name}</strong> telah tersimpan sementara pada memori prototype lokal.
          </p>
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            Catatan Prototype: Data ini disimpan di state browser lokal (belum dikirim ke database backend).
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => go('documents')}>
              Lanjut ke Upload Berkas <ChevronRight size={16} />
            </Button>
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              Edit Kembali
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="panel p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-brand-700">
                <ClipboardList size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Data Calon Santri Baru</h3>
                <p className="text-xs text-slate-500">Tahap 1 · Data Diri & Pilihan Program</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Kelengkapan Form:</span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-brand-700">25% (Langkah 1)</span>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Nama Lengkap Calon Santri"
              placeholder="Contoh: Aisyah Putri Ramadhani"
              value={form.name}
              onChange={update('name')}
              required
              hint="Sesuai akta kelahiran"
            />
            <Field
              label="NIK Calon Santri"
              placeholder="16 digit NIK"
              value={form.nik}
              onChange={update('nik')}
              hint="16 digit angka"
            />
            <Field
              label="Tanggal Lahir"
              type="date"
              value={form.birth}
              onChange={update('birth')}
            />
            <Field
              label="Jenis Kelamin"
              options={['Laki-laki', 'Perempuan']}
              value={form.gender}
              onChange={update('gender')}
            />
            <Field
              label="Pilihan Program"
              options={['Tahfidz Al-Qur’an', 'Reguler', 'Bahasa Arab']}
              value={form.program}
              onChange={update('program')}
              required
            />
            <Field
              label="Asal Sekolah / Madrasah"
              placeholder="Contoh: SMP Negeri 1 / MTs Al-Falah"
              value={form.school}
              onChange={update('school')}
            />
            <Field
              label="Nomor WhatsApp Orang Tua / Wali"
              placeholder="081234567890"
              value={form.phone}
              onChange={update('phone')}
              required
              hint="Untuk notifikasi PPDB"
            />
            <Field
              label="Email Aktif Orang Tua / Wali"
              type="email"
              placeholder="wali.santri@email.com"
              value={form.email}
              onChange={update('email')}
            />
            <label className="block md:col-span-2">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Alamat Lengkap Domisili</span>
              <textarea
                className="field min-h-24 resize-y"
                placeholder="Nama jalan, RT/RW, Dusun, Desa/Kelurahan, Kecamatan, Kabupaten/Kota"
                value={form.address}
                onChange={update('address')}
              />
            </label>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <Button variant="outline" onClick={() => go('landing')}>
              Kembali ke Web Publik
            </Button>
            <div className="flex gap-2">
              <Button type="submit">
                Simpan & Lanjut Unggah Berkas <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </form>
      )}
    </>
  )
}

// ----------------------------------------------------
// F04: Upload Berkas (Portal Calon Santri)
// ----------------------------------------------------
function Documents({ go }) {
  const [selected, setSelected] = useState({
    photo: 'pas_foto_santri_3x4.jpg',
    kk: 'scan_kartu_keluarga.pdf',
  })
  const [savedNotice, setSavedNotice] = useState(false)

  const docTypes = [
    { id: 'photo', name: 'Pas Foto Calon Santri', desc: 'Format JPG/PNG latar biru/merah, maks 2MB', required: true },
    { id: 'kk', name: 'Kartu Keluarga (KK)', desc: 'Scan asli atau fotokopi jelas format PDF/JPG', required: true },
    { id: 'akta', name: 'Akta Kelahiran', desc: 'Scan asli akta kelahiran calon santri format PDF/JPG', required: true },
    { id: 'ijazah', name: 'Ijazah / Surat Keterangan Lulus', desc: 'Scan surat keterangan dari sekolah asal', required: false },
  ]

  const totalRequired = docTypes.length
  const selectedCount = docTypes.filter((d) => selected[d.id]).length
  const percent = Math.round((selectedCount / totalRequired) * 100)

  const handleFileChange = (id, e) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelected((prev) => ({ ...prev, [id]: `${file.name} (${Math.round(file.size / 1024)} KB)` }))
      setSavedNotice(false)
    }
  }

  const removeFile = (id) => {
    setSelected((prev) => {
      const copy = { ...prev }
      delete copy[id]
      return copy
    })
    setSavedNotice(false)
  }

  return (
    <>
      <SectionTitle
        eyebrow="Langkah 2 dari 4"
        title="Upload Berkas Persyaratan"
        desc="Pilih berkas dokumen persyaratan calon santri. Pada tahap prototype UI ini berkas hanya disimulasikan di browser."
      />

      <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="panel p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900">Dokumen Wajib & Pendukung</h3>
              <p className="mt-0.5 text-xs text-slate-500">Mendukung format PDF, JPG, atau PNG (Maks 2 MB)</p>
            </div>
            <Badge kind={selectedCount === totalRequired ? 'green' : 'yellow'}>
              {selectedCount} dari {totalRequired} dokumen dipilih
            </Badge>
          </div>

          <div className="space-y-3.5">
            {docTypes.map((doc) => {
              const isSelected = Boolean(selected[doc.id])
              return (
                <div
                  key={doc.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                    isSelected
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-dashed border-slate-200 hover:border-brand-400 hover:bg-blue-50/30'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`rounded-xl p-3 shrink-0 ${
                        isSelected ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-brand-700'
                      }`}
                    >
                      <UploadCloud size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">{doc.name}</p>
                        {doc.required && <span className="text-[10px] font-bold text-rose-500">*Wajib</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400 truncate">
                        {isSelected ? (
                          <span className="font-medium text-emerald-700">Terpilih: {selected[doc.id]}</span>
                        ) : (
                          doc.desc
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {isSelected ? (
                      <>
                        <Badge kind="green">Siap (lokal)</Badge>
                        <button
                          type="button"
                          onClick={() => removeFile(doc.id)}
                          aria-label={`Hapus pilihan ${doc.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        >
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-blue-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-blue-100 transition">
                        <Plus size={14} />
                        Pilih Berkas
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => handleFileChange(doc.id, e)}
                        />
                      </label>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {savedNotice && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 border border-emerald-200">
              <CheckCircle2 size={16} className="shrink-0" />
              Status berkas disimpan sementara di memori browser. Siap lanjut ke pembayaran.
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => go('register')}>
              Kembali ke Formulir
            </Button>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setSavedNotice(true)}
              >
                Simpan Sementara
              </Button>
              <Button onClick={() => go('payment')}>
                Lanjut ke Pembayaran <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-4">
          <div className="panel p-6">
            <div className="mb-4 inline-flex rounded-xl bg-amber-50 p-3 text-amber-600">
              <CircleAlert size={20} />
            </div>
            <h3 className="font-bold text-slate-900">Petunjuk Upload Berkas</h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-500">
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                Pastikan teks pada scan dokumen terbaca jelas dan tidak buram.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                Gunakan nama file yang rapi (contoh: kk_santri.pdf).
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                Maksimal ukuran file masing-masing adalah 2 MB.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                Berkas akan divalidasi oleh panitia PPDB pada tahap verifikasi.
              </li>
            </ul>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Kelengkapan Berkas</span>
                <span>{percent}%</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand-700 transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                {selectedCount >= 3 ? 'Berkas inti telah lengkap.' : 'Lengkapi minimal berkas bertanda wajib.'}
              </p>
            </div>
          </div>

          <div className="panel p-4 bg-blue-50/50 border-blue-100 text-xs text-brand-900">
            <p className="font-bold flex items-center gap-1.5">
              <Info size={14} /> Batasan Prototype UI
            </p>
            <p className="mt-1 text-slate-600 leading-relaxed">
              Berkas yang Anda pilih disimpan dalam state memori browser dan tidak diunggah ke server nyata (SOT §2).
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F05: Form Pembayaran (Portal Calon Santri)
// ----------------------------------------------------
function Payment({ go }) {
  const [method, setMethod] = useState('Transfer Bank')
  const [selectedBank, setSelectedBank] = useState('BSI')
  const [proofFile, setProofFile] = useState(null)
  const [copied, setCopied] = useState(false)
  const [sentNotice, setSentNotice] = useState(false)

  const copyAccount = (text) => {
    navigator.clipboard?.writeText?.(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const bankAccounts = {
    BSI: { name: 'Bank Syariah Indonesia (BSI)', no: '7144-8899-21', holder: 'PPDB Ponpes Humairah' },
    Mandiri: { name: 'Bank Mandiri', no: '133-00-9876543-1', holder: 'Yayasan Ponpes Humairah' },
    BRI: { name: 'Bank Rakyat Indonesia (BRI)', no: '0123-01-002233-50-8', holder: 'PPDB Humairah' },
  }

  return (
    <>
      <SectionTitle
        eyebrow="Langkah 3 dari 4"
        title="Biaya & Bukti Pembayaran Pendaftaran"
        desc="Informasi rincian biaya pendaftaran formulir dan simulasi konfirmasi bukti transfer."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900 text-base">Rincian Tagihan Pendaftaran</h3>
          <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <div className="flex justify-between py-2 text-sm text-slate-600">
              <span>Biaya Formulir Pendaftaran PPDB</span>
              <span className="font-medium text-slate-900">{money(100000)}</span>
            </div>
            <div className="flex justify-between py-2 text-sm text-slate-600">
              <span>Administrasi & Tes Potensi Masuk</span>
              <span className="font-medium text-slate-900">{money(50000)}</span>
            </div>
            <div className="flex justify-between pt-3 text-base font-bold text-brand-700">
              <span>Total Pembayaran</span>
              <span>{money(150000)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="mt-6">
            <p className="mb-3 text-sm font-bold text-slate-800">Pilih Metode Pembayaran</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {['Transfer Bank', 'E-Wallet / QRIS'].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    method === m ? 'border-brand-600 bg-blue-50/60 ring-2 ring-brand-100' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 text-sm">{m}</span>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        method === m ? 'border-brand-600 bg-brand-600' : 'border-slate-300'
                      }`}
                    >
                      {method === m && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {m === 'Transfer Bank' ? 'Transfer via ATM/Mobile Banking' : 'Pindai barcode QRIS resmi'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Bank / QRIS Details */}
          {method === 'Transfer Bank' ? (
            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex gap-2 mb-3">
                {Object.keys(bankAccounts).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBank(b)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      selectedBank === b ? 'bg-brand-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <div className="space-y-1 text-xs">
                <p className="text-slate-400 font-medium">{bankAccounts[selectedBank].name}</p>
                <div className="flex items-center justify-between">
                  <span className="text-base font-mono font-bold text-slate-900">
                    {bankAccounts[selectedBank].no}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyAccount(bankAccounts[selectedBank].no)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
                  >
                    {copied ? <CheckCheck size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    {copied ? 'Tersalin' : 'Salin No. Rek'}
                  </button>
                </div>
                <p className="text-slate-500">a.n. {bankAccounts[selectedBank].holder}</p>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
              <p className="text-xs font-bold text-slate-700 mb-2">QRIS Ponpes Humairah (Simulasi)</p>
              <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-xl border border-slate-300 bg-white p-2">
                <div className="grid h-24 w-24 grid-cols-6 gap-1 bg-slate-100 p-1">
                  {Array.from({ length: 36 }, (_, i) => (
                    <span
                      key={i}
                      className={`${[0, 1, 4, 5, 6, 11, 14, 19, 24, 29, 30, 31, 34, 35].includes(i) ? 'bg-slate-900' : 'bg-white'}`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Dukungan: BCA Mobile, GoPay, OVO, ShopeePay, DANA</p>
            </div>
          )}

          {/* Upload Proof */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <span className="mb-2 block text-sm font-bold text-slate-800">Upload Bukti Transfer / Pembayaran</span>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 p-4 hover:border-brand-500 hover:bg-blue-50/20 transition">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-brand-700">
                  <UploadCloud size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {proofFile ? proofFile.name : 'Pilih file screenshot bukti transfer'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {proofFile ? `${Math.round(proofFile.size / 1024)} KB · Siap disimulasikan` : 'JPG, PNG, atau PDF (maks 2MB)'}
                  </p>
                </div>
              </div>
              <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs">
                Browse
              </span>
              <input
                type="file"
                className="hidden"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) setProofFile(f)
                }}
              />
            </label>
          </div>

          {sentNotice && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 border border-emerald-200">
              <CheckCircle2 size={16} className="shrink-0" />
              Simulasi pengiriman bukti transfer berhasil. Admin dapat memeriksa melalui modul Validasi.
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <Button variant="outline" onClick={() => go('documents')}>
              Kembali ke Berkas
            </Button>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setSentNotice(true)
                }}
              >
                Simulasikan Upload
              </Button>
              <Button onClick={() => go('card')}>
                Lanjut ke Cetak Kartu <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Info Box */}
        <div className="space-y-4">
          <div className="panel overflow-hidden">
            <div className="bg-gradient-to-br from-brand-900 via-brand-700 to-blue-600 p-6 text-white">
              <WalletCards size={26} />
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-blue-100">Total Biaya Pendaftaran</p>
              <p className="mt-1 text-3xl font-extrabold">{money(150000)}</p>
              <p className="mt-2 text-xs text-blue-100">Status: Menunggu Konfirmasi</p>
            </div>
            <div className="p-6">
              <p className="text-sm font-bold text-slate-900">Alur Konfirmasi Pembayaran</p>
              <ol className="mt-3 space-y-2.5 text-xs text-slate-500">
                <li className="flex gap-2">
                  <span className="font-bold text-brand-700">1.</span> Lakukan transfer sesuai nominal pas.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-brand-700">2.</span> Simpan resi / tangkapan layar pembayaran.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-brand-700">3.</span> Unggah pada form bukti di samping.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-brand-700">4.</span> Panitia PPDB memvalidasi status pembayaran.
                </li>
              </ol>

              <div className="mt-5 rounded-xl bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-800 border border-amber-200">
                <span className="font-bold">Perhatian:</span> Prototype ini tidak terhubung ke payment gateway perbankan nyata (SOT §2).
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F06: Cetak Kartu (Portal Calon Santri)
// ----------------------------------------------------
function CardPage({ currentApplicant = INITIAL_APPLICANTS[0], go }) {
  return (
    <>
      <SectionTitle
        eyebrow="Langkah 4 dari 4"
        title="Kartu Tanda Pendaftaran Santri"
        desc="Pratinjau kartu pendaftaran resmi calon santri. Gunakan tombol cetak untuk mencetak kartu menggunakan dialog print browser."
        action={
          <div className="flex gap-2">
            <Button onClick={() => window.print()} className="print-keep">
              <Printer size={16} /> Cetak Kartu Sekarang
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-3xl">
        {/* Printable Card Area */}
        <div className="print-card overflow-hidden rounded-[26px] border border-blue-100 bg-white shadow-soft">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-brand-900 via-brand-700 to-blue-600 px-7 py-6 text-white">
            <div className="flex items-center gap-3.5">
              <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-xs">
                <GraduationCap size={28} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-[.18em] text-blue-100 uppercase">
                  PENERIMAAN SANTRI BARU (PPDB)
                </p>
                <h3 className="text-xl font-extrabold tracking-tight">PONDOK PESANTREN HUMAIRAH</h3>
                <p className="text-xs text-blue-200">Jl. Pesantren No. 12, Cisarua, Bogor, Jawa Barat</p>
              </div>
            </div>
            <div className="rounded-xl bg-sun px-3.5 py-2 text-center text-slate-900 shadow-xs">
              <p className="text-[10px] font-extrabold uppercase tracking-wider">TAHUN AJARAN</p>
              <p className="text-sm font-black">2026 / 2027</p>
            </div>
          </div>

          {/* Card Body */}
          <div className="grid gap-6 p-7 md:grid-cols-[1fr_160px] md:p-9">
            <div>
              <div className="flex items-center gap-2">
                <Badge kind="green">Pendaftaran Terdata</Badge>
                <Badge kind="blue">Gelombang 1</Badge>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
                {currentApplicant.name}
              </h2>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">No. Registrasi:</span>
                <span className="text-xl font-mono font-black tracking-widest text-brand-700">
                  {currentApplicant.id}
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
                {[
                  ['Program Pilihan', currentApplicant.program],
                  ['NIK Santri', currentApplicant.nik || '3201234567890001'],
                  ['Asal Sekolah', currentApplicant.school || 'SMP Harapan Bangsa'],
                  ['Tanggal Terdaftar', currentApplicant.date],
                  ['No. WhatsApp Wali', currentApplicant.phone || '081234567890'],
                  ['Status Berkas', currentApplicant.status],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-[11px] text-slate-400 font-medium">{label}</p>
                    <p className="mt-0.5 text-xs font-bold text-slate-800">{val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Photo & QR Box */}
            <div className="flex flex-col items-center justify-start border-t border-slate-100 pt-5 md:border-t-0 md:pt-0 md:border-l md:pl-6">
              <div className="flex h-36 w-28 items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 text-brand-700">
                <div className="text-center">
                  <Users size={32} className="mx-auto text-brand-400" />
                  <span className="mt-1 block text-[10px] font-semibold text-brand-600">Foto 3x4</span>
                </div>
              </div>

              {/* Decorative QR Code */}
              <div className="mt-4 flex flex-col items-center">
                <div className="grid h-20 w-20 grid-cols-5 gap-0.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                  {Array.from({ length: 25 }, (_, i) => (
                    <span
                      key={i}
                      className={`${
                        [0, 1, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 20, 21, 23].includes(i)
                          ? 'bg-slate-900'
                          : 'bg-white'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[10px] font-mono text-slate-400 uppercase tracking-wider">QR VERIFIKASI</p>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-blue-100 bg-blue-50/50 px-7 py-4 text-xs text-slate-500">
            <span>Bawa kartu cetak ini saat mengikuti sesi wawancara & observasi santri.</span>
            <span className="font-bold text-brand-700">PPDB HUMAIRAH · VALIDASI 2026</span>
          </div>
        </div>

        {/* Disclaimer below card */}
        <div className="mt-5 text-center text-xs text-slate-400 no-print">
          <p>Format cetak didukung penuh oleh browser printer (A4 / F4). Data pada kartu ini adalah data simulasi prototype.</p>
          <div className="mt-3 flex justify-center gap-3">
            <Button variant="outline" onClick={() => go('landing')}>
              Selesai & Ke Web Publik
            </Button>
            <Button variant="secondary" onClick={() => go('login')}>
              Masuk ke Area Panitia
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F08: Dashboard Admin (Panel Panitia)
// ----------------------------------------------------
function Dashboard({ applicantsList, go, onSelectApplicant }) {
  const total = applicantsList.length
  const waitingDocs = applicantsList.filter((a) => a.status === 'Menunggu').length
  const paid = applicantsList.filter((a) => a.payment === 'Lunas').length
  const revision = applicantsList.filter((a) => a.status === 'Perlu revisi').length

  return (
    <>
      <SectionTitle
        eyebrow="Monitoring Panitia PPDB"
        title="Dashboard Utama PPDB"
        desc="Pantau ringkasan metrik penerimaan santri baru, tren harian, dan antrean validasi."
        action={
          <div className="flex gap-2">
            <Button variant="outline">
              <CalendarDays size={16} /> Gelombang 1 (2026/2027)
            </Button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Pendaftar" value="128" change="+18,4%" icon={Users} />
        <Stat
          label="Berkas Menunggu"
          value={waitingDocs > 0 ? `${waitingDocs + 22}` : '24'}
          change="+6 pendaftar"
          icon={FileCheck2}
          color="yellow"
        />
        <Stat
          label="Pembayaran Lunas"
          value={paid > 0 ? `${paid + 84}` : '86'}
          change="+12,8%"
          icon={CreditCard}
          color="green"
        />
        <Stat
          label="Perlu Tindak Lanjut"
          value={revision > 0 ? `${revision + 16}` : '17'}
          change="4 prioritas"
          icon={Clock3}
          color="yellow"
          trend="down"
        />
      </div>

      {/* Charts Section */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        {/* Trend Bar Chart */}
        <div className="panel p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Aktivitas Pendaftaran Harian</h3>
              <p className="mt-0.5 text-xs text-slate-400">Statistik 7 hari terakhir · data simulasi</p>
            </div>
            <Badge>7 Hari Terakhir</Badge>
          </div>
          <div className="flex h-48 items-end gap-3 border-b border-l border-slate-100 px-3 pb-0 pt-4">
            {[36, 48, 40, 66, 53, 82, 72].map((v, i) => (
              <div className="flex h-full flex-1 flex-col items-center justify-end gap-2" key={i}>
                <div
                  className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-brand-700 to-blue-400 transition hover:opacity-80"
                  style={{ height: `${v}%` }}
                />
                <span className="pb-2 text-[10px] text-slate-400">
                  {['Jum', 'Sab', 'Min', 'Sen', 'Sel', 'Rab', 'Kam'][i]}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Rata-rata pendaftaran harian: <strong>14 calon santri</strong></span>
            <span>Total minggu ini: <strong>42 pendaftar</strong></span>
          </div>
        </div>

        {/* Status Distribution Donut */}
        <div className="panel p-5">
          <h3 className="font-bold text-slate-900">Distribusi Status Pendaftar</h3>
          <p className="mt-0.5 text-xs text-slate-400">Total 128 pendaftar terdata</p>

          <div
            className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-full"
            style={{
              background: 'conic-gradient(#1747b5 0 54%, #f4c84a 54% 76%, #34d399 76% 91%, #e2e8f0 91% 100%)',
            }}
          >
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white shadow-inner">
              <span className="text-2xl font-black text-slate-800">128</span>
              <span className="text-[10px] text-slate-400">Santri</span>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-xs">
            {[
              ['Terverifikasi', '69', 'bg-brand-700'],
              ['Menunggu Verifikasi', '28', 'bg-sun'],
              ['Perlu Revisi', '19', 'bg-emerald-400'],
              ['Belum Lengkap', '12', 'bg-slate-200'],
            ].map(([label, n, color]) => (
              <div key={label} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                <span className="flex-1 text-slate-600">{label}</span>
                <strong className="text-slate-800">{n}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Applicants Table */}
      <div className="panel mt-5">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900">Pendaftar Terbaru Membutuhkan Tindakan</h3>
            <p className="mt-0.5 text-xs text-slate-400">Daftar calon santri masuk yang siap divalidasi</p>
          </div>
          <Button variant="ghost" onClick={() => go('applicants')}>
            Lihat Semua Pendaftar <ArrowUpRight size={16} />
          </Button>
        </div>
        <ApplicantTable
          compact
          rows={applicantsList.slice(0, 4)}
          onSelect={onSelectApplicant}
          onValidate={() => go('validation')}
        />
      </div>
    </>
  )
}

// ----------------------------------------------------
// F09: Data Pendaftar (Panel Panitia)
// ----------------------------------------------------
function Applicants({ applicantsList, go, onSelectApplicant }) {
  const [query, setQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua status')
  const [filterProgram, setFilterProgram] = useState('Semua program')
  const [exportNotice, setExportNotice] = useState(false)

  const rows = useMemo(() => {
    return applicantsList.filter((a) => {
      const matchQuery =
        a.name.toLowerCase().includes(query.toLowerCase()) ||
        a.id.toLowerCase().includes(query.toLowerCase()) ||
        a.program.toLowerCase().includes(query.toLowerCase())

      const matchStatus = filterStatus === 'Semua status' || a.status === filterStatus
      const matchProgram = filterProgram === 'Semua program' || a.program === filterProgram

      return matchQuery && matchStatus && matchProgram
    })
  }, [applicantsList, query, filterStatus, filterProgram])

  return (
    <>
      <SectionTitle
        eyebrow="Database Pendaftaran"
        title="Tabel Data Calon Santri"
        desc="Kelola, cari, saring, dan periksa detail seluruh calon santri yang mendaftar di PPDB Ponpes Humairah."
        action={
          <Button onClick={() => go('register')}>
            <Plus size={16} /> Tambah Pendaftar
          </Button>
        }
      />

      <div className="panel">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
          {/* Search Input */}
          <div className="relative min-w-[240px] flex-1">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              className="field pl-10"
              placeholder="Cari nama, no. registrasi, atau program..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <select
            className="field w-auto min-w-40 cursor-pointer"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {['Semua status', 'Menunggu', 'Terverifikasi', 'Perlu revisi'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Program Filter */}
          <select
            className="field w-auto min-w-40 cursor-pointer"
            value={filterProgram}
            onChange={(e) => setFilterProgram(e.target.value)}
          >
            {['Semua program', 'Tahfidz Al-Qur’an', 'Reguler', 'Bahasa Arab'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Export Button */}
          <Button
            variant="outline"
            onClick={() => {
              setExportNotice(true)
              setTimeout(() => setExportNotice(false), 4000)
            }}
          >
            <Download size={16} /> Ekspor Data
          </Button>
        </div>

        {/* Notice on Export */}
        {exportNotice && (
          <div className="mx-5 mt-4 flex items-center justify-between rounded-xl bg-blue-50 p-3 text-xs text-brand-900 border border-blue-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-brand-600 shrink-0" />
              Simulasi Ekspor: {rows.length} baris data disiapkan dalam format spreadsheet (simulasi demo).
            </span>
            <button onClick={() => setExportNotice(false)} className="text-slate-400 hover:text-slate-700">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Table */}
        <ApplicantTable
          rows={rows}
          onSelect={onSelectApplicant}
          onValidate={() => go('validation')}
        />
      </div>
    </>
  )
}

// ----------------------------------------------------
// F10: Validasi Berkas & Pembayaran (Panel Panitia)
// ----------------------------------------------------
function Validation({ applicantsList, onUpdateStatus, go }) {
  const [tab, setTab] = useState('Berkas')
  const [previewItem, setPreviewItem] = useState(null)
  const [validationAlert, setValidationAlert] = useState(null)

  const pendingList = applicantsList.filter((a) =>
    tab === 'Berkas' ? a.status !== 'Terverifikasi' : a.payment !== 'Lunas'
  )

  const handleAction = (applicantId, type) => {
    if (tab === 'Berkas') {
      const newStatus = type === 'approve' ? 'Terverifikasi' : 'Perlu revisi'
      onUpdateStatus(applicantId, { status: newStatus })
      setValidationAlert({
        id: applicantId,
        msg: `Berkas calon santri ditandai: ${newStatus} (simulasi lokal).`,
        kind: type === 'approve' ? 'green' : 'red',
      })
    } else {
      const newPayment = type === 'approve' ? 'Lunas' : 'Menunggu'
      onUpdateStatus(applicantId, { payment: newPayment })
      setValidationAlert({
        id: applicantId,
        msg: `Status pembayaran ditandai: ${newPayment} (simulasi lokal).`,
        kind: type === 'approve' ? 'green' : 'yellow',
      })
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Pemeriksaan Berkas & Tagihan"
        title="Validasi Panitia PPDB"
        desc="Verifikasi keabsahan dokumen persyaratan dan bukti transfer pendaftaran calon santri."
      />

      {/* Tabs */}
      <div className="mb-5 flex gap-2">
        {['Berkas', 'Pembayaran'].map((t) => (
          <button
            type="button"
            onClick={() => {
              setTab(t)
              setValidationAlert(null)
            }}
            key={t}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              tab === t ? 'bg-brand-700 text-white shadow-xs' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t === 'Berkas' ? 'Validasi Dokumen Berkas' : 'Validasi Bukti Pembayaran'}
          </button>
        ))}
      </div>

      {validationAlert && (
        <div
          className={`mb-5 flex items-center justify-between rounded-xl p-3 text-xs font-semibold border ${
            validationAlert.kind === 'green'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : validationAlert.kind === 'red'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          <span>{validationAlert.msg}</span>
          <button onClick={() => setValidationAlert(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {pendingList.length === 0 ? (
        <div className="panel p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
            <CheckCheck size={28} />
          </div>
          <h4 className="font-bold text-slate-900">Semua Item {tab} Sudah Divalidasi</h4>
          <p className="mt-1 text-xs text-slate-500">Tidak ada antrean tertunda untuk modul {tab.toLowerCase()}.</p>
          <Button variant="outline" className="mt-4" onClick={() => go('applicants')}>
            Lihat di Data Pendaftar
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {pendingList.map((a) => (
            <div className="panel p-5 flex flex-col justify-between" key={a.id}>
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`avatar ${a.tone}`}>{a.initial}</div>
                    <div>
                      <h4 className="font-bold text-slate-900">{a.name}</h4>
                      <p className="text-xs text-slate-400">
                        {a.id} · <span className="font-medium text-slate-600">{a.program}</span>
                      </p>
                    </div>
                  </div>
                  <Badge kind={tab === 'Berkas' ? (a.status === 'Perlu revisi' ? 'red' : 'yellow') : 'yellow'}>
                    {tab === 'Berkas' ? a.status : a.payment}
                  </Badge>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <FileText size={16} className="text-brand-700" />
                      {tab === 'Berkas' ? 'Dokumen: KK, Akta, Pas Foto' : 'Bukti Transfer Bank · Rp150.000'}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewItem({ applicant: a, type: tab })}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
                    >
                      <Eye size={13} /> Pratinjau
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {tab === 'Berkas'
                      ? 'Format JPG/PDF · Diunggah pada periode pendaftaran 2026/2027.'
                      : 'Transfer via BSI · Ref: TRX-20261022-89 · Sesuai nominal formulir.'}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 flex gap-2">
                <Button className="flex-1" onClick={() => handleAction(a.id, 'approve')}>
                  <Check size={15} /> Setujui {tab}
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => handleAction(a.id, 'reject')}>
                  <XCircle size={15} /> Minta Revisi
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-slate-900">
                  Pratinjau {previewItem.type} — {previewItem.applicant.name}
                </h4>
                <p className="text-xs text-slate-400">{previewItem.applicant.id}</p>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
              {previewItem.type === 'Berkas' ? (
                <div className="space-y-3">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-brand-700">
                    <FileText size={36} />
                  </div>
                  <p className="font-bold text-sm text-slate-800">Scan_KK_dan_Akta_{previewItem.applicant.initial}.pdf</p>
                  <p className="text-xs text-slate-500">Ukuran: 1.2 MB · Dokumen terbaca jelas · Latar pas foto polos</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <CreditCard size={36} />
                  </div>
                  <p className="font-bold text-sm text-slate-800">Bukti_Transfer_BSI_Rp150000.jpg</p>
                  <p className="text-xs text-slate-500">Rekening Tujuan: BSI 7144-8899-21 · Nominal: Rp150.000 (Pas)</p>
                </div>
              )}
              <div className="mt-4 rounded-lg bg-amber-50 p-2.5 text-[11px] text-amber-800">
                Data simulasi front-end. Tidak ada file sungguhan yang disimpan di server.
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPreviewItem(null)}>
                Tutup Pratinjau
              </Button>
              <Button
                onClick={() => {
                  handleAction(previewItem.applicant.id, 'approve')
                  setPreviewItem(null)
                }}
              >
                Setujui Sekarang
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ----------------------------------------------------
// F11: WhatsApp Gateway (Panel Panitia)
// ----------------------------------------------------
function WhatsApp({ applicantsList }) {
  const [phone, setPhone] = useState('6281234567890')
  const [recipientName, setRecipientName] = useState('Aisyah Putri Ramadhani')
  const [template, setTemplate] = useState('registration')
  const [message, setMessage] = useState(
    'Assalamu’alaikum, pendaftaran PPDB Ponpes Humairah calon santri Aisyah Putri Ramadhani telah kami terima. Nomor pendaftaran: HM-2026-0018. Silakan lengkapi berkas persyaratan.'
  )
  const [logs, setLogs] = useState([
    { name: 'Aisyah Putri Ramadhani', phone: '081234567890', status: 'Terkirim (dummy)', time: '10:42 WIB', kind: 'green' },
    { name: 'Muhammad Rayyan', phone: '081987654321', status: 'Menunggu simulasi', time: 'Kemarin', kind: 'yellow' },
    { name: 'Nadia Zahra', phone: '081311223344', status: 'Gagal (dummy)', time: '20 Okt · 15:21', kind: 'red' },
  ])

  const templates = {
    registration: (name, id) =>
      `Assalamu’alaikum, pendaftaran PPDB Ponpes Humairah calon santri ${name} telah kami terima. Nomor pendaftaran: ${id}. Silakan lengkapi berkas persyaratan melalui portal PPDB.`,
    document: (name, id) =>
      `Assalamu’alaikum, berkas pendaftaran santri ${name} (${id}) sedang dalam proses verifikasi oleh panitia PPDB Ponpes Humairah. Silakan periksa status berkala.`,
    payment: (name, id) =>
      `Assalamu’alaikum, pembayaran biaya pendaftaran formulir santri ${name} (${id}) sebesar Rp150.000 telah kami terima dan terverifikasi lunas. Syukron.`,
    revision: (name, id) =>
      `Assalamu’alaikum, dokumen pendaftaran santri ${name} (${id}) memerlukan perbaikan/revisi berkas. Mohon segera mengunggah ulang melalui menu Upload Berkas.`,
  }

  const selectApplicantForWA = (app) => {
    setPhone(app.phone)
    setRecipientName(app.name)
    setMessage(templates[template](app.name, app.id))
  }

  const handleTemplateChange = (tmplKey) => {
    setTemplate(tmplKey)
    setMessage(templates[tmplKey](recipientName, 'HM-2026-0018'))
  }

  const handleSendSimulation = (e) => {
    e.preventDefault()
    if (!phone) {
      alert('Masukkan nomor WhatsApp tujuan.')
      return
    }

    const newLog = {
      name: recipientName || phone,
      phone: phone,
      status: 'Simulasi terkirim',
      time: 'Baru saja',
      kind: 'green',
    }

    setLogs([newLog, ...logs])
    alert('Simulasi Pengiriman: Pesan WhatsApp telah dicatat di log antrean simulasi.')
  }

  return (
    <>
      <SectionTitle
        eyebrow="Komunikasi Wali Santri"
        title="WhatsApp Gateway PPDB"
        desc="Rancangan antarmuka pengiriman pesan konfirmasi, pemberitahuan kelengkapan berkas, dan status pembayaran."
      />

      <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <div className="panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <MessageCircle size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Kirim Notifikasi WhatsApp</h3>
                <p className="text-xs text-slate-400">Mode Simulasi · Belum Terhubung Gateway Eksternal</p>
              </div>
            </div>
            <Badge kind="yellow">Demo UI</Badge>
          </div>

          {/* Quick Applicant Picker */}
          <div className="mb-4">
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">
              Pilih Cepat dari Pendaftar Dummy:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {applicantsList.slice(0, 4).map((a) => (
                <button
                  type="button"
                  key={a.id}
                  onClick={() => selectApplicantForWA(a)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-brand-400 hover:bg-blue-50 transition"
                >
                  {a.name.split(' ')[0]} ({a.id})
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendSimulation} className="space-y-4">
            <Field
              label="Nomor WhatsApp Penerima"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              hint="Format internasional didukung"
            />

            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Pilih Template Notifikasi</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['registration', 'Pendaftaran Diterima'],
                  ['document', 'Verifikasi Berkas'],
                  ['payment', 'Konfirmasi Pembayaran'],
                  ['revision', 'Permintaan Revisi'],
                ].map(([k, label]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => handleTemplateChange(k)}
                    className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      template === k
                        ? 'border-brand-600 bg-blue-50 text-brand-700 ring-2 ring-brand-100'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">
                <span>Isi Pesan WhatsApp</span>
                <span className="text-xs font-normal text-slate-400">{message.length} karakter</span>
              </span>
              <textarea
                className="field min-h-32 resize-y"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </label>

            <Button type="submit" className="w-full !bg-emerald-600 hover:!bg-emerald-700">
              <Send size={16} /> Simulasikan Pengiriman Pesan
            </Button>
          </form>
        </div>

        {/* Delivery Logs */}
        <div className="panel p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Log Aktivitas Pengiriman</h3>
                <p className="text-xs text-slate-400">Riwayat pesan simulasi lokal</p>
              </div>
              <Badge kind="blue">{logs.length} Log</Badge>
            </div>

            <div className="mt-4 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {logs.map((log, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 shrink-0">
                      <MessageCircle size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate">{log.name}</p>
                      <p className="text-[11px] text-slate-400">{log.phone} · {log.time}</p>
                    </div>
                  </div>
                  <Badge kind={log.kind}>{log.status}</Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-amber-50/80 p-4 text-xs text-amber-900 border border-amber-200/80">
            <p className="font-bold flex items-center gap-1.5">
              <CircleHelp size={15} /> Batasan Scope Prototype
            </p>
            <p className="mt-1 leading-relaxed text-amber-800">
              Pengiriman WhatsApp aktual memerlukan koneksi WhatsApp Cloud API / Provider resmi pada fase backend (SOT §8: Di luar scope).
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F12: Laporan Rekapitulasi (Panel Panitia)
// ----------------------------------------------------
function Reports({ applicantsList }) {
  return (
    <>
      <SectionTitle
        eyebrow="Analitik & Rekapitulasi"
        title="Laporan Penerimaan Santri Baru"
        desc="Ringkasan data pendaftaran, capaian kuota per program, dan status validasi PPDB 2026/2027."
        action={
          <Button variant="outline" onClick={() => window.print()} className="print-keep">
            <Download size={16} /> Cetak / Simpan PDF
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Calon Santri" value="128" change="+18,4%" icon={Users} />
        <Stat label="Berkas Terverifikasi" value="91" change="+11,2%" icon={FileCheck2} color="green" />
        <Stat label="Pembayaran Terkonfirmasi" value={money(12900000)} change="+15,6%" icon={CreditCard} color="yellow" />
        <Stat label="Menunggu Tindakan" value="37" change="-8,2%" icon={Clock3} trend="down" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Program Distribution */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">Distribusi Pendaftar Berdasarkan Program</h3>
          <p className="mt-0.5 text-xs text-slate-400">Total 128 pendaftar · Data simulasi</p>

          <div className="mt-6 space-y-5">
            {[
              { name: 'Tahfidz Al-Qur’an', count: 58, percent: '45%', quota: '60' },
              { name: 'Program Reguler', count: 46, percent: '36%', quota: '90' },
              { name: 'Bahasa Arab Intensif', count: 24, percent: '19%', quota: '30' },
            ].map((p) => (
              <div key={p.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold text-slate-800">{p.name}</span>
                  <span className="text-slate-500 text-xs">
                    {p.count} Santri ({p.percent}) · Kuota: {p.quota}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-700 to-blue-400"
                    style={{ width: p.percent }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">Rekapitulasi Status Validasi</h3>
          <p className="mt-0.5 text-xs text-slate-400">Per 30 Oktober 2026</p>

          <div className="mt-5 divide-y divide-slate-100">
            {[
              ['Terverifikasi Lengkap', '69', 'green'],
              ['Menunggu Verifikasi Berkas', '28', 'yellow'],
              ['Memerlukan Perbaikan / Revisi', '19', 'red'],
              ['Formulir Belum Lengkap', '12', 'gray'],
            ].map(([label, n, kind]) => (
              <div className="flex items-center justify-between py-3.5" key={label}>
                <span className="text-sm text-slate-600 font-medium">{label}</span>
                <div className="flex items-center gap-3">
                  <strong className="text-slate-800">{n}</strong>
                  <Badge kind={kind}>
                    {kind === 'green' ? 'Tervalidasi' : kind === 'yellow' ? 'Antrean' : kind === 'red' ? 'Revisi' : 'Draft'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel mt-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900">Catatan Analisis Laporan</h4>
            <p className="mt-0.5 text-xs text-slate-500">
              Angka, rasio, dan grafik statistik di atas merupakan data dummy untuk evaluasi tata letak antarmuka prototype.
            </p>
          </div>
          <Badge kind="yellow">Data Dummy RAD</Badge>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// HomeDashboard: Beranda Portal Pendaftaran Calon Santri
// ----------------------------------------------------
function HomeDashboard({ go }) {
  return (
    <>
      <SectionTitle
        eyebrow="PORTAL CALON SANTRI"
        title="Selamat Datang di Portal Pendaftaran Santri"
        desc="Lengkapi seluruh tahapan pendaftaran santri baru Ponpes Humairah tahun ajaran 2026/2027 secara mandiri."
      />

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <div className="panel p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex rounded-2xl bg-blue-50 p-3 text-brand-700">
              <GraduationCap size={28} />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-slate-900">
              Alur Pendaftaran Santri Baru 2026/2027
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Ikuti 4 langkah pendaftaran mudah di bawah ini. Anda dapat menyimpan data formulir, memilih dokumen berkas, mengonfirmasi transfer biaya formulir, hingga mencetak kartu tanda peserta.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={() => go('register')}>
              Mulai Isi Formulir <ChevronRight size={16} />
            </Button>
            <Button
              variant="outline"
              onClick={() => go('landing')}
              className="!border-slate-200"
            >
              <Globe size={15} /> Lihat Profil Pondok
            </Button>
          </div>
        </div>

        {/* 4 Steps Card */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">4 Langkah Calon Santri</h3>
          <p className="text-xs text-slate-400 mt-0.5">Klik langkah untuk membuka modul</p>
          <div className="mt-4 space-y-2.5">
            {[
              ['01', 'Form Pendaftaran', 'Pengisian biodata diri calon santri', 'register'],
              ['02', 'Upload Berkas', 'Pas foto, KK, Akta kelahiran, Ijazah', 'documents'],
              ['03', 'Biaya & Pembayaran', 'Transfer formulir & upload bukti transfer', 'payment'],
              ['04', 'Cetak Kartu Santri', 'Cetak kartu bukti peserta PPDB resmi', 'card'],
            ].map(([n, title, desc, target]) => (
              <button
                key={n}
                onClick={() => go(target)}
                className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-blue-50/60 transition group border border-transparent hover:border-blue-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition shrink-0">
                  {n}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">{title}</p>
                  <p className="text-[11px] text-slate-400 truncate">{desc}</p>
                </div>
                <ChevronRight size={15} className="text-slate-300 group-hover:text-brand-700" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Stat label="Gelombang Terbuka" value="Gelombang 1" change="Hingga 30 Nov 2026" icon={CalendarDays} />
        <Stat label="Program Pilihan" value="3 Program" change="Tahfidz, Reguler, Arab" icon={BookOpenCheck} color="green" />
        <Stat label="Bantuan Panitia" value="0812-3456" change="WhatsApp Aktif" icon={Phone} color="yellow" />
      </div>
    </>
  )
}

// ----------------------------------------------------
// Main App Component with Clean Mode Separation
// ----------------------------------------------------
export default function App() {
  const [page, setPage] = useState('home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [applicantsList, setApplicantsList] = useState(INITIAL_APPLICANTS)
  const [selectedApplicantForDetail, setSelectedApplicantForDetail] = useState(null)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)

  // Keyboard navigation & escape listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setShowNotifications(false)
        setSelectedApplicantForDetail(null)
        setShowGuideModal(false)
        setShowPrivacyModal(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const go = (p) => {
    setPage(p)
    setMobileOpen(false)
    setShowNotifications(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Determine current active mode
  const isAdminMode = ['dashboard', 'applicants', 'validation', 'whatsapp', 'reports'].includes(page)

  const activeNavList = isAdminMode ? adminNav : santriNav
  const activeGroup = activeNavList.find((g) => g.items.some((i) => i[1] === page))?.group || (isAdminMode ? 'PANEL PANITIA' : 'PORTAL SANTRI')
  const activeLabel = activeNavList.flatMap((g) => g.items).find((i) => i[1] === page)?.[0] || 'Beranda'

  // Update applicant state locally
  const handleUpdateStatus = (id, changes) => {
    setApplicantsList((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...changes } : a))
    )
  }

  const handleAddApplicant = (record) => {
    setApplicantsList((prev) => [record, ...prev])
  }

  // ==========================================================
  // MODE 1: STANDALONE PUBLIC VIEW (Landing Page)
  // ==========================================================
  if (page === 'landing') {
    return <PublicLandingPage go={go} />
  }

  // ==========================================================
  // MODE 2: DEDICATED ADMIN LOGIN PAGE (Standalone Screen)
  // ==========================================================
  if (page === 'login') {
    return (
      <Login
        go={go}
        onLoginSuccess={() => {
          alert('Login Berhasil: Selamat datang di Panel Administrasi Panitia PPDB.')
          go('dashboard')
        }}
      />
    )
  }

  // ==========================================================
  // MODE 3 & 4: PORTAL SYSTEM (Santri Portal VS Admin Panel)
  // ==========================================================
  const view = () => {
    switch (page) {
      // Modul Calon Santri
      case 'register':
        return <Register go={go} onAddApplicant={handleAddApplicant} />
      case 'documents':
        return <Documents go={go} />
      case 'payment':
        return <Payment go={go} />
      case 'card':
        return (
          <CardPage
            currentApplicant={selectedApplicantForDetail || applicantsList[0]}
            go={go}
          />
        )
      // Modul Panitia Admin
      case 'dashboard':
        return (
          <Dashboard
            applicantsList={applicantsList}
            go={go}
            onSelectApplicant={setSelectedApplicantForDetail}
          />
        )
      case 'applicants':
        return (
          <Applicants
            applicantsList={applicantsList}
            go={go}
            onSelectApplicant={setSelectedApplicantForDetail}
          />
        )
      case 'validation':
        return (
          <Validation
            applicantsList={applicantsList}
            onUpdateStatus={handleUpdateStatus}
            go={go}
          />
        )
      case 'whatsapp':
        return <WhatsApp applicantsList={applicantsList} />
      case 'reports':
        return <Reports applicantsList={applicantsList} />
      default:
        return <HomeDashboard go={go} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar Navigasi Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="brand-mark">
            <GraduationCap size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold tracking-tight text-slate-900 leading-tight">
              humairah<span className="text-brand-700">.</span>
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
              {isAdminMode ? 'PANEL PANITIA' : 'PORTAL SANTRI'}
            </p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu navigasi"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher Button in Sidebar */}
        <div className="px-4 pt-4 pb-2">
          {isAdminMode ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand-700" />
                <span className="text-xs font-bold text-brand-900">Mode Panitia PPDB</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Admin Demo terotentikasi</p>
            </div>
          ) : (
            <button
              onClick={() => go('landing')}
              title="Buka Website Publik Terpisah"
              className="group flex w-full items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs font-bold text-brand-700 hover:bg-blue-100 hover:border-brand-400 transition shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Globe size={15} className="text-brand-600" />
                <span>Lihat Web Publik</span>
              </div>
              <ArrowUpRight size={13} className="opacity-70 group-hover:opacity-100" />
            </button>
          )}
        </div>

        {/* Navigasi Utama Terpisah */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-5">
          {activeNavList.map((g) => (
            <div key={g.group} className="space-y-1">
              <p className="px-3 text-[10.5px] font-extrabold tracking-[.16em] text-slate-400 uppercase">
                {g.group}
              </p>
              <div className="flex flex-col gap-1 pt-1">
                {g.items.map(([label, id, Icon]) => {
                  const isActive = page === id
                  return (
                    <button
                      key={id}
                      onClick={() => go(id)}
                      className={`nav-item group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-all ${
                        isActive
                          ? 'nav-active bg-blue-50/90 text-brand-700 font-bold border-l-4 border-brand-700 pl-2.5 shadow-sm'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-brand-700 font-medium'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={`shrink-0 transition-colors ${
                          isActive ? 'text-brand-700' : 'text-slate-400 group-hover:text-brand-600'
                        }`}
                      />
                      <span className="truncate">{label}</span>
                      {id === 'validation' && (
                        <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          {applicantsList.filter((a) => a.status === 'Menunggu' || a.payment === 'Menunggu').length}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Sidebar Action */}
        <div className="p-4 border-t border-slate-100 space-y-2">
          {isAdminMode ? (
            <div className="space-y-2">
              <button
                onClick={() => {
                  alert('Sesi panitia diakhiri. Kembali ke portal calon santri.')
                  go('home')
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
              >
                <LogOut size={14} /> Keluar dari Panel Admin
              </button>
              <button
                onClick={() => go('landing')}
                className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-700 py-1"
              >
                <Globe size={13} /> Buka Web Publik
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs text-slate-500">
                <p className="font-bold text-slate-700">Area Petugas Panitia?</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Khusus login panitia verifikator PPDB.</p>
              </div>
              <button
                onClick={() => go('login')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-brand-700 hover:bg-blue-50 hover:border-brand-300 transition shadow-xs"
              >
                <Lock size={14} /> Login Panitia Admin PPDB
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Backdrop Gelap untuk Mobile */}
      {mobileOpen && (
        <button
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="min-h-screen lg:pl-[270px]">
        {/* Topbar / Header Navbar */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md md:px-8">
          {/* Sisi Kiri: Menu Hamburger & Breadcrumb */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Buka navigasi menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={19} />
            </button>
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <button
                  onClick={() => go(isAdminMode ? 'dashboard' : 'home')}
                  className="hover:text-brand-700 transition font-medium"
                >
                  {isAdminMode ? 'Panel Panitia PPDB' : 'Portal Calon Santri'}
                </button>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="text-slate-500 font-medium">{activeGroup}</span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                  {activeLabel}
                </span>
              </div>
              <p className="mt-0.5 hidden text-xs font-semibold text-slate-700 sm:block">
                Tahun Ajaran 2026/2027 · Ponpes Humairah
              </p>
            </div>
          </div>

          {/* Sisi Kanan: Search Bar, Notifications, Mode Action */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Quick Button to Web Publik */}
            <button
              onClick={() => go('landing')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 hover:bg-blue-50/50 transition"
            >
              <Globe size={14} className="text-brand-600" />
              <span>Web Publik</span>
            </button>

            {/* Quick Menu Search */}
            <div className="relative">
              <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                className="h-9 w-36 sm:w-52 rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                placeholder={isAdminMode ? "Cari menu panitia..." : "Cari menu pendaftaran..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <div className="absolute right-0 top-11 z-30 w-64 rounded-xl border border-slate-100 bg-white p-2 shadow-soft">
                  <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Hasil Pencarian Menu
                  </p>
                  {activeNavList
                    .flatMap((g) => g.items)
                    .filter((i) => i[0].toLowerCase().includes(search.toLowerCase()))
                    .map((i) => (
                      <button
                        key={i[1]}
                        onClick={() => {
                          go(i[1])
                          setSearch('')
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-brand-700"
                      >
                        <span>{i[0]}</span>
                        <ChevronRight size={13} className="text-slate-300" />
                      </button>
                    ))}
                  {activeNavList.flatMap((g) => g.items).filter((i) =>
                    i[0].toLowerCase().includes(search.toLowerCase())
                  ).length === 0 && (
                    <p className="p-3 text-center text-xs text-slate-400">Menu tidak ditemukan</p>
                  )}
                </div>
              )}
            </div>

            {/* Notifications (Khusus Admin atau Informasi Santri) */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifikasi PPDB"
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition"
              >
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-12 z-30 w-72 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <p className="font-bold text-sm text-slate-900">Notifikasi Masuk</p>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                      2 baru
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="font-semibold text-slate-800">Berkas Menunggu Validasi</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {applicantsList.filter((a) => a.status === 'Menunggu').length} berkas perlu diverifikasi.
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="font-semibold text-slate-800">Bukti Transfer Baru</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {applicantsList.filter((a) => a.payment === 'Menunggu').length} bukti pembayaran siap diperiksa.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      go(isAdminMode ? 'validation' : 'documents')
                      setShowNotifications(false)
                    }}
                    className="mt-3 block w-full rounded-xl bg-blue-50 py-2 text-center text-xs font-bold text-brand-700 hover:bg-blue-100 transition"
                  >
                    {isAdminMode ? 'Buka Halaman Validasi' : 'Periksa Status Berkas'}
                  </button>
                </div>
              )}
            </div>

            <div className="hidden h-7 w-px bg-slate-200 sm:block" />

            {/* Profile / Switcher Button */}
            {isAdminMode ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    alert('Sesi admin panitia diakhiri.')
                    go('home')
                  }}
                  title="Logout dari Panel Panitia"
                  className="flex items-center gap-2 rounded-xl p-1.5 pr-2.5 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition text-rose-700"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600 text-xs font-extrabold text-white">
                    <LogOut size={15} />
                  </div>
                  <span className="text-xs font-bold hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => go('login')}
                className="flex items-center gap-2 rounded-xl bg-brand-700 hover:bg-brand-900 text-white px-3 py-2 text-xs font-bold transition shadow-xs"
              >
                <Lock size={13} />
                <span className="hidden sm:inline">Login Admin</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content Rendering */}
        <main className="mx-auto max-w-[1500px] px-4 py-7 md:px-8 md:py-9">
          {view()}
        </main>

        {/* Footer Portal (F13) */}
        <footer className="border-t border-slate-200/80 bg-white/80 px-5 py-6 md:px-8">
          <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-4 text-xs text-slate-500 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="brand-mark !h-7 !w-7 !rounded-lg">
                <GraduationCap size={15} />
              </div>
              <div>
                <p className="font-bold text-slate-800">Pondok Pesantren Humairah</p>
                <p className="text-[11px] text-slate-400">
                  © 2026 PPDB Online · {isAdminMode ? 'Panel Panitia Internal' : 'Portal Calon Santri'}
                </p>
              </div>
            </div>

            {/* Navigation Links in Footer */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <button onClick={() => go('landing')} className="hover:text-brand-700 font-semibold text-brand-700 transition flex items-center gap-1">
                <Globe size={12} /> Web Publik
              </button>
              {isAdminMode ? (
                <>
                  <button onClick={() => go('dashboard')} className="hover:text-brand-700 transition">Dashboard Panitia</button>
                  <button onClick={() => go('applicants')} className="hover:text-brand-700 transition">Data Pendaftar</button>
                  <button onClick={() => go('validation')} className="hover:text-brand-700 transition">Validasi</button>
                  <button onClick={() => go('reports')} className="hover:text-brand-700 transition">Laporan</button>
                </>
              ) : (
                <>
                  <button onClick={() => go('register')} className="hover:text-brand-700 transition">Form Pendaftaran</button>
                  <button onClick={() => go('documents')} className="hover:text-brand-700 transition">Upload Berkas</button>
                  <button onClick={() => go('payment')} className="hover:text-brand-700 transition">Pembayaran</button>
                  <button onClick={() => go('card')} className="hover:text-brand-700 transition">Cetak Kartu</button>
                </>
              )}
            </div>

            {/* Information Modals */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowGuideModal(true)}
                className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
              >
                <CircleHelp size={13} /> Panduan Alur
              </button>
              <button
                onClick={() => setShowPrivacyModal(true)}
                className="hover:text-slate-800 transition"
              >
                Kebijakan Privasi
              </button>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                SOT v0.1.0
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Applicant Detail Modal (Aksi Detail Simulasi) */}
      {selectedApplicantForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className={`avatar ${selectedApplicantForDetail.tone} !h-12 !w-12 !text-base`}>
                  {selectedApplicantForDetail.initial}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedApplicantForDetail.name}</h3>
                  <p className="text-xs text-slate-400">
                    No. Registrasi: <span className="font-mono font-bold text-brand-700">{selectedApplicantForDetail.id}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApplicantForDetail(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <p className="text-slate-400">Program Pilihan</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedApplicantForDetail.program}</p>
              </div>
              <div>
                <p className="text-slate-400">Tanggal Mendaftar</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedApplicantForDetail.date}</p>
              </div>
              <div>
                <p className="text-slate-400">Status Berkas Dokumen</p>
                <div className="mt-1">
                  <Badge kind={selectedApplicantForDetail.status === 'Terverifikasi' ? 'green' : 'yellow'}>
                    {selectedApplicantForDetail.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-400">Status Pembayaran</p>
                <div className="mt-1">
                  <Badge kind={selectedApplicantForDetail.payment === 'Lunas' ? 'green' : 'gray'}>
                    {selectedApplicantForDetail.payment}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-400">Kontak WhatsApp Wali</p>
                <p className="font-medium text-slate-800 mt-0.5">{selectedApplicantForDetail.phone}</p>
              </div>
              <div>
                <p className="text-slate-400">Email Wali</p>
                <p className="font-medium text-slate-800 mt-0.5">{selectedApplicantForDetail.email}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedApplicantForDetail(null)
                  go('card')
                }}
              >
                <Printer size={15} /> Buka Kartu Santri
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedApplicantForDetail(null)
                  go('whatsapp')
                }}
              >
                <MessageCircle size={15} /> Kirim WhatsApp
              </Button>
              <Button
                onClick={() => {
                  setSelectedApplicantForDetail(null)
                  go('validation')
                }}
              >
                <FileCheck2 size={15} /> Validasi di Panitia
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Guide Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CircleHelp size={20} className="text-brand-700" /> Panduan Alur PPDB Ponpes Humairah
            </h4>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">
              <p>
                <strong>1. Pengisian Formulir:</strong> Calon santri atau wali mengisi data diri lengkap pada modul Form Pendaftaran.
              </p>
              <p>
                <strong>2. Unggah Dokumen:</strong> Unggah pas foto, Kartu Keluarga, dan Akta Kelahiran pada modul Upload Berkas.
              </p>
              <p>
                <strong>3. Pembayaran:</strong> Selesaikan transfer biaya formulir pendaftaran sebesar Rp150.000 dan kirim bukti transfer.
              </p>
              <p>
                <strong>4. Kartu Pendaftaran:</strong> Setelah divalidasi oleh panitia, cetak kartu tanda peserta sebagai bukti sah registrasi.
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => setShowGuideModal(false)}>Tutup Panduan</Button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck size={20} className="text-brand-700" /> Pernyataan Privasi Data Prototype
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Aplikasi ini adalah <strong>front-end prototype</strong> untuk Sistem Informasi PPDB Ponpes Humairah. Seluruh data santri, nomor telepon, dan status yang ditampilkan bersifat dummy (simulasi lokal). Tidak ada data pribadi nyata yang dikumpulkan, disimpan ke database server, atau ditransmisikan ke pihak ketiga (sesuai kontrak SOT §2 dan SOT §8).
            </p>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => setShowPrivacyModal(false)}>Mengerti</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
