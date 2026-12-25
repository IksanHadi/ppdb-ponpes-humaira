import { useMemo, useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Users, FileCheck2, CreditCard, MessageCircle, ChartNoAxesCombined,
  Bell, Search, Menu, X, ChevronRight, ArrowUpRight, ArrowDownRight,
  GraduationCap, BookOpenCheck, Clock3, CheckCircle2, CircleAlert, FileText,
  UploadCloud, Download, Printer, Plus, Filter, CalendarDays, Phone, Mail,
  ShieldCheck, Sparkles, Send, Eye, EyeOff, MoreHorizontal, CircleHelp, LogIn, LogOut, Home,
  WalletCards, ClipboardList, Check, XCircle, Info, Copy, ArrowRight,
  RefreshCw, CheckCheck, MapPin, AlertTriangle, Globe, ArrowLeft, ExternalLink,
  Award, Building2, HelpCircle, Lock, Shield, Instagram, Youtube, Loader2, Trash2
} from 'lucide-react'
import logoPonpes from './assets/logo-ponpes-humairah.png'
import logoBanner from './assets/logo-yayasan-humaira-banner.png'
import logoWhite from './assets/logo-yayasan-humaira-white.png'
import {
  API_BASE_URL,
  resolveAssetUrl,
  getAuthToken,
  setAuthToken,
  getSavedUser,
  setSavedUser,
  clearAuthSession,
  setUnauthorizedHandler,
  getActiveRegistrationNo,
  setActiveRegistrationNo,
  formatDateId,
  formatDateTimeId,
  normalizeApplicant,
  getPublicInfo,
  getPrograms,
  getBankAccounts,
  loginAdmin,
  getCurrentUser,
  logoutAdmin,
  registerApplicant,
  getApplicantStatus,
  getApplicantDocuments,
  uploadApplicantDocument,
  deleteApplicantDocument,
  getApplicantPayment,
  uploadApplicantPayment,
  getDashboardSummary,
  getDashboardNotifications,
  getApplicants,
  getApplicantDetail,
  deleteApplicant,
  exportApplicantsCsv,
  getApplicantCard,
  getValidations,
  processValidation,
  getValidationHistories,
  getWhatsappTemplates,
  sendWhatsappMessage,
  getWhatsappLogs,
  getReportsSummary,
  getMidtransConfig,
  createMidtransSnapTransaction,
  syncMidtransPaymentStatus,
  loadMidtransSnapScript,
} from './lib/api'

// Default fallback public metadata when backend is loading/offline
const DEFAULT_PUBLIC_INFO = {
  institution: {
    name: 'Pondok Pesantren Humairah',
    academic_year: '2026/2027',
    active_wave_name: 'Gelombang 1',
    active_wave_period: '1 Oktober – 30 November 2026',
    address: 'Kp. Parakan Jati No. 1, RT 04/RW 04, Desa Susukan, Kecamatan Bojonggede, Kabupaten Bogor, Jawa Barat 16920',
  },
  fees: {
    form_fee_amount: 100000,
    admin_fee_amount: 50000,
    total_amount: 150000,
  },
  contacts: ['+62 858-1090-0426', '+62 812-1811-5762', '+62 857-1137-9568'],
  socials: {
    instagram: [
      { handle: '@pesantren_humaira', url: 'https://www.instagram.com/pesantren_humaira/' },
      { handle: '@mts.humaira', url: 'https://www.instagram.com/mts.humaira/' },
    ],
    youtube: [{ label: 'Humaira Media', url: 'https://www.youtube.com/@humaira_media' }],
  },
}

const DEFAULT_BANK_ACCOUNTS = [
  {
    bank_code: 'BSI',
    bank_name: 'Bank Syariah Indonesia (BSI)',
    account_number: '7144-8899-21',
    account_holder: 'PPDB Ponpes Humairah',
    payment_channel: 'Transfer Bank',
  },
  {
    bank_code: 'MANDIRI',
    bank_name: 'Bank Mandiri',
    account_number: '133-00-9876543-1',
    account_holder: 'Yayasan Ponpes Humairah',
    payment_channel: 'Transfer Bank',
  },
  {
    bank_code: 'BRI',
    bank_name: 'Bank Rakyat Indonesia (BRI)',
    account_number: '0123-01-002233-50-8',
    account_holder: 'PPDB Humairah',
    payment_channel: 'Transfer Bank',
  },
]

const DEFAULT_PROGRAMS = [
  { program_code: 'TAHFIDZ', program_name: 'Tahfidz Al-Qur’an', quota_limit: 60 },
  { program_code: 'REGULER', program_name: 'Reguler', quota_limit: 90 },
  { program_code: 'BAHASA_ARAB', program_name: 'Bahasa Arab', quota_limit: 30 },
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
      ['Cetak Kartu Santri', 'card', Printer],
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
    <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[11px] sm:text-xs font-bold uppercase tracking-[.18em] text-brand-600">{eyebrow}</p>}
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 break-words">{title}</h2>
        {desc && <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">{desc}</p>}
      </div>
      {action && <div className="no-print w-full sm:w-auto">{action}</div>}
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

function ApiNoticeBanner({ kind = 'error', message, onRetry, onDismiss, className = '' }) {
  if (!message) return null
  const styles = {
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    info: 'border-blue-200 bg-blue-50 text-brand-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
  }
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed ${styles[kind] || styles.info} ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        {kind === 'error' || kind === 'warning' ? (
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        ) : kind === 'success' ? (
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
        ) : (
          <Info size={16} className="shrink-0 mt-0.5" />
        )}
        <span className="break-words">{message}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 font-bold hover:bg-white transition border border-current/20"
          >
            <RefreshCw size={12} /> Coba Lagi
          </button>
        )}
        {onDismiss && (
          <button type="button" onClick={onDismiss} aria-label="Tutup notifikasi" className="p-0.5 opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

function ApplicantTable({
  rows = [],
  compact = false,
  loading = false,
  pagination = null,
  onPageChange,
  onSelect,
  onValidate,
  onDelete,
}) {
  const currentPage = pagination?.page || 1
  const totalPages = Math.max(1, pagination?.total_pages || 1)
  const totalItems = pagination?.total_items ?? rows.length

  const pageNumbers = []
  for (let p = 1; p <= Math.min(totalPages, 5); p += 1) {
    pageNumbers.push(p)
  }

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
          {loading ? (
            <tr>
              <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-brand-700" />
                  Memuat data pendaftar dari server...
                </span>
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                Tidak ada data pendaftar yang cocok dengan pencarian / filter.
              </td>
            </tr>
          ) : (
            rows.map((a) => (
              <tr key={a.applicant_id || a.id} className="hover:bg-blue-50/30 transition">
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
                      type="button"
                      onClick={() => onSelect?.(a)}
                      aria-label={`Detail data ${a.name}`}
                      title="Lihat Detail Pendaftar"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-blue-50 hover:text-brand-700 transition"
                    >
                      <Eye size={13} /> Detail
                    </button>
                    {onValidate && (
                      <button
                        type="button"
                        onClick={() => onValidate?.(a)}
                        title="Buka Validasi"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-brand-700 transition"
                      >
                        <FileCheck2 size={16} />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete?.(a)}
                        aria-label={`Hapus data ${a.name}`}
                        title="Hapus Pendaftar"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      >
                        <Trash2 size={15} />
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
          <span>
            Menampilkan <strong>{rows.length}</strong> dari <strong>{totalItems}</strong> pendaftar (Halaman {currentPage}/{totalPages})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50"
              disabled={loading || currentPage <= 1}
            >
              Sebelumnya
            </button>
            {pageNumbers.map((p) => (
              <button
                type="button"
                key={p}
                disabled={loading}
                onClick={() => onPageChange?.(p)}
                className={`rounded-lg border px-3 py-1.5 transition ${
                  currentPage === p
                    ? 'border-brand-700 bg-brand-700 text-white font-bold'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50"
              disabled={loading || currentPage >= totalPages}
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ----------------------------------------------------
// F02: Landing Page PPDB (Standalone Public Website View)
// ----------------------------------------------------
function PublicLandingPage({ go, publicInfo }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const info = publicInfo || DEFAULT_PUBLIC_INFO
  const institution = info.institution || DEFAULT_PUBLIC_INFO.institution
  const fees = info.fees || DEFAULT_PUBLIC_INFO.fees
  const contacts = Array.isArray(info.contacts) && info.contacts.length > 0 ? info.contacts : DEFAULT_PUBLIC_INFO.contacts
  const instagrams =
    Array.isArray(info.socials?.instagram) && info.socials.instagram.length > 0
      ? info.socials.instagram
      : DEFAULT_PUBLIC_INFO.socials.instagram
  const youtubes =
    Array.isArray(info.socials?.youtube) && info.socials.youtube.length > 0
      ? info.socials.youtube
      : DEFAULT_PUBLIC_INFO.socials.youtube

  const scrollTo = (id) => {
    setMobileNavOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Banner Notice for Mode Switcher */}
      <div className="bg-slate-900 px-3 py-2 text-center text-[11px] sm:text-xs text-slate-300 border-b border-slate-800 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <span className="flex items-center gap-1 text-sun font-semibold">
          <Globe size={13} /> Website Publik PPDB Ponpes Humairah
        </span>
        <span className="hidden sm:inline text-slate-500">•</span>
        <button
          onClick={() => go('register')}
          className="font-semibold text-blue-300 hover:text-white underline inline-flex items-center gap-1"
        >
          Portal Calon Santri <ArrowRight size={12} />
        </button>
        <span className="hidden sm:inline text-slate-500">•</span>
        <button
          onClick={() => go('login')}
          className="font-bold text-amber-300 hover:text-white underline inline-flex items-center gap-1"
        >
          <Lock size={12} /> Login Panitia PPDB
        </button>
      </div>

      {/* Public Sticky Navbar Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md md:px-8">
        <div className="mx-auto flex h-16 sm:h-20 max-w-6xl items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            aria-label="Kembali ke atas halaman Ponpes Humairah"
            className="flex min-w-0 items-center py-1 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img
              src={logoBanner}
              alt="Logo Yayasan Humaira - Pondok Pesantren Humairah"
              className="h-9 sm:h-12 md:h-14 w-auto max-w-[215px] sm:max-w-none object-contain shrink-0"
            />
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-brand-700 hover:text-brand-900 transition">
              Beranda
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
            <button
              onClick={() => {
                setMobileNavOpen(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="block w-full text-left px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-blue-50 rounded-lg"
            >
              Beranda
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
          </div>
        )}
      </header>

      {/* Main Public Body Container */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 md:px-8 md:py-10 space-y-10 sm:space-y-12">
        {/* Hero Section */}
        <section className="hero relative overflow-hidden rounded-[24px] sm:rounded-[28px] p-5 text-white sm:p-10 md:p-12 shadow-soft">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="relative z-10 grid gap-6 sm:gap-8 lg:grid-cols-[1fr_310px] lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 sm:mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold backdrop-blur-sm">
                <Sparkles size={14} className="text-sun shrink-0" /> PENERIMAAN SANTRI BARU {institution.academic_year || '2026/2027'}
              </div>
              <h1 className="text-2xl font-extrabold leading-[1.18] tracking-tight sm:text-4xl lg:text-5xl">
                Mulai perjalanan ilmu dan adab bersama <span className="text-sun">Ponpes Humairah.</span>
              </h1>
              <p className="mt-4 sm:mt-5 text-sm leading-6 sm:leading-7 text-blue-100 md:text-base max-w-xl">
                Mencetak generasi muslim pembelajar yang berakhlak mulia, hafal Al-Qur’an, fasih berbahasa Arab, dan unggul dalam prestasi akademik.
              </p>
              <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <Button onClick={() => go('register')} className="w-full sm:w-auto !bg-sun !text-slate-900 hover:!bg-yellow-400 font-extrabold !px-6 !py-3">
                  Daftar Santri Baru <ChevronRight size={18} />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => scrollTo('flow-section')}
                  className="w-full sm:w-auto !border-white/25 !bg-white/10 !text-white hover:!bg-white/20 backdrop-blur-sm !px-5 !py-3"
                >
                  Pelajari Alur PPDB
                </Button>
              </div>
              <div className="mt-6 sm:mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-blue-100">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-sun shrink-0" /> Pendaftaran 100% Online
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-sun shrink-0" /> Biaya Terbuka & Transparan
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-sun shrink-0" /> Notifikasi WhatsApp Resmi
                </span>
              </div>
            </div>

            {/* Right Highlight Box */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200">Gelombang Aktif</p>
                <p className="mt-1 text-base font-bold text-white">{institution.active_wave_name || 'Gelombang 1'}</p>
                <p className="mt-0.5 text-xs text-blue-100/90">{institution.active_wave_period || '1 Oktober – 30 November 2026'}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200">Pilihan Jenjang</p>
                <p className="mt-1 text-base font-bold text-white">3 Program Unggulan</p>
                <p className="mt-0.5 text-xs text-blue-100/90">Tahfidz, Reguler & Bahasa Arab</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200">Kemudahan Layanan</p>
                <p className="mt-1 text-base font-bold text-white">4 Langkah Mandiri</p>
                <p className="mt-0.5 text-xs text-blue-100/90">Formulir, Berkas, Pembayaran, Kartu</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Registration Flow */}
        <section id="flow-section" className="scroll-mt-24 panel p-5 sm:p-7 md:p-9">
          <SectionTitle
            eyebrow="Panduan Pendaftaran"
            title="Alur Pendaftaran Santri Baru"
            desc="Empat langkah mudah registrasi online calon santri dari formulir hingga pencetakan kartu tanda peserta."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Isi Formulir',
                desc: 'Lengkapi biodata diri calon santri, asal sekolah, dan nomor kontak orang tua/wali.',
              },
              {
                step: '02',
                title: 'Upload Dokumen',
                desc: 'Unggah file pas foto, scan Kartu Keluarga, Akta Kelahiran, dan dokumen keterangan sekolah asal.',
              },
              {
                step: '03',
                title: 'Pembayaran Formulir',
                desc: `Transfer biaya pendaftaran sebesar ${money(fees.total_amount ?? 150000)} ke rekening resmi atau scan QRIS dan unggah bukti transfer.`,
              },
              {
                step: '04',
                title: 'Cetak Kartu Tanda Masuk',
                desc: 'Dapatkan kartu tanda peserta PPDB resmi ber-QR code untuk dibawa saat jadwal observasi/wawancara.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="flex flex-col rounded-2xl border border-slate-200/70 bg-slate-50/70 p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-sm font-bold text-white mb-4 shadow-sm">
                  {s.step}
                </div>
                <h4 className="font-bold text-slate-900 text-sm md:text-base">{s.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Fees and Requirements */}
        <section id="fees-section" className="scroll-mt-24 grid gap-5 sm:gap-6 lg:grid-cols-2 items-stretch">
          <div className="panel p-5 sm:p-7 md:p-8 flex flex-col justify-between">
            <div>
              <SectionTitle
                eyebrow="Transparansi Biaya"
                title="Rincian Biaya Pendaftaran Formulir"
                desc="Biaya resmi untuk seleksi masuk calon santri baru Ponpes Humairah."
              />
              <div className="divide-y divide-slate-200/70 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between gap-4 py-3 text-sm text-slate-600">
                  <span>Biaya Formulir Pendaftaran PPDB</span>
                  <span className="font-semibold text-slate-900 shrink-0">{money(fees.form_fee_amount ?? 100000)}</span>
                </div>
                <div className="flex items-center justify-between gap-4 py-3 text-sm text-slate-600">
                  <span>Administrasi Berkas & Ujian Observasi</span>
                  <span className="font-semibold text-slate-900 shrink-0">{money(fees.admin_fee_amount ?? 50000)}</span>
                </div>
                <div className="flex items-center justify-between gap-4 pt-3.5 text-base font-bold text-brand-700">
                  <span>Total Biaya Awal</span>
                  <span className="shrink-0">{money(fees.total_amount ?? 150000)}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs leading-relaxed text-slate-600">
              <strong className="text-brand-700">Catatan:</strong> Biaya daftar ulang (uang pangkal dan SPP) diinformasikan setelah pengumuman hasil kelulusan observasi.
            </div>
          </div>

          <div className="panel p-5 sm:p-7 md:p-8 flex flex-col justify-between">
            <div>
              <SectionTitle
                eyebrow="Persyaratan Santri"
                title="Persyaratan Dokumen & Berkas"
                desc="Dokumen yang perlu disiapkan oleh calon santri dan orang tua/wali."
              />
              <ul className="space-y-3.5 text-sm text-slate-600">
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
            </div>
            <div className="mt-6 pt-2">
              <Button variant="outline" onClick={() => go('documents')}>
                Upload Berkas Sekarang <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </section>

        {/* Features / Why Humairah */}
        <section id="features-section" className="scroll-mt-28">
          <SectionTitle
            eyebrow="Keunggulan Pondok"
            title="Mengapa Memilih Ponpes Humairah?"
            desc="Lingkungan islami asri dan asatidz berpengalaman untuk membentuk generasi tangguh."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                desc: 'Lokasi pesantren di Bojonggede, Kabupaten Bogor dengan lingkungan asri, nyaman, dan kondusif untuk belajar.',
                icon: Building2,
              },
              {
                title: 'Keamanan & Asrama Nyaman',
                desc: 'Pengawasan santri 24 jam dengan fasilitas asrama, masjid representatif, dan sanitasi bersih.',
                icon: ShieldCheck,
              },
            ].map((f) => (
              <div className="panel p-6 flex flex-col" key={f.title}>
                <div className="mb-4 inline-flex w-fit rounded-xl bg-blue-50 p-3 text-brand-700">
                  <f.icon size={22} />
                </div>
                <h4 className="font-bold text-slate-900 text-base">{f.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Info Banner */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-brand-900 via-brand-700 to-blue-600 px-6 py-10 text-center text-white shadow-soft md:px-12 md:py-12">
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-block rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wide text-sun">
              KUOTA TERBATAS {(institution.active_wave_name || 'GELOMBANG 1').toUpperCase()}
            </span>
            <h3 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
              Daftarkan Putra-Putri Anda Hari Ini
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
              Dapatkan prioritas seleksi dan bimbingan langsung dari tim panitia penerimaan santri baru Pondok Pesantren Humairah.
            </p>
          </div>
        </section>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-200/80 bg-white px-5 py-12 md:px-8 mt-12">
        <div className="mx-auto max-w-6xl grid gap-8 md:grid-cols-12">
          {/* Brand & Alamat */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={logoPonpes}
                alt="Logo Ponpes Humairah"
                className="h-10 w-10 object-contain shrink-0"
              />
              <span className="text-lg font-extrabold tracking-tight text-brand-700 uppercase">
                PONPES HUMAIRAH
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Pondok Pesantren Islam Humairah menyelenggarakan pendidikan santri berbasis tahfidz Al-Qur’an, adab islami, dan keilmuan kontemporer.
            </p>
            <p className="flex items-start gap-2 text-xs text-slate-500">
              <MapPin size={14} className="text-brand-600 shrink-0 mt-0.5" />
              <span>{institution.address}</span>
            </p>
          </div>

          {/* Informasi Kontak */}
          <div className="md:col-span-4">
            <h4 className="font-bold text-slate-900 text-sm mb-3">Informasi Kontak</h4>
            <p className="text-xs text-slate-400 mb-3">Hubungi panitia PPDB melalui nomor berikut:</p>
            <ul className="space-y-2.5 text-xs text-slate-600">
              {contacts.map((num) => (
                <li key={num}>
                  <a
                    href={`tel:${String(num).replace(/[^+\d]/g, '')}`}
                    className="inline-flex items-center gap-2.5 hover:text-brand-700 transition font-medium"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-brand-700 shrink-0">
                      <Phone size={13} />
                    </span>
                    <span>{num}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Media Sosial */}
          <div className="md:col-span-3">
            <h4 className="font-bold text-slate-900 text-sm mb-3">Media Sosial</h4>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Instagram
            </p>
            <ul className="space-y-2 text-xs text-slate-600">
              {instagrams.map((ig) => (
                <li key={ig.url || ig.handle}>
                  <a
                    href={ig.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-brand-700 transition font-medium"
                  >
                    <Instagram size={14} className="text-pink-600 shrink-0" />
                    <span>{ig.handle}</span>
                    <ExternalLink size={11} className="text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>

            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-4 mb-2">
              YouTube
            </p>
            <ul className="space-y-2 text-xs text-slate-600">
              {youtubes.map((yt) => (
                <li key={yt.url || yt.label}>
                  <a
                    href={yt.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-brand-700 transition font-medium"
                  >
                    <Youtube size={14} className="text-rose-600 shrink-0" />
                    <span>{yt.label}</span>
                    <ExternalLink size={11} className="text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-6xl border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-3">
          <p>© 2026 PPDB Ponpes Humairah · Sistem Informasi Penerimaan Santri Baru</p>
          <div className="flex gap-4">
            <span>Privasi &amp; Keamanan Data</span>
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
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [lockSeconds, setLockSeconds] = useState(0)
  const [showForgotModal, setShowForgotModal] = useState(false)

  useEffect(() => {
    if (lockSeconds <= 0) return
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setErrorMsg('')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [lockSeconds])

  const isLocked = lockSeconds > 0

  const handleLogin = async (e) => {
    e.preventDefault()
    if (isLocked || submitting) return

    const cleanEmail = email.trim().toLowerCase()
    const cleanPass = pass.trim()

    if (!cleanEmail || !cleanPass) {
      setErrorMsg('Harap lengkapi alamat email dan kata sandi terlebih dahulu.')
      return
    }

    setSubmitting(true)
    setErrorMsg('')
    try {
      const res = await loginAdmin({ email: cleanEmail, password: cleanPass })
      const data = res?.data || {}
      const token = data.access_token || data.token
      const user = data.user || { email: cleanEmail, full_name: 'Admin Panitia', role_code: 'admin_panitia' }
      if (!token) {
        throw new Error('Respons login dari server tidak menyertakan token akses.')
      }
      onLoginSuccess?.({ token, user })
    } catch (err) {
      setPass('')
      if (err?.status === 423) {
        const retrySec = Number(err?.meta?.retry_after_seconds) || 30
        setLockSeconds(retrySec)
        setErrorMsg(
          err.message ||
            `Terlalu banyak percobaan gagal. Demi keamanan, akun dikunci sementara selama ${retrySec} detik.`
        )
      } else if (err?.status === 401 && err?.meta?.remaining_attempts !== undefined) {
        setErrorMsg(`${err.message} (Sisa percobaan: ${err.meta.remaining_attempts})`)
      } else {
        setErrorMsg(err?.message || 'Gagal masuk ke panel admin. Periksa email, kata sandi, atau koneksi server.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 md:p-8">
      {/* Top Bar Switcher */}
      <div className="max-w-5xl mx-auto w-full flex flex-wrap items-center justify-between gap-2 pb-5 sm:pb-6">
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
      <div className="mx-auto my-auto grid max-w-4xl w-full overflow-hidden rounded-[24px] sm:rounded-[28px] bg-white shadow-soft md:grid-cols-2 border border-slate-200/70">
        {/* Left Side Art / Branding */}
        <div className="login-art p-6 text-white sm:p-8 md:p-11 flex flex-col justify-between">
          <div>
            <div className="pb-5 sm:pb-6 border-b border-white/15">
              <img
                src={logoWhite}
                alt="Logo Yayasan Humaira - Ponpes Humairah"
                className="h-11 sm:h-14 md:h-16 w-auto max-w-full object-contain"
              />
            </div>

            <h2 className="mt-6 sm:mt-7 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Portal Panitia PPDB
            </h2>
            <p className="mt-3 text-sm leading-6 text-blue-100">
              Sistem manajemen internal penerimaan santri baru Pondok Pesantren Humairah Tahun Ajaran 2026/2027.
            </p>

            <div className="mt-8 space-y-3.5 text-sm text-blue-100">
              <p className="flex items-center gap-3">
                <CheckCircle2 size={17} className="text-sun shrink-0" />
                Pemantauan pendaftar harian secara terpusat
              </p>
              <p className="flex items-center gap-3">
                <CheckCircle2 size={17} className="text-sun shrink-0" />
                Verifikasi berkas, pembayaran &amp; cetak kartu santri
              </p>
              <p className="flex items-center gap-3">
                <CheckCircle2 size={17} className="text-sun shrink-0" />
                Notifikasi WhatsApp &amp; laporan rekapitulasi PPDB
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-white/10 p-4 text-xs leading-relaxed text-blue-100 border border-white/15">
            <p className="flex items-center gap-1.5 font-bold text-sun mb-1">
              <ShieldCheck size={15} /> Proteksi Akses Panitia &amp; Kepala Sekolah
            </p>
            Autentikasi terhubung ke server backend menggunakan token JWT dan pembatasan percobaan login.
          </div>
        </div>

        {/* Right Form */}
        <form className="p-6 sm:p-8 md:p-11 flex flex-col justify-between" onSubmit={handleLogin} noValidate>
          <div>
            <div className="mb-7">
              <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">ADMIN HUMAIRA</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Masukkan email dan kata sandi panitia atau kepala sekolah untuk mengakses panel pengelolaan PPDB.
              </p>
            </div>

            {/* Error / Lockout Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-800"
              >
                <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-rose-900">
                    {isLocked ? 'Akses Dikunci Sementara' : 'Autentikasi Gagal'}
                  </p>
                  <p className="mt-0.5">
                    {isLocked
                      ? `Terlalu banyak percobaan gagal. Silakan tunggu ${lockSeconds} detik sebelum mencoba kembali.`
                      : errorMsg}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email Admin <span className="text-rose-500">*</span>
                </span>
                <input
                  className="field disabled:bg-slate-100 disabled:text-slate-400"
                  type="email"
                  autoComplete="username"
                  placeholder="admin@gmail.com"
                  value={email}
                  disabled={isLocked || submitting}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errorMsg) setErrorMsg('')
                  }}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Kata Sandi <span className="text-rose-500">*</span>
                </span>
                <div className="relative">
                  <input
                    className="field pr-11 disabled:bg-slate-100 disabled:text-slate-400"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={pass}
                    disabled={isLocked || submitting}
                    onChange={(e) => {
                      setPass(e.target.value)
                      if (errorMsg) setErrorMsg('')
                    }}
                    required
                  />
                  <button
                    type="button"
                    disabled={isLocked || submitting}
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition disabled:opacity-50"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-300 text-brand-600" />
                Ingat sesi di perangkat ini
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="font-semibold text-brand-700 hover:underline"
              >
                Lupa sandi?
              </button>
            </div>

            <Button type="submit" disabled={isLocked || submitting} className="mt-6 w-full !py-3">
              {isLocked ? (
                <>Terkunci ({lockSeconds} dtk)</>
              ) : submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" /> Memverifikasi...
                </>
              ) : (
                <>
                  Masuk ke Dashboard Admin <ChevronRight size={17} />
                </>
              )}
            </Button>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-4 text-center">
            <p className="text-[11px] leading-relaxed text-slate-400">
              Terhubung ke API Autentikasi: <span className="font-mono text-slate-500">{API_BASE_URL}</span>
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
              Untuk reset kata sandi akun panitia atau kepala sekolah, silakan hubungi administrator sistem PPDB Ponpes Humairah.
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
function Register({ go, onRegistered }) {
  const [form, setForm] = useState({
    name: '',
    nik: '',
    birth: '',
    gender: 'Laki-laki',
    phone: '',
    email: '',
    school: '',
    address: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [createdRecord, setCreatedRecord] = useState(null)

  const update = (k) => (e) => {
    setForm((prev) => ({ ...prev, [k]: e.target.value }))
    if (errorMsg) setErrorMsg('')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      setErrorMsg('Mohon lengkapi nama lengkap calon santri dan nomor WhatsApp orang tua/wali.')
      return
    }
    if (form.nik.trim() && !/^\d{16}$/.test(form.nik.trim())) {
      setErrorMsg('NIK calon santri harus terdiri dari 16 digit angka.')
      return
    }

    setSubmitting(true)
    setErrorMsg('')
    try {
      const payload = {
        full_name: form.name.trim(),
        nik_number: form.nik.trim() || undefined,
        birth_date: form.birth || undefined,
        gender_type: form.gender || 'Laki-laki',
        program_code: 'REGULER',
        origin_school: form.school.trim() || undefined,
        guardian_phone: form.phone.trim(),
        guardian_email: form.email.trim() || undefined,
        domicile_address: form.address.trim() || undefined,
      }
      const res = await registerApplicant(payload)
      const created = res?.data || {}
      setCreatedRecord(created)
      if (created.registration_no) {
        onRegistered?.(created)
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengirim formulir pendaftaran ke server.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <SectionTitle
        eyebrow="Langkah 1 dari 3"
        title="Formulir Pendaftaran Calon Santri"
        desc="Isi identitas calon santri dan nomor kontak orang tua/wali untuk mendapatkan nomor registrasi PPDB resmi."
      />

      {createdRecord ? (
        <div className="panel p-6 sm:p-8 text-center max-w-xl mx-auto">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Pendaftaran Berhasil Disimpan!</h3>
          <p className="mt-2 text-sm text-slate-500">
            Data calon santri <strong>{createdRecord.full_name || form.name}</strong> telah tercatat di sistem PPDB Ponpes Humairah.
          </p>
          <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">Nomor Registrasi Anda</p>
            <p className="mt-1 text-2xl font-mono font-black tracking-widest text-brand-900">
              {createdRecord.registration_no || '-'}
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              Simpan nomor registrasi ini untuk melanjutkan unggah berkas dan pembayaran.
            </p>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
            <Button onClick={() => go('documents')} className="w-full sm:w-auto">
              Lanjut ke Upload Berkas <ChevronRight size={16} />
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setCreatedRecord(null)
                setForm({
                  name: '',
                  nik: '',
                  birth: '',
                  gender: 'Laki-laki',
                  phone: '',
                  email: '',
                  school: '',
                  address: '',
                })
              }}
              className="w-full sm:w-auto"
            >
              Daftarkan Santri Lain
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="panel p-5 sm:p-6 md:p-9 space-y-6 sm:space-y-7" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-brand-700">
                <ClipboardList size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Data Calon Santri Baru</h3>
                <p className="text-xs text-slate-500">Tahap 1 · Data Diri & Kontak Wali</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Kelengkapan Form:</span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-brand-700">Langkah 1 / 3</span>
            </div>
          </div>

          <ApiNoticeBanner kind="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />

          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-brand-700">
              A. Identitas Calon Santri
            </p>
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
              <div className="md:col-span-2">
                <Field
                  label="Asal Sekolah / Madrasah"
                  placeholder="Contoh: SMP Negeri 1 / MTs Al-Falah"
                  value={form.school}
                  onChange={update('school')}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-brand-700">
              B. Kontak & Domisili Orang Tua / Wali
            </p>
            <div className="grid gap-5 md:grid-cols-2">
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
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <Button variant="outline" onClick={() => go('landing')} className="w-full sm:w-auto" disabled={submitting}>
              Kembali ke Web Publik
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Menyimpan Data...
                </>
              ) : (
                <>
                  Simpan & Lanjut Unggah Berkas <ChevronRight size={16} />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

// ----------------------------------------------------
// F04: Upload Berkas (Portal Calon Santri)
// ----------------------------------------------------
function Documents({ go, activeRegistrationNo, onSetRegistrationNo }) {
  const [regInput, setRegInput] = useState(activeRegistrationNo || '')
  const [docsByCategory, setDocsByCategory] = useState({})
  const [loading, setLoading] = useState(false)
  const [uploadingId, setUploadingId] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [serverPercent, setServerPercent] = useState(null)

  const docTypes = [
    { id: 'photo', name: 'Pas Foto Calon Santri', desc: 'Format JPG/PNG latar biru/merah, maks 2MB', required: true },
    { id: 'kk', name: 'Kartu Keluarga (KK)', desc: 'Scan asli atau fotokopi jelas format PDF/JPG', required: true },
    { id: 'akta', name: 'Akta Kelahiran', desc: 'Scan asli akta kelahiran calon santri format PDF/JPG', required: true },
    { id: 'ijazah', name: 'Ijazah / Surat Keterangan Lulus', desc: 'Scan surat keterangan dari sekolah asal', required: false },
  ]

  useEffect(() => {
    setRegInput(activeRegistrationNo || '')
  }, [activeRegistrationNo])

  const loadDocuments = useCallback(async (regNo) => {
    const cleanReg = (regNo || '').trim()
    if (!cleanReg) {
      setDocsByCategory({})
      setServerPercent(null)
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getApplicantDocuments(cleanReg)
      const payload = res?.data || {}
      const list = Array.isArray(payload.documents) ? payload.documents : Array.isArray(payload) ? payload : []
      const map = {}
      list.forEach((d) => {
        if (d?.doc_category) map[d.doc_category] = d
      })
      setDocsByCategory(map)
      setServerPercent(typeof payload.completion_percent === 'number' ? payload.completion_percent : null)
    } catch (err) {
      setDocsByCategory({})
      setServerPercent(null)
      setErrorMsg(err.message || 'Gagal memuat daftar berkas dari server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeRegistrationNo) {
      loadDocuments(activeRegistrationNo)
    }
  }, [activeRegistrationNo, loadDocuments])

  const totalRequired = docTypes.length
  const selectedCount = docTypes.filter((d) => docsByCategory[d.id]).length
  const percent = serverPercent ?? Math.round((selectedCount / totalRequired) * 100)

  const handleLoadRegNo = (e) => {
    e.preventDefault()
    const clean = regInput.trim().toUpperCase()
    if (!clean) {
      setErrorMsg('Masukkan nomor registrasi calon santri terlebih dahulu (contoh: HM-2026-0018).')
      return
    }
    onSetRegistrationNo?.(clean)
    loadDocuments(clean)
  }

  const handleFileChange = async (docCategory, e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const cleanReg = (activeRegistrationNo || regInput).trim().toUpperCase()
    if (!cleanReg) {
      setErrorMsg('Silakan isi Formulir Pendaftaran terlebih dahulu atau masukkan Nomor Registrasi Anda di atas.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Ukuran file melebihi batas maksimal 2 MB.')
      return
    }

    setUploadingId(docCategory)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await uploadApplicantDocument(cleanReg, docCategory, file)
      onSetRegistrationNo?.(cleanReg)
      setSuccessMsg(`Berkas "${file.name}" berhasil diunggah ke server.`)
      await loadDocuments(cleanReg)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengunggah berkas ke server.')
    } finally {
      setUploadingId('')
    }
  }

  const removeFile = async (docCategory) => {
    const cleanReg = (activeRegistrationNo || regInput).trim().toUpperCase()
    if (!cleanReg) return
    setDeletingId(docCategory)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await deleteApplicantDocument(cleanReg, docCategory)
      setSuccessMsg('Berkas berhasil dihapus dari server.')
      await loadDocuments(cleanReg)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus berkas.')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Langkah 2 dari 3"
        title="Upload Berkas Persyaratan"
        desc="Unggah dokumen persyaratan calon santri langsung ke server PPDB berdasarkan nomor registrasi Anda."
      />

      {/* Active Registration Selector */}
      <form onSubmit={handleLoadRegNo} className="panel mb-5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="block flex-1">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-700">
            Nomor Registrasi Calon Santri
          </span>
          <input
            className="field font-mono"
            placeholder="Contoh: HM-2026-0018"
            value={regInput}
            onChange={(e) => setRegInput(e.target.value)}
          />
        </label>
        <div className="flex gap-2">
          <Button type="submit" variant="outline" disabled={loading} className="w-full sm:w-auto">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
            Muat Berkas
          </Button>
        </div>
      </form>

      <ApiNoticeBanner kind="error" message={errorMsg} onDismiss={() => setErrorMsg('')} className="mb-4" />
      <ApiNoticeBanner kind="success" message={successMsg} onDismiss={() => setSuccessMsg('')} className="mb-4" />

      {!activeRegistrationNo && !regInput && (
        <ApiNoticeBanner
          kind="info"
          message="Belum ada nomor registrasi aktif. Silakan isi Formulir Pendaftaran pada Langkah 1 terlebih dahulu, atau masukkan nomor registrasi Anda di kolom atas."
          className="mb-4"
        />
      )}

      <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="panel p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900">Dokumen Wajib & Pendukung</h3>
              <p className="mt-0.5 text-xs text-slate-500">Mendukung format PDF, JPG, atau PNG (Maks 2 MB)</p>
            </div>
            <Badge kind={selectedCount === totalRequired ? 'green' : 'yellow'}>
              {selectedCount} dari {totalRequired} dokumen terunggah
            </Badge>
          </div>

          <div className="space-y-3.5">
            {docTypes.map((doc) => {
              const uploaded = docsByCategory[doc.id]
              const isSelected = Boolean(uploaded)
              const isUploading = uploadingId === doc.id
              const isDeleting = deletingId === doc.id
              const fileUrl = resolveAssetUrl(uploaded?.file_url || uploaded?.file_path)
              const isLockedDoc = uploaded?.verification_state === 'Terverifikasi'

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
                      {isUploading ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">{doc.name}</p>
                        {doc.required && <span className="text-[10px] font-bold text-rose-500">*Wajib</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400 truncate">
                        {isSelected ? (
                          <span className="font-medium text-emerald-700">
                            Terunggah: {uploaded.file_name || uploaded.original_name || doc.id}
                            {uploaded.file_size_kb ? ` (${uploaded.file_size_kb} KB)` : ''}
                          </span>
                        ) : (
                          doc.desc
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {isSelected ? (
                      <>
                        {fileUrl && (
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-brand-700"
                          >
                            <Eye size={13} /> Lihat
                          </a>
                        )}
                        <Badge kind={uploaded.verification_state === 'Perlu revisi' ? 'red' : 'green'}>
                          {uploaded.verification_state || 'Terunggah'}
                        </Badge>
                        {!isLockedDoc && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => removeFile(doc.id)}
                            aria-label={`Hapus berkas ${doc.name}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition disabled:opacity-50"
                          >
                            {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <X size={15} />}
                          </button>
                        )}
                      </>
                    ) : (
                      <label
                        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-blue-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-blue-100 transition ${
                          isUploading ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                        {isUploading ? 'Mengunggah...' : 'Pilih Berkas'}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => handleFileChange(doc.id, e)}
                        />
                      </label>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => go('register')} className="w-full sm:w-auto">
              Kembali ke Formulir
            </Button>
            <Button onClick={() => go('payment')} className="w-full sm:w-auto">
              Lanjut ke Pembayaran <ChevronRight size={16} />
            </Button>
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
              <Info size={14} /> Terhubung ke Server PPDB
            </p>
            <p className="mt-1 text-slate-600 leading-relaxed">
              Setiap berkas yang dipilih langsung dikirim ke server penyimpanan dokumen panitia untuk diverifikasi.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F05: Form Pembayaran (Portal Calon Santri + Midtrans Payment Gateway)
// ----------------------------------------------------
function Payment({ go, activeRegistrationNo, onSetRegistrationNo, publicInfo }) {
  const [regInput, setRegInput] = useState(activeRegistrationNo || '')
  const [banks, setBanks] = useState(DEFAULT_BANK_ACCOUNTS)
  const [midtransConfig, setMidtransConfig] = useState(null)
  const [method, setMethod] = useState('Midtrans Gateway')
  const [selectedBank, setSelectedBank] = useState('BSI')
  const [referenceCode, setReferenceCode] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [paymentInfo, setPaymentInfo] = useState(null)
  const [snapRedirectUrl, setSnapRedirectUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [payingMidtrans, setPayingMidtrans] = useState(false)
  const [syncingMidtrans, setSyncingMidtrans] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setRegInput(activeRegistrationNo || '')
  }, [activeRegistrationNo])

  useEffect(() => {
    let mounted = true
    getBankAccounts()
      .then((res) => {
        if (!mounted) return
        const list = Array.isArray(res?.data) ? res.data : []
        const transferBanks = list.filter((b) => (b.bank_code || '').toUpperCase() !== 'QRIS')
        if (transferBanks.length > 0) {
          setBanks(transferBanks)
          setSelectedBank((prev) =>
            transferBanks.some((b) => b.bank_code === prev) ? prev : transferBanks[0].bank_code
          )
        }
      })
      .catch(() => {
        // fallback ke DEFAULT_BANK_ACCOUNTS
      })

    getMidtransConfig()
      .then((res) => {
        if (!mounted) return
        const cfg = res?.data || null
        setMidtransConfig(cfg)
        if (cfg && cfg.enabled === false) {
          setMethod('Transfer Bank')
        }
      })
      .catch(() => {
        if (!mounted) return
        setMidtransConfig(null)
      })

    return () => {
      mounted = false
    }
  }, [])

  const loadPaymentInfo = useCallback(async (regNo) => {
    const cleanReg = (regNo || '').trim()
    if (!cleanReg) {
      setPaymentInfo(null)
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getApplicantPayment(cleanReg)
      setPaymentInfo(res?.data || null)
    } catch (err) {
      setPaymentInfo(null)
      setErrorMsg(err.message || 'Gagal memuat informasi tagihan pembayaran.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeRegistrationNo) {
      loadPaymentInfo(activeRegistrationNo)
    }
  }, [activeRegistrationNo, loadPaymentInfo])

  const copyAccount = (text) => {
    navigator.clipboard?.writeText?.(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLoadRegNo = (e) => {
    e.preventDefault()
    const clean = regInput.trim().toUpperCase()
    if (!clean) {
      setErrorMsg('Masukkan nomor registrasi calon santri terlebih dahulu.')
      return
    }
    onSetRegistrationNo?.(clean)
    loadPaymentInfo(clean)
  }

  const handleSyncMidtrans = useCallback(
    async (explicitRegNo, { silent = false } = {}) => {
      const cleanReg = (explicitRegNo || activeRegistrationNo || regInput).trim().toUpperCase()
      if (!cleanReg) {
        if (!silent) setErrorMsg('Masukkan nomor registrasi terlebih dahulu untuk sinkronisasi pembayaran.')
        return
      }
      setSyncingMidtrans(true)
      if (!silent) {
        setErrorMsg('')
        setSuccessMsg('')
        setInfoMsg('')
      }
      try {
        const res = await syncMidtransPaymentStatus(cleanReg)
        const syncData = res?.data || {}
        const nextState = syncData.payment_state || syncData.status
        const txStatus = syncData.midtrans_status || syncData.transaction_status
        if (nextState === 'Lunas' || txStatus === 'settlement' || txStatus === 'capture') {
          setSuccessMsg(res?.message || 'Pembayaran Midtrans terkonfirmasi LUNAS!')
        } else if (!silent) {
          setInfoMsg(
            res?.message ||
              `Status Midtrans terbaru: ${txStatus || nextState || 'Menunggu pembayaran'}.`
          )
        }
        await loadPaymentInfo(cleanReg)
      } catch (err) {
        if (!silent) {
          setErrorMsg(err.message || 'Gagal menyinkronkan status pembayaran Midtrans.')
        }
      } finally {
        setSyncingMidtrans(false)
      }
    },
    [activeRegistrationNo, regInput, loadPaymentInfo]
  )

  const handlePayWithMidtrans = async () => {
    const cleanReg = (activeRegistrationNo || regInput).trim().toUpperCase()
    if (!cleanReg) {
      setErrorMsg('Silakan isi Formulir Pendaftaran terlebih dahulu atau masukkan Nomor Registrasi Anda di atas.')
      return
    }

    setPayingMidtrans(true)
    setErrorMsg('')
    setSuccessMsg('')
    setInfoMsg('')
    setSnapRedirectUrl('')

    try {
      let cfg = midtransConfig
      if (!cfg) {
        const cfgRes = await getMidtransConfig()
        cfg = cfgRes?.data || null
        setMidtransConfig(cfg)
      }

      if (!cfg?.enabled) {
        throw new Error('Layanan Payment Gateway Midtrans belum diaktifkan pada server backend.')
      }

      const txRes = await createMidtransSnapTransaction(cleanReg)
      const txData = txRes?.data || {}
      const snapToken = txData.snap_token || txData.token
      const redirectUrl = txData.redirect_url || ''
      if (redirectUrl) setSnapRedirectUrl(redirectUrl)

      if (!snapToken) {
        if (redirectUrl) {
          window.open(redirectUrl, '_blank', 'noopener,noreferrer')
          setInfoMsg('Halaman pembayaran Midtrans dibuka di tab baru. Setelah membayar, klik "Sinkronkan Status".')
          await loadPaymentInfo(cleanReg)
          return
        }
        throw new Error('Server tidak mengembalikan Snap Token Midtrans.')
      }

      onSetRegistrationNo?.(cleanReg)

      try {
        const snap = await loadMidtransSnapScript({
          snap_script_url: cfg.snap_script_url || cfg.snap_url,
          client_key: cfg.client_key,
        })

        snap.pay(snapToken, {
          onSuccess: async () => {
            setSuccessMsg('Pembayaran berhasil diproses melalui Midtrans! Menyinkronkan status...')
            await handleSyncMidtrans(cleanReg, { silent: false })
          },
          onPending: async () => {
            setInfoMsg('Transaksi Midtrans dibuat dan menunggu pembayaran Anda (Pending). Selesaikan pembayaran lalu klik Sinkronkan Status.')
            await handleSyncMidtrans(cleanReg, { silent: true })
          },
          onError: async (result) => {
            setErrorMsg(result?.status_message || 'Terjadi kesalahan saat memproses pembayaran di Midtrans.')
            await loadPaymentInfo(cleanReg)
          },
          onClose: async () => {
            setInfoMsg('Jendela pembayaran Midtrans ditutup. Jika Anda sudah membayar, klik "Sinkronkan Status Midtrans".')
            await handleSyncMidtrans(cleanReg, { silent: true })
          },
        })
      } catch (scriptErr) {
        if (redirectUrl) {
          window.open(redirectUrl, '_blank', 'noopener,noreferrer')
          setInfoMsg('Popup Snap terblokir browser — halaman pembayaran Midtrans dibuka di tab baru.')
          await loadPaymentInfo(cleanReg)
        } else {
          throw scriptErr
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memulai transaksi Midtrans Payment Gateway.')
    } finally {
      setPayingMidtrans(false)
    }
  }

  const handleUploadProof = async () => {
    const cleanReg = (activeRegistrationNo || regInput).trim().toUpperCase()
    if (!cleanReg) {
      setErrorMsg('Silakan isi Formulir Pendaftaran terlebih dahulu atau masukkan Nomor Registrasi Anda di atas.')
      return
    }
    if (!proofFile) {
      setErrorMsg('Pilih file bukti transfer / pembayaran terlebih dahulu (JPG, PNG, atau PDF maks. 2 MB).')
      return
    }
    if (proofFile.size > 2 * 1024 * 1024) {
      setErrorMsg('Ukuran file bukti pembayaran melebihi batas maksimal 2 MB.')
      return
    }

    setSubmitting(true)
    setErrorMsg('')
    setSuccessMsg('')
    setInfoMsg('')
    try {
      const bankCode = method === 'Transfer Bank' ? selectedBank : 'QRIS'
      const res = await uploadApplicantPayment(cleanReg, {
        payment_method: method,
        bank_code: bankCode,
        reference_code: referenceCode.trim() || undefined,
        proof_file: proofFile,
      })
      onSetRegistrationNo?.(cleanReg)
      setSuccessMsg(res?.message || 'Bukti pembayaran berhasil dikirim ke server dan menunggu verifikasi panitia.')
      setProofFile(null)
      await loadPaymentInfo(cleanReg)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengunggah bukti pembayaran.')
    } finally {
      setSubmitting(false)
    }
  }

  const activeBank = banks.find((b) => b.bank_code === selectedBank) || banks[0]
  const fees = publicInfo?.fees || DEFAULT_PUBLIC_INFO.fees
  const formFee = paymentInfo?.form_fee_amount ?? paymentInfo?.bill?.form_fee_amount ?? fees.form_fee_amount ?? 100000
  const adminFee = paymentInfo?.admin_fee_amount ?? paymentInfo?.bill?.admin_fee_amount ?? fees.admin_fee_amount ?? 50000
  const totalFee = paymentInfo?.total_amount ?? paymentInfo?.amount_idr ?? paymentInfo?.bill?.total_amount ?? (formFee + adminFee)
  const paymentState = paymentInfo?.payment_state || paymentInfo?.status || 'Menunggu Konfirmasi'
  const isPaid = paymentState === 'Lunas'
  const existingProofUrl = resolveAssetUrl(
    paymentInfo?.proof_file_url ||
      paymentInfo?.proof_file_path ||
      paymentInfo?.proof_url ||
      paymentInfo?.payment?.proof_file_url ||
      paymentInfo?.payment?.proof_file_path
  )

  return (
    <>
      <SectionTitle
        eyebrow="Langkah 3 dari 3"
        title="Biaya & Pembayaran Pendaftaran"
        desc="Bayar instan melalui Payment Gateway Midtrans (VA, QRIS, E-Wallet) atau unggah bukti transfer manual ke panitia PPDB."
      />

      {/* Active Registration Selector */}
      <form onSubmit={handleLoadRegNo} className="panel mb-5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="block flex-1">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-700">
            Nomor Registrasi Calon Santri
          </span>
          <input
            className="field font-mono"
            placeholder="Contoh: HM-2026-0018"
            value={regInput}
            onChange={(e) => setRegInput(e.target.value)}
          />
        </label>
        <Button type="submit" variant="outline" disabled={loading} className="w-full sm:w-auto">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          Cek Tagihan
        </Button>
      </form>

      <ApiNoticeBanner kind="error" message={errorMsg} onDismiss={() => setErrorMsg('')} className="mb-4" />
      <ApiNoticeBanner kind="success" message={successMsg} onDismiss={() => setSuccessMsg('')} className="mb-4" />
      <ApiNoticeBanner kind="info" message={infoMsg} onDismiss={() => setInfoMsg('')} className="mb-4" />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-base">Rincian Tagihan Pendaftaran</h3>
            <Badge kind={isPaid ? 'green' : 'yellow'}>{paymentState}</Badge>
          </div>
          <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <div className="flex justify-between py-2 text-sm text-slate-600">
              <span>Biaya Formulir Pendaftaran PPDB</span>
              <span className="font-medium text-slate-900">{money(formFee)}</span>
            </div>
            <div className="flex justify-between py-2 text-sm text-slate-600">
              <span>Administrasi & Tes Potensi Masuk</span>
              <span className="font-medium text-slate-900">{money(adminFee)}</span>
            </div>
            <div className="flex justify-between pt-3 text-base font-bold text-brand-700">
              <span>Total Pembayaran</span>
              <span>{money(totalFee)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="mt-6">
            <p className="mb-3 text-sm font-bold text-slate-800">Pilih Metode Pembayaran</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'Midtrans Gateway',
                  title: 'Midtrans Otomatis',
                  desc: 'VA Bank, QRIS, GoPay, ShopeePay · Verifikasi instan',
                  badge: midtransConfig?.enabled ? (midtransConfig?.is_production ? 'Live' : 'Sandbox') : null,
                },
                {
                  id: 'Transfer Bank',
                  title: 'Transfer Manual',
                  desc: 'Transfer ke rekening pondok & upload bukti',
                },
                {
                  id: 'E-Wallet / QRIS',
                  title: 'QRIS Manual',
                  desc: 'Pindai QRIS pondok & upload bukti',
                },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    method === m.id ? 'border-brand-600 bg-blue-50/60 ring-2 ring-brand-100' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 text-sm">{m.title}</span>
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
                        method === m.id ? 'border-brand-600 bg-brand-600' : 'border-slate-300'
                      }`}
                    >
                      {method === m.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{m.desc}</p>
                  {m.badge && (
                    <span className="mt-2 inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Midtrans {m.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Mode A: Midtrans Payment Gateway */}
          {method === 'Midtrans Gateway' ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/80 via-white to-amber-50/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-brand-700 p-2.5 text-white">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Pembayaran Online Midtrans Snap</p>
                      <p className="text-xs text-slate-500">
                        {midtransConfig?.enabled
                          ? `Terhubung ke Midtrans (${midtransConfig.is_production ? 'Production' : 'Sandbox'})`
                          : 'Memeriksa koneksi Midtrans backend...'}
                      </p>
                    </div>
                  </div>
                  {midtransConfig?.enabled && (
                    <Badge kind={midtransConfig.is_production ? 'green' : 'blue'}>
                      {midtransConfig.is_production ? 'LIVE' : 'SANDBOX'}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
                  {['QRIS', 'BCA VA', 'BNI VA', 'BRI VA', 'Mandiri Bill', 'GoPay', 'ShopeePay'].map((ch) => (
                    <span key={ch} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                      {ch}
                    </span>
                  ))}
                </div>

                {/* Existing Midtrans transaction info from backend */}
                {paymentInfo?.midtrans_order_id && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs">
                    <div>
                      <p className="text-slate-400">Order ID Midtrans</p>
                      <p className="font-mono font-bold text-slate-800 break-all">{paymentInfo.midtrans_order_id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Status Transaksi</p>
                      <p className="font-bold text-brand-700 uppercase">
                        {paymentInfo.midtrans_status || paymentState}
                        {paymentInfo.midtrans_payment_type ? ` (${paymentInfo.midtrans_payment_type})` : ''}
                      </p>
                    </div>
                  </div>
                )}

                {isPaid ? (
                  <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    <span>Pembayaran pendaftaran untuk nomor registrasi ini sudah terkonfirmasi LUNAS.</span>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col sm:flex-row flex-wrap gap-2.5">
                    <Button
                      onClick={handlePayWithMidtrans}
                      disabled={payingMidtrans || syncingMidtrans}
                      className="w-full sm:w-auto !bg-brand-700 hover:!bg-brand-900"
                    >
                      {payingMidtrans ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Membuka Midtrans Snap...
                        </>
                      ) : (
                        <>
                          <WalletCards size={16} /> Bayar Sekarang via Midtrans
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleSyncMidtrans()}
                      disabled={syncingMidtrans || payingMidtrans}
                      className="w-full sm:w-auto"
                    >
                      {syncingMidtrans ? (
                        <>
                          <Loader2 size={15} className="animate-spin" /> Menyinkronkan...
                        </>
                      ) : (
                        <>
                          <RefreshCw size={15} /> Sinkronkan Status Midtrans
                        </>
                      )}
                    </Button>
                    {snapRedirectUrl && (
                      <a
                        href={snapRedirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-brand-700 hover:bg-blue-100 transition"
                      >
                        Buka Link Pembayaran <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Button variant="outline" onClick={() => go('documents')} className="w-full sm:w-auto">
                  Kembali ke Berkas
                </Button>
                <Button variant="secondary" onClick={() => go('home')} className="w-full sm:w-auto">
                  Selesai &amp; Ke Beranda <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Mode B: Manual Transfer Bank / QRIS */}
              {method === 'Transfer Bank' ? (
                <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {banks.map((b) => (
                      <button
                        key={b.bank_code}
                        type="button"
                        onClick={() => setSelectedBank(b.bank_code)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          selectedBank === b.bank_code ? 'bg-brand-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {b.bank_code}
                      </button>
                    ))}
                  </div>
                  {activeBank && (
                    <div className="space-y-1 text-xs">
                      <p className="text-slate-400 font-medium">{activeBank.bank_name}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm sm:text-base font-mono font-bold text-slate-900 break-all">
                          {activeBank.account_number}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyAccount(activeBank.account_number)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900 shrink-0"
                        >
                          {copied ? <CheckCheck size={14} className="text-emerald-600" /> : <Copy size={14} />}
                          {copied ? 'Tersalin' : 'Salin No. Rek'}
                        </button>
                      </div>
                      <p className="text-slate-500">a.n. {activeBank.account_holder}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-xs font-bold text-slate-700 mb-2">QRIS Resmi Ponpes Humairah</p>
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

              {/* Reference Code + Upload Proof */}
              <div className="mt-6 border-t border-slate-100 pt-5 space-y-4">
                <Field
                  label="Kode Referensi / Nomor Transaksi"
                  placeholder="Contoh: TRX-20261022-99 (opsional)"
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  hint="Sesuai struk transfer"
                />

                <div>
                  <span className="mb-2 block text-sm font-bold text-slate-800">Upload Bukti Transfer / Pembayaran</span>
                  <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer rounded-xl border border-dashed border-slate-300 p-4 hover:border-brand-500 hover:bg-blue-50/20 transition">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="rounded-xl bg-blue-50 p-2.5 text-brand-700 shrink-0">
                        <UploadCloud size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {proofFile ? proofFile.name : 'Pilih file screenshot bukti transfer'}
                        </p>
                        <p className="text-xs text-slate-400">
                          {proofFile ? `${Math.round(proofFile.size / 1024)} KB · Siap dikirim ke server` : 'JPG, PNG, atau PDF (maks 2MB)'}
                        </p>
                      </div>
                    </div>
                    <span className="self-start sm:self-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs shrink-0">
                      Browse
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) {
                          setProofFile(f)
                          setErrorMsg('')
                        }
                      }}
                    />
                  </label>

                  {existingProofUrl && (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-800">
                      <span className="font-semibold">Bukti pembayaran sebelumnya sudah tersimpan di server.</span>
                      <a
                        href={existingProofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold underline"
                      >
                        Lihat Bukti <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Button variant="outline" onClick={() => go('documents')} className="w-full sm:w-auto" disabled={submitting}>
                  Kembali ke Berkas
                </Button>
                <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                  <Button onClick={handleUploadProof} disabled={submitting || !proofFile} className="w-full sm:w-auto">
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Mengirim Bukti...
                      </>
                    ) : (
                      <>
                        <UploadCloud size={16} /> Kirim Bukti Pembayaran
                      </>
                    )}
                  </Button>
                  <Button variant="secondary" onClick={() => go('home')} className="w-full sm:w-auto" disabled={submitting}>
                    Ke Beranda <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Info Box */}
        <div className="space-y-4">
          <div className="panel overflow-hidden">
            <div className="bg-gradient-to-br from-brand-900 via-brand-700 to-blue-600 p-6 text-white">
              <WalletCards size={26} />
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-blue-100">Total Biaya Pendaftaran</p>
              <p className="mt-1 text-3xl font-extrabold">{money(totalFee)}</p>
              <p className="mt-2 text-xs text-blue-100">
                Status: <strong>{paymentState}</strong>
                {paymentInfo?.midtrans_status ? ` · Midtrans: ${paymentInfo.midtrans_status}` : ''}
              </p>
            </div>
            <div className="p-6">
              <p className="text-sm font-bold text-slate-900">
                {method === 'Midtrans Gateway' ? 'Alur Pembayaran Midtrans' : 'Alur Konfirmasi Manual'}
              </p>
              {method === 'Midtrans Gateway' ? (
                <ol className="mt-3 space-y-2.5 text-xs text-slate-500">
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">1.</span> Pastikan Nomor Registrasi calon santri sudah terisi.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">2.</span> Klik <strong>Bayar Sekarang via Midtrans</strong> untuk membuka popup Snap.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">3.</span> Pilih metode pembayaran (VA Bank, QRIS, GoPay, ShopeePay) dan selesaikan.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">4.</span> Status pembayaran otomatis terupdate menjadi <strong>Lunas</strong> (atau klik Sinkronkan Status).
                  </li>
                </ol>
              ) : (
                <ol className="mt-3 space-y-2.5 text-xs text-slate-500">
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">1.</span> Lakukan transfer sesuai nominal pas.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">2.</span> Simpan resi / tangkapan layar pembayaran.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">3.</span> Unggah pada form bukti di samping dan klik Kirim Bukti.
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-brand-700">4.</span> Panitia PPDB memvalidasi status pembayaran Anda.
                  </li>
                </ol>
              )}

              <div className="mt-5 rounded-xl bg-blue-50 p-3.5 text-xs leading-relaxed text-brand-900 border border-blue-200">
                <span className="font-bold">Info Gateway:</span>{' '}
                {method === 'Midtrans Gateway'
                  ? 'Pembayaran diproses aman melalui Midtrans Payment Gateway & webhook backend terverifikasi SHA-512.'
                  : 'Bukti transfer yang diunggah akan langsung masuk ke antrean validasi Panitia PPDB.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// F06: Cetak Kartu (Panel Panitia Admin)
// ----------------------------------------------------
function CardPage({ selectedCardApplicantId, onSelectCardApplicantId, go, publicInfo }) {
  const [options, setOptions] = useState([])
  const [selectedId, setSelectedId] = useState(selectedCardApplicantId || '')
  const [cardData, setCardData] = useState(null)
  const [loadingList, setLoadingList] = useState(false)
  const [loadingCard, setLoadingCard] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (selectedCardApplicantId) {
      setSelectedId(String(selectedCardApplicantId))
    }
  }, [selectedCardApplicantId])

  const loadApplicantOptions = useCallback(async () => {
    setLoadingList(true)
    setErrorMsg('')
    try {
      const res = await getApplicants({ page: 1, limit: 100 })
      const rows = (Array.isArray(res?.data) ? res.data : []).map(normalizeApplicant).filter(Boolean)
      setOptions(rows)
      setSelectedId((prev) => {
        if (prev && rows.some((r) => String(r.applicant_id) === String(prev))) return String(prev)
        const firstId = rows[0]?.applicant_id ? String(rows[0].applicant_id) : ''
        if (firstId) onSelectCardApplicantId?.(firstId)
        return firstId
      })
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat daftar pendaftar untuk kartu santri.')
    } finally {
      setLoadingList(false)
    }
  }, [onSelectCardApplicantId])

  useEffect(() => {
    loadApplicantOptions()
  }, [loadApplicantOptions])

  const loadCardDetail = useCallback(async (applicantId) => {
    if (!applicantId) {
      setCardData(null)
      return
    }
    setLoadingCard(true)
    setErrorMsg('')
    try {
      const res = await getApplicantCard(applicantId)
      setCardData(res?.data || null)
    } catch (err) {
      setCardData(null)
      setErrorMsg(err.message || 'Gagal memuat data kartu pendaftaran santri.')
    } finally {
      setLoadingCard(false)
    }
  }, [])

  useEffect(() => {
    if (selectedId) {
      loadCardDetail(selectedId)
    }
  }, [selectedId, loadCardDetail])

  const institution = publicInfo?.institution || DEFAULT_PUBLIC_INFO.institution
  const photoUrl = resolveAssetUrl(cardData?.photo_url)

  return (
    <>
      <SectionTitle
        eyebrow="Administrasi Panitia PPDB"
        title="Cetak Kartu Tanda Pendaftaran Santri"
        desc="Pilih calon santri dari database lalu cetak kartu pendaftaran resmi melalui dialog print browser."
        action={
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Pilih calon santri untuk dicetak kartunya"
              value={selectedId}
              disabled={loadingList || options.length === 0}
              onChange={(e) => {
                setSelectedId(e.target.value)
                onSelectCardApplicantId?.(e.target.value)
              }}
              className="field w-full sm:w-auto sm:min-w-[230px] cursor-pointer py-2 text-xs font-semibold"
            >
              {options.length === 0 ? (
                <option value="">{loadingList ? 'Memuat daftar santri...' : 'Belum ada data santri'}</option>
              ) : (
                options.map((a) => (
                  <option key={a.applicant_id || a.id} value={String(a.applicant_id || a.id)}>
                    {a.id} — {a.name}
                  </option>
                ))
              )}
            </select>
            <Button onClick={() => window.print()} disabled={!cardData || loadingCard} className="print-keep w-full sm:w-auto">
              <Printer size={16} /> Cetak Kartu Sekarang
            </Button>
          </div>
        }
      />

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={() => loadCardDetail(selectedId)} className="mb-5 no-print" />

      <div className="mx-auto max-w-3xl">
        {loadingCard ? (
          <div className="panel p-12 text-center text-sm text-slate-500">
            <Loader2 size={24} className="mx-auto mb-3 animate-spin text-brand-700" />
            Memuat data kartu pendaftaran dari server...
          </div>
        ) : !cardData ? (
          <div className="panel p-10 text-center text-sm text-slate-500">
            Pilih calon santri pada dropdown di atas untuk menampilkan kartu pendaftaran.
          </div>
        ) : (
          <div className="print-card overflow-hidden rounded-[22px] sm:rounded-[26px] border border-blue-100 bg-white shadow-soft">
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-brand-900 via-brand-700 to-blue-600 px-5 py-5 sm:px-7 sm:py-6 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="rounded-2xl bg-white p-1.5 shadow-sm shrink-0">
                  <img
                    src={logoPonpes}
                    alt="Logo Ponpes Humairah"
                    className="h-10 w-10 sm:h-11 sm:w-11 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] font-bold tracking-[.16em] text-blue-100 uppercase">
                    PENERIMAAN SANTRI BARU (PPDB)
                  </p>
                  <h3 className="text-base sm:text-xl font-extrabold tracking-tight">PONDOK PESANTREN HUMAIRAH</h3>
                  <p className="text-[11px] sm:text-xs text-blue-200 max-w-md">
                    {cardData.institution_address || institution.address}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-sun px-3.5 py-2 text-center text-slate-900 shadow-xs shrink-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider">TAHUN AJARAN</p>
                <p className="text-sm font-black">{institution.academic_year || '2026 / 2027'}</p>
              </div>
            </div>

            {/* Card Body */}
            <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_160px] md:p-9">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge kind={cardData.document_state === 'Terverifikasi' ? 'green' : 'yellow'}>
                    Berkas: {cardData.document_state || 'Menunggu'}
                  </Badge>
                  <Badge kind={cardData.payment_state === 'Lunas' ? 'green' : 'blue'}>
                    Bayar: {cardData.payment_state || 'Menunggu'}
                  </Badge>
                </div>

                <h2 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
                  {cardData.full_name}
                </h2>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">No. Registrasi:</span>
                  <span className="text-xl font-mono font-black tracking-widest text-brand-700">
                    {cardData.registration_no}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
                  {[
                    ['Program Pilihan', cardData.program_name || 'Reguler'],
                    ['NIK Santri', cardData.nik_number || '-'],
                    ['Asal Sekolah', cardData.origin_school || '-'],
                    ['Tanggal Terdaftar', formatDateId(cardData.registered_at)],
                    ['No. WhatsApp Wali', cardData.guardian_phone || '-'],
                    ['Status Berkas', cardData.document_state || 'Menunggu'],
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
                <div className="flex h-36 w-28 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 text-brand-700">
                  {photoUrl ? (
                    <img src={photoUrl} alt={`Foto ${cardData.full_name}`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <Users size={32} className="mx-auto text-brand-400" />
                      <span className="mt-1 block text-[10px] font-semibold text-brand-600">Foto 3x4</span>
                    </div>
                  )}
                </div>

                {/* Verification QR Box */}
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
                  <p className="mt-1 text-[10px] font-mono text-slate-400 uppercase tracking-wider text-center break-all">
                    {cardData.qr_payload || cardData.registration_no}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-blue-100 bg-blue-50/50 px-7 py-4 text-xs text-slate-500">
              <span>Bawa kartu cetak ini saat mengikuti sesi wawancara & observasi santri.</span>
              <span className="font-bold text-brand-700">PPDB HUMAIRAH · VALIDASI 2026</span>
            </div>
          </div>
        )}

        {/* Navigation below card */}
        <div className="mt-5 text-center text-xs text-slate-400 no-print">
          <p>Format cetak didukung penuh oleh browser printer (A4 / F4) berdasarkan data resmi server PPDB.</p>
          <div className="mt-3 flex flex-col sm:flex-row justify-center gap-2.5 sm:gap-3">
            <Button variant="outline" onClick={() => go('applicants')} className="w-full sm:w-auto">
              Kembali ke Data Pendaftar
            </Button>
            <Button variant="secondary" onClick={() => go('dashboard')} className="w-full sm:w-auto">
              Kembali ke Dashboard Admin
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
function Dashboard({ go, onSelectApplicant, isAdminPanitia, publicInfo }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const loadSummary = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getDashboardSummary()
      setSummary(res?.data || null)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat ringkasan dashboard dari server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  const kpi = summary?.kpi || {}
  const trend7d = Array.isArray(summary?.daily_trend_7d) ? summary.daily_trend_7d : []
  const maxTrend = Math.max(1, ...trend7d.map((d) => Number(d.count) || 0))
  const weeklyTotal = trend7d.reduce((acc, d) => acc + (Number(d.count) || 0), 0)
  const dailyAvg = trend7d.length > 0 ? Math.round((weeklyTotal / trend7d.length) * 10) / 10 : 0

  const statusDist = Array.isArray(summary?.status_distribution) ? summary.status_distribution : []
  const distTotal = statusDist.reduce((acc, item) => acc + (Number(item.count) || 0), 0)
  const donutColors = ['#1747b5', '#f4c84a', '#34d399', '#e2e8f0']
  const legendClasses = ['bg-brand-700', 'bg-sun', 'bg-emerald-400', 'bg-slate-200']

  const conicGradient = useMemo(() => {
    if (!statusDist.length || distTotal === 0) {
      return 'conic-gradient(#e2e8f0 0 100%)'
    }
    let accPct = 0
    const stops = statusDist.map((item, idx) => {
      const pct = ((Number(item.count) || 0) / distTotal) * 100
      const start = accPct
      accPct += pct
      const color = donutColors[idx % donutColors.length]
      return `${color} ${start.toFixed(1)}% ${accPct.toFixed(1)}%`
    })
    return `conic-gradient(${stops.join(', ')})`
  }, [statusDist, distTotal])

  const recentApplicants = useMemo(() => {
    const list = Array.isArray(summary?.recent_applicants) ? summary.recent_applicants : []
    return list.map(normalizeApplicant).filter(Boolean)
  }, [summary])

  const institution = publicInfo?.institution || DEFAULT_PUBLIC_INFO.institution

  return (
    <>
      <SectionTitle
        eyebrow="Monitoring Panitia PPDB"
        title="Dashboard Utama PPDB"
        desc="Pantau ringkasan metrik penerimaan santri baru, tren harian, dan antrean validasi secara real-time."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={loadSummary} disabled={loading}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              Refresh
            </Button>
            <Button variant="outline">
              <CalendarDays size={16} /> {institution.active_wave_name || 'Gelombang 1'} ({institution.academic_year || '2026/2027'})
            </Button>
          </div>
        }
      />

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={loadSummary} className="mb-5" />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total Pendaftar"
          value={loading && !summary ? '...' : String(kpi.total_applicants ?? 0)}
          change="Data real-time DB"
          icon={Users}
        />
        <Stat
          label="Berkas Menunggu"
          value={loading && !summary ? '...' : String(kpi.waiting_documents ?? 0)}
          change="Antrean verifikasi"
          icon={FileCheck2}
          color="yellow"
        />
        <Stat
          label="Pembayaran Lunas"
          value={loading && !summary ? '...' : String(kpi.paid_applicants ?? 0)}
          change="Terkonfirmasi"
          icon={CreditCard}
          color="green"
        />
        <Stat
          label="Perlu Tindak Lanjut"
          value={loading && !summary ? '...' : String(kpi.needs_revision ?? 0)}
          change="Status revisi"
          icon={Clock3}
          color="yellow"
          trend="down"
        />
      </div>

      {/* Charts Section */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        {/* Trend Bar Chart */}
        <div className="panel p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900">Aktivitas Pendaftaran Harian</h3>
              <p className="mt-0.5 text-xs text-slate-400">Statistik 7 hari terakhir dari database</p>
            </div>
            <Badge>7 Hari Terakhir</Badge>
          </div>
          <div className="flex h-48 items-end gap-2 sm:gap-3 border-b border-l border-slate-100 px-2 sm:px-3 pb-0 pt-4">
            {(trend7d.length > 0
              ? trend7d
              : ['Jum', 'Sab', 'Min', 'Sen', 'Sel', 'Rab', 'Kam'].map((d) => ({ day_label: d, count: 0 }))
            ).map((item, i) => {
              const count = Number(item.count) || 0
              const pct = count === 0 ? 6 : Math.max(14, Math.round((count / maxTrend) * 100))
              return (
                <div className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" key={item.date_iso || i}>
                  <span className="text-[10px] font-bold text-slate-500">{count}</span>
                  <div
                    title={`${item.day_label || ''}: ${count} pendaftar`}
                    className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-brand-700 to-blue-400 transition hover:opacity-80"
                    style={{ height: `${pct}%` }}
                  />
                  <span className="pb-2 text-[10px] text-slate-400">{item.day_label || '-'}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500">
            <span>
              Rata-rata pendaftaran harian: <strong>{dailyAvg} calon santri</strong>
            </span>
            <span>
              Total 7 hari terakhir: <strong>{weeklyTotal} pendaftar</strong>
            </span>
          </div>
        </div>

        {/* Status Distribution Donut */}
        <div className="panel p-5">
          <h3 className="font-bold text-slate-900">Distribusi Status Pendaftar</h3>
          <p className="mt-0.5 text-xs text-slate-400">Total {kpi.total_applicants ?? distTotal} pendaftar terdata</p>

          <div
            className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-full"
            style={{ background: conicGradient }}
          >
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white shadow-inner">
              <span className="text-2xl font-black text-slate-800">{kpi.total_applicants ?? distTotal}</span>
              <span className="text-[10px] text-slate-400">Santri</span>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-xs">
            {statusDist.length === 0 ? (
              <p className="text-center text-slate-400 py-2">Belum ada data distribusi.</p>
            ) : (
              statusDist.map((item, idx) => (
                <div key={item.label || idx} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${legendClasses[idx % legendClasses.length]}`} />
                  <span className="flex-1 text-slate-600">{item.label}</span>
                  <strong className="text-slate-800">{item.count ?? 0}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Applicants Table */}
      <div className="panel mt-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900">Pendaftar Terbaru Membutuhkan Tindakan</h3>
            <p className="mt-0.5 text-xs text-slate-400">Daftar calon santri terbaru dari database server</p>
          </div>
          <Button variant="ghost" onClick={() => go('applicants')} className="w-full sm:w-auto">
            Lihat Semua Pendaftar <ArrowUpRight size={16} />
          </Button>
        </div>
        <ApplicantTable
          compact
          loading={loading}
          rows={recentApplicants}
          onSelect={onSelectApplicant}
          onValidate={isAdminPanitia ? () => go('validation') : undefined}
        />
      </div>
    </>
  )
}

// ----------------------------------------------------
// F09: Data Pendaftar (Panel Panitia)
// ----------------------------------------------------
function Applicants({ go, onSelectApplicant, isAdminPanitia, programs = DEFAULT_PROGRAMS, onDataMutated }) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterProgram, setFilterProgram] = useState('')
  const [pageNum, setPageNum] = useState(1)
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total_items: 0, total_pages: 1 })
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [noticeMsg, setNoticeMsg] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim())
      setPageNum(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const loadApplicants = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getApplicants({
        search: debouncedQuery || undefined,
        document_state: filterStatus || undefined,
        program_code: filterProgram || undefined,
        page: pageNum,
        limit: 10,
      })
      const list = (Array.isArray(res?.data) ? res.data : []).map(normalizeApplicant).filter(Boolean)
      setRows(list)
      setPagination({
        page: res?.meta?.page || pageNum,
        limit: res?.meta?.limit || 10,
        total_items: res?.meta?.total_items ?? list.length,
        total_pages: res?.meta?.total_pages || 1,
      })
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data pendaftar dari server.')
    } finally {
      setLoading(false)
    }
  }, [debouncedQuery, filterStatus, filterProgram, pageNum])

  useEffect(() => {
    loadApplicants()
  }, [loadApplicants])

  const handleExportCsv = async () => {
    setExporting(true)
    setErrorMsg('')
    setNoticeMsg('')
    try {
      const { blob, filename } = await exportApplicantsCsv({
        program_code: filterProgram || undefined,
        document_state: filterStatus || undefined,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setNoticeMsg(`Berhasil mengekspor file "${filename}".`)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengekspor data CSV dari server.')
    } finally {
      setExporting(false)
    }
  }

  const handleDelete = async (applicant) => {
    if (!applicant?.applicant_id) return
    const ok = window.confirm(`Hapus data calon santri "${applicant.name}" (${applicant.id}) secara permanen?`)
    if (!ok) return
    setErrorMsg('')
    setNoticeMsg('')
    try {
      await deleteApplicant(applicant.applicant_id)
      setNoticeMsg(`Data pendaftar "${applicant.name}" berhasil dihapus.`)
      await loadApplicants()
      onDataMutated?.()
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus data pendaftar.')
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Database Pendaftaran"
        title="Tabel Data Calon Santri"
        desc="Kelola, cari, saring, ekspor CSV, dan periksa detail seluruh calon santri yang terdaftar di database PPDB."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={loadApplicants} disabled={loading}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              Refresh
            </Button>
            <Button onClick={() => go('register')}>
              <Plus size={16} /> Tambah Pendaftar
            </Button>
          </div>
        }
      />

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={loadApplicants} className="mb-4" />
      <ApiNoticeBanner kind="success" message={noticeMsg} onDismiss={() => setNoticeMsg('')} className="mb-4" />

      <div className="panel">
        {/* Controls Bar */}
        <div className="grid gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 border-b border-slate-100 p-4 sm:p-5">
          {/* Search Input */}
          <div className="relative w-full sm:min-w-[240px] sm:flex-1">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              className="field pl-10"
              placeholder="Cari nama, no. registrasi, atau NIK..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <select
            className="field w-full sm:w-auto sm:min-w-40 cursor-pointer"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value)
              setPageNum(1)
            }}
          >
            <option value="">Semua status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Terverifikasi">Terverifikasi</option>
            <option value="Perlu revisi">Perlu revisi</option>
          </select>

          {/* Program Filter */}
          <select
            className="field w-full sm:w-auto sm:min-w-40 cursor-pointer"
            value={filterProgram}
            onChange={(e) => {
              setFilterProgram(e.target.value)
              setPageNum(1)
            }}
          >
            <option value="">Semua program</option>
            {programs.map((p) => (
              <option key={p.program_code} value={p.program_code}>
                {p.program_name}
              </option>
            ))}
          </select>

          {/* Export Button */}
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            disabled={exporting}
            onClick={handleExportCsv}
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {exporting ? 'Mengekspor...' : 'Ekspor CSV'}
          </Button>
        </div>

        {/* Table */}
        <ApplicantTable
          loading={loading}
          rows={rows}
          pagination={pagination}
          onPageChange={setPageNum}
          onSelect={onSelectApplicant}
          onValidate={isAdminPanitia ? () => go('validation') : undefined}
          onDelete={isAdminPanitia ? handleDelete : undefined}
        />
      </div>
    </>
  )
}

// ----------------------------------------------------
// F10: Validasi Berkas & Pembayaran (Panel Panitia)
// ----------------------------------------------------
function Validation({ go, onValidationUpdated }) {
  const [tab, setTab] = useState('Berkas')
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState('')
  const [previewItem, setPreviewItem] = useState(null)
  const [previewDetail, setPreviewDetail] = useState(null)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [actionNote, setActionNote] = useState('')
  const [validationAlert, setValidationAlert] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const loadQueue = useCallback(async (scope) => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getValidations(scope)
      const list = (Array.isArray(res?.data) ? res.data : []).map(normalizeApplicant).filter(Boolean)
      setQueue(list)
    } catch (err) {
      setQueue([])
      setErrorMsg(err.message || `Gagal memuat antrean validasi ${scope.toLowerCase()}.`)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadQueue(tab)
  }, [tab, loadQueue])

  const openPreview = async (applicant) => {
    setPreviewItem({ applicant, type: tab })
    setActionNote('')
    setPreviewDetail(null)
    if (!applicant?.applicant_id) return
    setLoadingPreview(true)
    try {
      const res = await getApplicantDetail(applicant.applicant_id)
      setPreviewDetail(res?.data || null)
    } catch {
      setPreviewDetail(null)
    } finally {
      setLoadingPreview(false)
    }
  }

  const handleAction = async (applicant, decision, customNote = '') => {
    const targetId = applicant?.applicant_id
    if (!targetId) return

    setProcessingId(`${targetId}-${decision}`)
    setErrorMsg('')
    setValidationAlert(null)
    try {
      const defaultNote =
        tab === 'Berkas'
          ? decision === 'approve'
            ? 'Seluruh dokumen persyaratan terbaca jelas dan valid.'
            : 'Dokumen persyaratan perlu perbaikan/unggah ulang.'
          : decision === 'approve'
          ? 'Bukti transfer pendaftaran terkonfirmasi sesuai nominal.'
          : 'Bukti pembayaran perlu diperiksa atau diunggah ulang.'

      const res = await processValidation(targetId, {
        target_scope: tab,
        decision,
        action_note: customNote.trim() || defaultNote,
      })

      setValidationAlert({
        msg:
          res?.message ||
          `${tab} untuk ${applicant.name} berhasil diproses (${decision === 'approve' ? 'Disetujui' : 'Diminta Revisi'}).`,
        kind: decision === 'approve' ? 'green' : 'red',
      })
      await loadQueue(tab)
      onValidationUpdated?.()
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memproses keputusan validasi ke server.')
    } finally {
      setProcessingId('')
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Pemeriksaan Berkas & Tagihan"
        title="Validasi Panitia PPDB"
        desc="Verifikasi keabsahan dokumen persyaratan dan bukti transfer pendaftaran calon santri langsung ke database."
        action={
          <Button variant="outline" onClick={() => loadQueue(tab)} disabled={loading}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
            Refresh Antrean
          </Button>
        }
      />

      {/* Tabs */}
      <div className="mb-5 grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
        {['Berkas', 'Pembayaran'].map((t) => (
          <button
            type="button"
            onClick={() => {
              setTab(t)
              setValidationAlert(null)
              setErrorMsg('')
            }}
            key={t}
            className={`rounded-xl px-4 sm:px-5 py-2.5 text-sm font-semibold transition text-center ${
              tab === t ? 'bg-brand-700 text-white shadow-xs' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t === 'Berkas' ? 'Validasi Dokumen Berkas' : 'Validasi Bukti Pembayaran'}
          </button>
        ))}
      </div>

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={() => loadQueue(tab)} className="mb-5" />

      {validationAlert && (
        <ApiNoticeBanner
          kind={validationAlert.kind === 'green' ? 'success' : 'warning'}
          message={validationAlert.msg}
          onDismiss={() => setValidationAlert(null)}
          className="mb-5"
        />
      )}

      {loading ? (
        <div className="panel p-10 text-center text-sm text-slate-400">
          <Loader2 size={24} className="mx-auto mb-3 animate-spin text-brand-700" />
          Memuat antrean validasi {tab.toLowerCase()} dari server...
        </div>
      ) : queue.length === 0 ? (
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
          {queue.map((a) => {
            const approving = processingId === `${a.applicant_id}-approve`
            const rejecting = processingId === `${a.applicant_id}-reject`
            const busy = approving || rejecting
            return (
              <div className="panel p-5 flex flex-col justify-between" key={a.applicant_id || a.id}>
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`avatar ${a.tone}`}>{a.initial}</div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 truncate">{a.name}</h4>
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={16} className="text-brand-700 shrink-0" />
                        <span>
                          {tab === 'Berkas'
                            ? `Dokumen Persyaratan${a.uploaded_documents_count != null ? ` (${a.uploaded_documents_count} file)` : ''}`
                            : 'Bukti Pembayaran Formulir PPDB'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openPreview(a)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900 shrink-0"
                      >
                        <Eye size={13} /> Pratinjau
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {tab === 'Berkas'
                        ? `Terdaftar: ${a.date} · Asal sekolah: ${a.school}`
                        : `Kontak wali: ${a.phone} · Klik Pratinjau untuk melihat detail & bukti transfer.`}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 flex flex-col sm:flex-row gap-2">
                  <Button className="w-full sm:flex-1" disabled={busy} onClick={() => handleAction(a, 'approve')}>
                    {approving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                    Setujui {tab}
                  </Button>
                  <Button variant="outline" className="w-full sm:flex-1" disabled={busy} onClick={() => handleAction(a, 'reject')}>
                    {rejecting ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}
                    Minta Revisi
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">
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

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              {loadingPreview ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <Loader2 size={20} className="mx-auto mb-2 animate-spin text-brand-700" />
                  Memuat lampiran dari server...
                </div>
              ) : previewItem.type === 'Berkas' ? (
                <div className="space-y-2.5">
                  {Array.isArray(previewDetail?.documents) && previewDetail.documents.length > 0 ? (
                    previewDetail.documents.map((d) => {
                      const url = resolveAssetUrl(d.file_url || d.file_path)
                      return (
                        <div key={d.document_id || d.doc_category} className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 border border-slate-200/70 text-xs">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 uppercase">{d.doc_category}</p>
                            <p className="text-slate-500 truncate">{d.file_name || 'Berkas terunggah'}</p>
                          </div>
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 font-bold text-brand-700 hover:bg-blue-100 shrink-0"
                            >
                              Buka File <ExternalLink size={12} />
                            </a>
                          ) : (
                            <Badge kind="gray">{d.verification_state || 'Tercatat'}</Badge>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <p className="py-4 text-center text-xs text-slate-500">
                      Belum ada berkas yang diunggah calon santri ini.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  {previewDetail?.payment ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-3 border border-slate-200/70">
                        <div>
                          <p className="text-slate-400">Metode</p>
                          <p className="font-bold text-slate-800">{previewDetail.payment.payment_method || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Bank / Kanal</p>
                          <p className="font-bold text-slate-800">{previewDetail.payment.bank_code || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">No. Referensi</p>
                          <p className="font-mono font-bold text-slate-800">{previewDetail.payment.reference_code || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Nominal</p>
                          <p className="font-bold text-brand-700">
                            {money(previewDetail.payment.amount_idr || previewDetail.payment.total_amount || 150000)}
                          </p>
                        </div>
                      </div>
                      {resolveAssetUrl(
                        previewDetail.payment.proof_file_url ||
                          previewDetail.payment.proof_file_path ||
                          previewDetail.payment.proof_url
                      ) && (
                        <div className="text-center">
                          <a
                            href={resolveAssetUrl(
                              previewDetail.payment.proof_file_url ||
                                previewDetail.payment.proof_file_path ||
                                previewDetail.payment.proof_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-4 py-2 font-bold text-brand-700 hover:bg-blue-100"
                          >
                            <Eye size={14} /> Buka File Bukti Transfer <ExternalLink size={12} />
                          </a>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="py-4 text-center text-slate-500">
                      Calon santri belum mengunggah bukti transfer pembayaran.
                    </p>
                  )}
                </div>
              )}
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Catatan Validasi Panitia (Opsional)</span>
              <textarea
                className="field min-h-20 resize-y text-xs"
                placeholder="Contoh: Dokumen lengkap dan sesuai NIK / Mohon unggah ulang foto KK lebih jelas."
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
              />
            </label>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setPreviewItem(null)}>
                Tutup
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  const target = previewItem.applicant
                  const note = actionNote
                  setPreviewItem(null)
                  await handleAction(target, 'reject', note)
                }}
              >
                <XCircle size={15} /> Minta Revisi
              </Button>
              <Button
                onClick={async () => {
                  const target = previewItem.applicant
                  const note = actionNote
                  setPreviewItem(null)
                  await handleAction(target, 'approve', note)
                }}
              >
                <Check size={15} /> Setujui Sekarang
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
const FALLBACK_WA_TEMPLATES = [
  {
    template_code: 'registration',
    template_label: 'Pendaftaran Diterima',
    body_pattern:
      'Assalamu’alaikum, pendaftaran PPDB Ponpes Humairah calon santri {{full_name}} telah kami terima. Nomor pendaftaran: {{registration_no}}. Silakan lengkapi berkas persyaratan melalui portal PPDB.',
  },
  {
    template_code: 'document',
    template_label: 'Verifikasi Berkas',
    body_pattern:
      'Assalamu’alaikum, berkas pendaftaran santri {{full_name}} ({{registration_no}}) sedang dalam proses verifikasi oleh panitia PPDB Ponpes Humairah.',
  },
  {
    template_code: 'payment',
    template_label: 'Konfirmasi Pembayaran',
    body_pattern:
      'Assalamu’alaikum, pembayaran biaya pendaftaran formulir santri {{full_name}} ({{registration_no}}) sebesar Rp150.000 telah kami terima dan terverifikasi lunas. Syukron.',
  },
  {
    template_code: 'revision',
    template_label: 'Permintaan Revisi',
    body_pattern:
      'Assalamu’alaikum, dokumen pendaftaran santri {{full_name}} ({{registration_no}}) memerlukan perbaikan/revisi berkas. Mohon segera mengunggah ulang melalui menu Upload Berkas.',
  },
]

function interpolateWaTemplate(pattern, name, regNo) {
  return String(pattern || '')
    .replace(/\{\{\s*(full_name|name|nama)\s*\}\}/gi, name || 'Calon Santri')
    .replace(/\{\{\s*(registration_no|reg_no|no_reg)\s*\}\}/gi, regNo || 'HM-2026-0000')
}

function WhatsApp() {
  const [quickApplicants, setQuickApplicants] = useState([])
  const [templates, setTemplates] = useState(FALLBACK_WA_TEMPLATES)
  const [selectedApplicantId, setSelectedApplicantId] = useState(null)
  const [selectedRegNo, setSelectedRegNo] = useState('HM-2026-0018')
  const [phone, setPhone] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [templateCode, setTemplateCode] = useState('registration')
  const [message, setMessage] = useState('')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const loadWhatsappData = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const [tmplRes, logsRes, appRes] = await Promise.all([
        getWhatsappTemplates().catch(() => null),
        getWhatsappLogs({ page: 1, limit: 15 }),
        getApplicants({ page: 1, limit: 6 }).catch(() => null),
      ])

      const loadedTemplates =
        Array.isArray(tmplRes?.data) && tmplRes.data.length > 0 ? tmplRes.data : FALLBACK_WA_TEMPLATES
      setTemplates(loadedTemplates)

      const loadedLogs = Array.isArray(logsRes?.data) ? logsRes.data : []
      setLogs(loadedLogs)

      const loadedApps = (Array.isArray(appRes?.data) ? appRes.data : []).map(normalizeApplicant).filter(Boolean)
      setQuickApplicants(loadedApps)

      if (loadedApps.length > 0) {
        const first = loadedApps[0]
        setSelectedApplicantId((prev) => prev ?? first.applicant_id)
        setRecipientName((prev) => prev || first.name)
        setSelectedRegNo((prev) => (prev === 'HM-2026-0018' && first.id ? first.id : prev))
        setPhone((prev) => prev || first.phone)
        setMessage((prev) =>
          prev ||
          interpolateWaTemplate(
            loadedTemplates[0]?.body_pattern || FALLBACK_WA_TEMPLATES[0].body_pattern,
            first.name,
            first.id
          )
        )
      } else {
        setMessage((prev) =>
          prev || interpolateWaTemplate(loadedTemplates[0]?.body_pattern || '', 'Calon Santri', 'HM-2026-0018')
        )
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data WhatsApp Gateway dari server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWhatsappData()
  }, [loadWhatsappData])

  const selectApplicantForWA = (app) => {
    setSelectedApplicantId(app.applicant_id)
    setPhone(app.phone)
    setRecipientName(app.name)
    setSelectedRegNo(app.id)
    const activeTmpl = templates.find((t) => t.template_code === templateCode) || templates[0]
    if (activeTmpl) {
      setMessage(interpolateWaTemplate(activeTmpl.body_pattern, app.name, app.id))
    }
  }

  const handleTemplateChange = (code) => {
    setTemplateCode(code)
    const chosen = templates.find((t) => t.template_code === code)
    if (chosen) {
      setMessage(interpolateWaTemplate(chosen.body_pattern, recipientName || 'Calon Santri', selectedRegNo))
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!phone.trim() || !message.trim()) {
      setErrorMsg('Harap isi nomor WhatsApp tujuan dan isi pesan terlebih dahulu.')
      return
    }
    setSending(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const res = await sendWhatsappMessage({
        applicant_id: selectedApplicantId || undefined,
        recipient_name: recipientName.trim() || phone.trim(),
        recipient_phone: phone.trim(),
        template_code: templateCode,
        message_body: message.trim(),
      })
      setSuccessMsg(res?.message || 'Pesan WhatsApp berhasil dikirim melalui gateway server.')
      const logsRes = await getWhatsappLogs({ page: 1, limit: 15 })
      setLogs(Array.isArray(logsRes?.data) ? logsRes.data : [])
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengirim pesan WhatsApp melalui server.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Komunikasi Wali Santri"
        title="WhatsApp Gateway PPDB"
        desc="Kirim notifikasi resmi pendaftaran, status berkas, dan konfirmasi pembayaran melalui backend gateway WhatsApp (Fonnte)."
        action={
          <Button variant="outline" onClick={loadWhatsappData} disabled={loading}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
            Refresh Log
          </Button>
        }
      />

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={loadWhatsappData} className="mb-4" />
      <ApiNoticeBanner kind="success" message={successMsg} onDismiss={() => setSuccessMsg('')} className="mb-4" />

      <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <div className="panel p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 shrink-0">
                <MessageCircle size={22} />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900">Kirim Notifikasi WhatsApp</h3>
                <p className="text-xs text-slate-400">Terhubung ke Endpoint Gateway WhatsApp Backend</p>
              </div>
            </div>
            <Badge kind="green">API Aktif</Badge>
          </div>

          {/* Quick Applicant Picker */}
          {quickApplicants.length > 0 && (
            <div className="mb-4">
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                Pilih Cepat dari Daftar Pendaftar:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickApplicants.map((a) => (
                  <button
                    type="button"
                    key={a.applicant_id || a.id}
                    onClick={() => selectApplicantForWA(a)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                      selectedApplicantId === a.applicant_id
                        ? 'border-brand-600 bg-blue-50 text-brand-700 font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-400 hover:bg-blue-50'
                    }`}
                  >
                    {a.name.split(' ')[0]} ({a.id})
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSend} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nama Penerima / Santri"
                placeholder="Nama calon santri atau wali"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
              <Field
                label="Nomor WhatsApp Penerima"
                placeholder="Contoh: 6281234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                hint="Format 08... / 628..."
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Pilih Template Notifikasi</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {templates.map((tmpl) => (
                  <button
                    type="button"
                    key={tmpl.template_code}
                    onClick={() => handleTemplateChange(tmpl.template_code)}
                    className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      templateCode === tmpl.template_code
                        ? 'border-brand-600 bg-blue-50 text-brand-700 ring-2 ring-brand-100'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {tmpl.template_label || tmpl.template_code}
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

            <Button type="submit" disabled={sending} className="w-full !bg-emerald-600 hover:!bg-emerald-700">
              {sending ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Mengirim Pesan...
                </>
              ) : (
                <>
                  <Send size={16} /> Kirim Pesan WhatsApp
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Delivery Logs */}
        <div className="panel p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Log Aktivitas Pengiriman</h3>
                <p className="text-xs text-slate-400">Riwayat pesan tercatat di database server</p>
              </div>
              <Badge kind="blue">{logs.length} Log</Badge>
            </div>

            <div className="mt-4 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {loading ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  <Loader2 size={18} className="mx-auto mb-2 animate-spin text-brand-700" />
                  Memuat log pengiriman...
                </p>
              ) : logs.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">Belum ada riwayat pengiriman WhatsApp.</p>
              ) : (
                logs.map((log, i) => {
                  const state = log.delivery_state || log.status || 'Menunggu'
                  const badgeKind =
                    state === 'Terkirim' ? 'green' : state === 'Gagal' ? 'red' : 'yellow'
                  return (
                    <div
                      key={log.log_id || i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 shrink-0">
                          <MessageCircle size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">{log.recipient_name || log.name || '-'}</p>
                          <p className="text-[11px] text-slate-400">
                            {log.recipient_phone || log.phone} · {formatDateTimeId(log.sent_at || log.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="self-start sm:self-center shrink-0">
                        <Badge kind={badgeKind}>{state}</Badge>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-blue-50/70 p-4 text-xs text-brand-900 border border-blue-200/80">
            <p className="font-bold flex items-center gap-1.5">
              <Info size={15} /> Informasi Gateway WhatsApp
            </p>
            <p className="mt-1 leading-relaxed text-slate-600">
              Status pengiriman bergantung pada konfigurasi token Fonnte di server backend dan ketersediaan perangkat WhatsApp tertaut.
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
function Reports() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const loadReports = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await getReportsSummary()
      setReport(res?.data || null)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat laporan rekapitulasi dari server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  const kpi = report?.kpi || {}
  const programDist = Array.isArray(report?.program_distribution) ? report.program_distribution : []
  const validationBreakdown = Array.isArray(report?.validation_breakdown) ? report.validation_breakdown : []

  const getBreakdownKind = (label = '') => {
    const l = label.toLowerCase()
    if (l.includes('terverifikasi') || l.includes('lunas') || l.includes('lengkap')) return 'green'
    if (l.includes('revisi') || l.includes('tolak')) return 'red'
    if (l.includes('menunggu') || l.includes('antre')) return 'yellow'
    return 'gray'
  }

  return (
    <>
      <SectionTitle
        eyebrow="Analitik & Rekapitulasi"
        title="Laporan Penerimaan Santri Baru"
        desc="Ringkasan data pendaftaran real-time, capaian kuota per program, dan status validasi PPDB 2026/2027."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={loadReports} disabled={loading} className="no-print">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              Refresh
            </Button>
            <Button variant="outline" onClick={() => window.print()} className="print-keep">
              <Download size={16} /> Cetak / Simpan PDF
            </Button>
          </div>
        }
      />

      <ApiNoticeBanner kind="error" message={errorMsg} onRetry={loadReports} className="mb-5 no-print" />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total Calon Santri"
          value={loading && !report ? '...' : String(kpi.total_applicants ?? 0)}
          change="Database PPDB"
          icon={Users}
        />
        <Stat
          label="Berkas Terverifikasi"
          value={loading && !report ? '...' : String(kpi.verified_documents ?? 0)}
          change="Tervalidasi"
          icon={FileCheck2}
          color="green"
        />
        <Stat
          label="Pembayaran Terkonfirmasi"
          value={loading && !report ? '...' : money(Number(kpi.confirmed_payment_total_idr) || 0)}
          change="Total lunas"
          icon={CreditCard}
          color="yellow"
        />
        <Stat
          label="Menunggu Tindakan"
          value={loading && !report ? '...' : String(kpi.pending_action_count ?? 0)}
          change="Perlu verifikasi"
          icon={Clock3}
          trend="down"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Program Distribution */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">Distribusi Pendaftar Berdasarkan Program</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Total {kpi.total_applicants ?? 0} pendaftar · Data langsung dari server
          </p>

          <div className="mt-6 space-y-5">
            {loading && programDist.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Memuat sebaran program...</p>
            ) : programDist.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Belum ada data distribusi program.</p>
            ) : (
              programDist.map((p) => {
                const pctNum = Math.min(100, Math.max(0, Number(p.percentage) || 0))
                return (
                  <div key={p.program_code || p.program_name}>
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1 text-sm">
                      <span className="font-semibold text-slate-800">{p.program_name}</span>
                      <span className="text-slate-500 text-xs">
                        {p.applicant_count ?? 0} Santri ({pctNum}%) · Kuota: {p.quota_limit ?? '-'}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-700 to-blue-400"
                        style={{ width: `${pctNum}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">Rekapitulasi Status Validasi</h3>
          <p className="mt-0.5 text-xs text-slate-400">Diperbarui langsung dari database PPDB</p>

          <div className="mt-5 divide-y divide-slate-100">
            {loading && validationBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Memuat rekapitulasi validasi...</p>
            ) : validationBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Belum ada data status validasi.</p>
            ) : (
              validationBreakdown.map((item, idx) => {
                const label = item.state_label || item.label || '-'
                const kind = getBreakdownKind(label)
                return (
                  <div className="flex items-center justify-between py-3.5" key={label + idx}>
                    <span className="text-sm text-slate-600 font-medium">{label}</span>
                    <div className="flex items-center gap-3">
                      <strong className="text-slate-800">{item.count ?? 0}</strong>
                      <Badge kind={kind}>
                        {kind === 'green' ? 'Tervalidasi' : kind === 'yellow' ? 'Antrean' : kind === 'red' ? 'Revisi' : 'Status'}
                      </Badge>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      <div className="panel mt-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900">Sumber Data Laporan</h4>
            <p className="mt-0.5 text-xs text-slate-500">
              Seluruh metrik, capaian kuota, dan rekapitulasi validasi dihitung langsung dari database MySQL backend PPDB Ponpes Humairah.
            </p>
          </div>
          <Badge kind="green">Live Database</Badge>
        </div>
      </div>
    </>
  )
}

// ----------------------------------------------------
// HomeDashboard: Beranda Portal Pendaftaran Calon Santri
// ----------------------------------------------------
function HomeDashboard({ go, publicInfo, activeRegistrationNo, onSetRegistrationNo }) {
  const [statusInput, setStatusInput] = useState(activeRegistrationNo || '')
  const [statusData, setStatusData] = useState(null)
  const [loadingStatus, setLoadingStatus] = useState(false)
  const [statusError, setStatusError] = useState('')

  useEffect(() => {
    setStatusInput(activeRegistrationNo || '')
  }, [activeRegistrationNo])

  const handleCheckStatus = async (e) => {
    e?.preventDefault?.()
    const clean = statusInput.trim().toUpperCase()
    if (!clean) {
      setStatusError('Masukkan nomor registrasi untuk mengecek status (contoh: HM-2026-0018).')
      return
    }
    setLoadingStatus(true)
    setStatusError('')
    try {
      const res = await getApplicantStatus(clean)
      setStatusData(res?.data || null)
      onSetRegistrationNo?.(clean)
    } catch (err) {
      setStatusData(null)
      setStatusError(err.message || 'Gagal memeriksa status pendaftaran.')
    } finally {
      setLoadingStatus(false)
    }
  }

  const institution = publicInfo?.institution || DEFAULT_PUBLIC_INFO.institution
  const contacts = Array.isArray(publicInfo?.contacts) && publicInfo.contacts.length > 0
    ? publicInfo.contacts
    : DEFAULT_PUBLIC_INFO.contacts

  return (
    <>
      <SectionTitle
        eyebrow="PORTAL CALON SANTRI"
        title="Selamat Datang di Portal Pendaftaran Santri"
        desc={`Lengkapi seluruh tahapan pendaftaran santri baru Ponpes Humairah tahun ajaran ${institution.academic_year || '2026/2027'} secara mandiri.`}
      />

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <div className="panel p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex rounded-2xl bg-blue-50 p-3 text-brand-700">
              <GraduationCap size={28} />
            </div>
            <h3 className="mt-4 sm:mt-5 text-xl sm:text-2xl font-bold text-slate-900">
              Alur Pendaftaran Santri Baru {institution.academic_year || '2026/2027'}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Ikuti 3 langkah pendaftaran mudah di bawah ini: isi formulir biodata, unggah dokumen berkas, dan konfirmasi pembayaran. Kartu tanda peserta resmi akan diterbitkan oleh Panitia PPDB setelah verifikasi.
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
            <Button onClick={() => go('register')} className="w-full sm:w-auto">
              Mulai Isi Formulir <ChevronRight size={16} />
            </Button>
            <Button
              variant="outline"
              onClick={() => go('landing')}
              className="w-full sm:w-auto !border-slate-200"
            >
              <Globe size={15} /> Lihat Profil Pondok
            </Button>
          </div>
        </div>

        {/* 3 Steps Card */}
        <div className="panel p-6">
          <h3 className="font-bold text-slate-900">3 Langkah Calon Santri</h3>
          <p className="text-xs text-slate-400 mt-0.5">Klik langkah untuk membuka modul</p>
          <div className="mt-4 space-y-2.5">
            {[
              ['01', 'Form Pendaftaran', 'Pengisian biodata diri calon santri', 'register'],
              ['02', 'Upload Berkas', 'Pas foto, KK, Akta kelahiran, Ijazah', 'documents'],
              ['03', 'Biaya & Pembayaran', 'Transfer formulir & upload bukti transfer', 'payment'],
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
          <p className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 border border-slate-100">
            Kartu tanda peserta santri akan dicetak &amp; diterbitkan oleh Panitia PPDB setelah berkas dan pembayaran diverifikasi.
          </p>
        </div>
      </div>

      {/* Live Status Checker */}
      <div className="panel mt-5 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Cek Status Pendaftaran Anda</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Masukkan nomor registrasi (contoh: <span className="font-mono font-semibold">HM-2026-0018</span>) untuk memeriksa progres verifikasi dari server.
            </p>
          </div>
          <form onSubmit={handleCheckStatus} className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <input
              className="field font-mono sm:w-52"
              placeholder="HM-2026-0018"
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value)}
            />
            <Button type="submit" disabled={loadingStatus} className="w-full sm:w-auto">
              {loadingStatus ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
              Cek Status
            </Button>
          </form>
        </div>

        <ApiNoticeBanner kind="error" message={statusError} onDismiss={() => setStatusError('')} className="mt-4" />

        {statusData && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 text-xs">
            <div>
              <p className="text-slate-400">Nama Calon Santri</p>
              <p className="font-bold text-slate-900 mt-0.5">{statusData.full_name || '-'}</p>
              <p className="font-mono text-[11px] text-brand-700">{statusData.registration_no}</p>
            </div>
            <div>
              <p className="text-slate-400">Status Berkas</p>
              <div className="mt-1">
                <Badge kind={statusData.document_state === 'Terverifikasi' ? 'green' : statusData.document_state === 'Perlu revisi' ? 'red' : 'yellow'}>
                  {statusData.document_state || 'Menunggu'}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-slate-400">Status Pembayaran</p>
              <div className="mt-1">
                <Badge kind={statusData.payment_state === 'Lunas' ? 'green' : 'gray'}>
                  {statusData.payment_state || 'Menunggu'}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <Button variant="outline" onClick={() => go('documents')} className="!px-3 !py-1.5 text-xs">
                Berkas
              </Button>
              <Button variant="outline" onClick={() => go('payment')} className="!px-3 !py-1.5 text-xs">
                Bayar
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Stat label="Gelombang Terbuka" value={institution.active_wave_name || 'Gelombang 1'} change={institution.active_wave_period || '1 Okt – 30 Nov 2026'} icon={CalendarDays} />
        <Stat label="Program Pilihan" value="3 Program" change="Tahfidz, Reguler, Arab" icon={BookOpenCheck} color="green" />
        <Stat label="Bantuan Panitia" value={contacts[0] || '+62 858-1090-0426'} change="WhatsApp Aktif" icon={Phone} color="yellow" />
      </div>
    </>
  )
}

// ----------------------------------------------------
// Main App Component with Clean Mode Separation
// ----------------------------------------------------
const ADMIN_PAGES = ['dashboard', 'applicants', 'validation', 'card', 'whatsapp', 'reports']
const ADMIN_ONLY_PAGES = ['validation', 'card', 'whatsapp']

export default function App() {
  const [page, setPage] = useState('landing')
  const [authUser, setAuthUser] = useState(() => (getAuthToken() ? getSavedUser() : null))
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => Boolean(getAuthToken()))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [publicInfo, setPublicInfo] = useState(DEFAULT_PUBLIC_INFO)
  const [programs, setPrograms] = useState(DEFAULT_PROGRAMS)
  const [activeRegistrationNo, setActiveRegState] = useState(() => getActiveRegistrationNo())
  const [notifications, setNotifications] = useState({ pending_documents_count: 0, pending_payments_count: 0 })
  const [selectedApplicantForDetail, setSelectedApplicantForDetail] = useState(null)
  const [detailPayload, setDetailPayload] = useState(null)
  const [detailHistories, setDetailHistories] = useState([])
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [selectedCardApplicantId, setSelectedCardApplicantId] = useState('')
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)

  const isAdminPanitia = (authUser?.role_code || 'admin_panitia') === 'admin_panitia'

  const handleSetRegistrationNo = useCallback((regNo) => {
    setActiveRegState(regNo || '')
    setActiveRegistrationNo(regNo || '')
  }, [])

  const forceLogoutToLogin = useCallback(() => {
    clearAuthSession()
    setAuthUser(null)
    setIsAdminAuthenticated(false)
    setPage('login')
    setMobileOpen(false)
    setShowNotifications(false)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(forceLogoutToLogin)
    return () => setUnauthorizedHandler(null)
  }, [forceLogoutToLogin])

  // Load public info & programs on app mount
  useEffect(() => {
    let mounted = true
    getPublicInfo()
      .then((res) => {
        if (mounted && res?.data) setPublicInfo(res.data)
      })
      .catch(() => {
        // fallback to DEFAULT_PUBLIC_INFO
      })

    getPrograms()
      .then((res) => {
        if (mounted && Array.isArray(res?.data) && res.data.length > 0) {
          setPrograms(res.data)
        }
      })
      .catch(() => {
        // fallback to DEFAULT_PROGRAMS
      })

    return () => {
      mounted = false
    }
  }, [])

  // Validate stored JWT token on mount
  useEffect(() => {
    const token = getAuthToken()
    if (!token) return
    let mounted = true
    getCurrentUser()
      .then((res) => {
        if (!mounted) return
        const u = res?.data?.user || res?.data || null
        if (u) {
          setAuthUser(u)
          setSavedUser(u)
          setIsAdminAuthenticated(true)
        }
      })
      .catch((err) => {
        if (!mounted) return
        if (err?.status === 401) {
          clearAuthSession()
          setAuthUser(null)
          setIsAdminAuthenticated(false)
        }
      })
    return () => {
      mounted = false
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    if (!isAdminAuthenticated || !getAuthToken()) return
    try {
      const res = await getDashboardNotifications()
      const data = res?.data || {}
      setNotifications({
        pending_documents_count: Number(data.pending_documents_count) || 0,
        pending_payments_count: Number(data.pending_payments_count) || 0,
      })
    } catch {
      // ignore background notification errors
    }
  }, [isAdminAuthenticated])

  useEffect(() => {
    if (isAdminAuthenticated && ADMIN_PAGES.includes(page)) {
      loadNotifications()
    }
  }, [isAdminAuthenticated, page, loadNotifications])

  // Fetch full detail + validation histories when Detail modal opens
  useEffect(() => {
    const numericId = selectedApplicantForDetail?.applicant_id
    if (!numericId) {
      setDetailPayload(null)
      setDetailHistories([])
      return
    }
    let mounted = true
    setLoadingDetail(true)
    Promise.all([
      getApplicantDetail(numericId).catch(() => null),
      getValidationHistories(numericId).catch(() => null),
    ])
      .then(([detailRes, histRes]) => {
        if (!mounted) return
        setDetailPayload(detailRes?.data || null)
        const hList = Array.isArray(histRes?.data)
          ? histRes.data
          : Array.isArray(detailRes?.data?.validation_histories)
          ? detailRes.data.validation_histories
          : []
        setDetailHistories(hList)
      })
      .finally(() => {
        if (mounted) setLoadingDetail(false)
      })
    return () => {
      mounted = false
    }
  }, [selectedApplicantForDetail])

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
    if (ADMIN_PAGES.includes(p) && !isAdminAuthenticated) {
      setPage('login')
    } else if (ADMIN_ONLY_PAGES.includes(p) && !isAdminPanitia) {
      setPage('dashboard')
    } else {
      setPage(p)
    }
    setMobileOpen(false)
    setShowNotifications(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAdminLogout = async () => {
    try {
      if (getAuthToken()) {
        await logoutAdmin()
      }
    } catch {
      // tetap bersihkan sesi lokal walau server offline
    } finally {
      clearAuthSession()
      setAuthUser(null)
      setIsAdminAuthenticated(false)
      setPage('landing')
      setMobileOpen(false)
      setShowNotifications(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Determine current active mode
  const isAdminMode = ADMIN_PAGES.includes(page)

  const filteredAdminNav = useMemo(() => {
    return adminNav.map((group) => ({
      ...group,
      items: group.items.filter(([, id]) => isAdminPanitia || !ADMIN_ONLY_PAGES.includes(id)),
    }))
  }, [isAdminPanitia])

  const activeNavList = isAdminMode ? filteredAdminNav : santriNav
  const activeGroup = activeNavList.find((g) => g.items.some((i) => i[1] === page))?.group || (isAdminMode ? 'PANEL PANITIA' : 'PORTAL SANTRI')
  const activeLabel = activeNavList.flatMap((g) => g.items).find((i) => i[1] === page)?.[0] || 'Beranda'
  const totalPendingNotifications =
    (notifications.pending_documents_count || 0) + (notifications.pending_payments_count || 0)

  // ==========================================================
  // MODE 1: STANDALONE PUBLIC VIEW (Landing Page)
  // ==========================================================
  if (page === 'landing') {
    return <PublicLandingPage go={go} publicInfo={publicInfo} />
  }

  // ==========================================================
  // MODE 2: DEDICATED ADMIN LOGIN PAGE (Standalone Screen)
  // ==========================================================
  if (page === 'login' || (isAdminMode && !isAdminAuthenticated)) {
    return (
      <Login
        go={go}
        onLoginSuccess={({ token, user }) => {
          setAuthToken(token)
          setSavedUser(user)
          setAuthUser(user)
          setIsAdminAuthenticated(true)
          setPage('dashboard')
          window.scrollTo({ top: 0, behavior: 'smooth' })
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
        return (
          <Register
            go={go}
            onRegistered={(created) => {
              if (created?.registration_no) {
                handleSetRegistrationNo(created.registration_no)
              }
            }}
          />
        )
      case 'documents':
        return (
          <Documents
            go={go}
            activeRegistrationNo={activeRegistrationNo}
            onSetRegistrationNo={handleSetRegistrationNo}
          />
        )
      case 'payment':
        return (
          <Payment
            go={go}
            activeRegistrationNo={activeRegistrationNo}
            onSetRegistrationNo={handleSetRegistrationNo}
            publicInfo={publicInfo}
          />
        )
      case 'card':
        return (
          <CardPage
            selectedCardApplicantId={selectedCardApplicantId}
            onSelectCardApplicantId={setSelectedCardApplicantId}
            go={go}
            publicInfo={publicInfo}
          />
        )
      // Modul Panitia Admin
      case 'dashboard':
        return (
          <Dashboard
            go={go}
            onSelectApplicant={setSelectedApplicantForDetail}
            isAdminPanitia={isAdminPanitia}
            publicInfo={publicInfo}
          />
        )
      case 'applicants':
        return (
          <Applicants
            go={go}
            onSelectApplicant={setSelectedApplicantForDetail}
            isAdminPanitia={isAdminPanitia}
            programs={programs}
            onDataMutated={loadNotifications}
          />
        )
      case 'validation':
        return <Validation go={go} onValidationUpdated={loadNotifications} />
      case 'whatsapp':
        return <WhatsApp />
      case 'reports':
        return <Reports />
      default:
        return (
          <HomeDashboard
            go={go}
            publicInfo={publicInfo}
            activeRegistrationNo={activeRegistrationNo}
            onSetRegistrationNo={handleSetRegistrationNo}
          />
        )
    }
  }

  const modalApplicant = detailPayload ? normalizeApplicant(detailPayload) : selectedApplicantForDetail

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar Navigasi Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-[76px] items-center justify-between gap-2 border-b border-slate-100 px-4">
          <button
            type="button"
            onClick={() => go(isAdminMode ? 'dashboard' : 'home')}
            aria-label="Logo Yayasan Humaira - Ponpes Humairah"
            className="flex min-w-0 flex-1 items-center justify-start lg:justify-center py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          >
            <img
              src={logoBanner}
              alt="Logo Yayasan Humaira - Ponpes Humairah"
              className="max-h-12 w-full max-w-[195px] lg:max-w-[224px] object-contain"
            />
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu navigasi"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher Button in Sidebar */}
        <div className="px-4 pt-4 pb-2">
          {isAdminMode ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand-700 shrink-0" />
                <span className="text-xs font-bold text-brand-900 truncate">
                  {authUser?.full_name || (isAdminPanitia ? 'Admin Panitia PPDB' : 'Kepala Sekolah')}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {isAdminPanitia ? 'Akses Penuh Panitia' : 'Mode Monitoring (Read-Only)'}
              </p>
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
                      {id === 'validation' && totalPendingNotifications > 0 && (
                        <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          {totalPendingNotifications}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Sidebar Action (Khusus Panel Admin) */}
        {isAdminMode && (
          <div className="p-4 border-t border-slate-100 space-y-2">
            <button
              onClick={handleAdminLogout}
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
        )}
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
      <div className="flex min-h-screen flex-col lg:pl-[270px]">
        {/* Topbar / Header Navbar */}
        <header className="sticky top-0 z-20 flex h-16 sm:h-[76px] items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-3 sm:px-4 backdrop-blur-md md:px-8">
          {/* Sisi Kiri: Menu Hamburger & Breadcrumb (Khusus Panel Admin) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Buka navigasi menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0"
            >
              <Menu size={19} />
            </button>
            {isAdminMode && (
              <div className="flex flex-col justify-center min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <button
                    onClick={() => go('dashboard')}
                    className="hidden md:inline hover:text-brand-700 transition font-medium"
                  >
                    Panel Panitia PPDB
                  </button>
                  <ChevronRight size={12} className="hidden md:inline text-slate-300 shrink-0" />
                  <span className="hidden lg:inline text-slate-500 font-medium">{activeGroup}</span>
                  <ChevronRight size={12} className="hidden lg:inline text-slate-300 shrink-0" />
                  <span className="truncate rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                    {activeLabel}
                  </span>
                </div>
                <p className="mt-0.5 hidden text-xs font-semibold text-slate-700 md:block">
                  Tahun Ajaran {publicInfo?.institution?.academic_year || '2026/2027'} · Ponpes Humairah
                </p>
              </div>
            )}
          </div>

          {/* Sisi Kanan */}
          <div className="ml-auto flex items-center gap-2 sm:gap-2.5 md:gap-3 shrink-0">
            {/* Quick Button to Web Publik */}
            <button
              onClick={() => go('landing')}
              className={`${isAdminMode ? 'hidden sm:inline-flex' : 'inline-flex'} items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 hover:bg-blue-50/50 transition`}
            >
              <Globe size={14} className="text-brand-600 shrink-0" />
              <span>Web Publik</span>
            </button>

            {isAdminMode && (
              <>
                {/* Quick Menu Search (Panel Admin - Desktop/Tablet) */}
                <div className="relative hidden md:block">
                  <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    className="h-9 w-48 lg:w-52 rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    placeholder="Cari menu panitia..."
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

                {/* Notifications (Panel Admin) */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifications((v) => !v)
                      loadNotifications()
                    }}
                    aria-label="Notifikasi PPDB"
                    className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition"
                  >
                    <Bell size={18} />
                    {totalPendingNotifications > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                  </button>
                  {showNotifications && (
                    <div className="absolute right-0 top-12 z-30 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <p className="font-bold text-sm text-slate-900">Notifikasi Antrean</p>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                          {totalPendingNotifications} antrean
                        </span>
                      </div>
                      <div className="mt-3 space-y-2.5 text-xs">
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <p className="font-semibold text-slate-800">Berkas Menunggu Validasi</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {notifications.pending_documents_count} berkas perlu diverifikasi.
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <p className="font-semibold text-slate-800">Bukti Transfer Baru</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {notifications.pending_payments_count} bukti pembayaran siap diperiksa.
                          </p>
                        </div>
                      </div>
                      {isAdminPanitia && (
                        <button
                          onClick={() => {
                            go('validation')
                            setShowNotifications(false)
                          }}
                          className="mt-3 block w-full rounded-xl bg-blue-50 py-2 text-center text-xs font-bold text-brand-700 hover:bg-blue-100 transition"
                        >
                          Buka Halaman Validasi
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="hidden h-7 w-px bg-slate-200 sm:block" />
              </>
            )}

            {/* Profile / Switcher Button */}
            {isAdminMode ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAdminLogout}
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
                className="inline-flex items-center gap-2 rounded-xl bg-brand-700 hover:bg-brand-900 text-white px-3.5 py-2 text-xs font-bold transition shadow-xs"
              >
                <Lock size={13} />
                <span>Login Admin</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content Rendering */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 md:px-8 md:py-9">
          {view()}
        </main>
      </div>

      {/* Applicant Detail Modal */}
      {modalApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className={`avatar ${modalApplicant.tone} !h-12 !w-12 !text-base`}>
                  {modalApplicant.initial}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{modalApplicant.name}</h3>
                  <p className="text-xs text-slate-400">
                    No. Registrasi: <span className="font-mono font-bold text-brand-700">{modalApplicant.id}</span>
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
                <p className="font-bold text-slate-800 text-sm mt-0.5">{modalApplicant.program}</p>
              </div>
              <div>
                <p className="text-slate-400">Tanggal Mendaftar</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{modalApplicant.date}</p>
              </div>
              <div>
                <p className="text-slate-400">Status Berkas Dokumen</p>
                <div className="mt-1">
                  <Badge kind={modalApplicant.status === 'Terverifikasi' ? 'green' : modalApplicant.status === 'Perlu revisi' ? 'red' : 'yellow'}>
                    {modalApplicant.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-400">Status Pembayaran</p>
                <div className="mt-1">
                  <Badge kind={modalApplicant.payment === 'Lunas' ? 'green' : 'gray'}>
                    {modalApplicant.payment}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-400">NIK / Asal Sekolah</p>
                <p className="font-medium text-slate-800 mt-0.5">
                  {modalApplicant.nik} · {modalApplicant.school}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Kontak WhatsApp / Email Wali</p>
                <p className="font-medium text-slate-800 mt-0.5">
                  {modalApplicant.phone} · {modalApplicant.email}
                </p>
              </div>
            </div>

            {loadingDetail ? (
              <div className="mt-4 py-4 text-center text-xs text-slate-400">
                <Loader2 size={16} className="inline mr-1.5 animate-spin text-brand-700" />
                Memuat lampiran & riwayat validasi...
              </div>
            ) : (
              <>
                {Array.isArray(detailPayload?.documents) && detailPayload.documents.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Berkas Terunggah</p>
                    <div className="space-y-1.5">
                      {detailPayload.documents.map((doc) => {
                        const url = resolveAssetUrl(doc.file_url || doc.file_path)
                        return (
                          <div key={doc.document_id || doc.doc_category} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs">
                            <span className="font-semibold text-slate-700 uppercase">
                              {doc.doc_category}: <span className="font-normal normal-case text-slate-500">{doc.file_name}</span>
                            </span>
                            {url && (
                              <a href={url} target="_blank" rel="noopener noreferrer" className="text-brand-700 font-bold hover:underline inline-flex items-center gap-1">
                                Buka <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {detailHistories.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Riwayat Validasi</p>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {detailHistories.map((h, i) => (
                        <div key={h.history_id || i} className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-700">
                              {h.target_scope} · {h.new_state || h.decision}
                            </span>
                            <span className="text-[11px] text-slate-400">{formatDateTimeId(h.acted_at || h.created_at)}</span>
                          </div>
                          {h.action_note && <p className="mt-0.5 text-slate-500">{h.action_note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {isAdminPanitia && (
              <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (modalApplicant.applicant_id) {
                      setSelectedCardApplicantId(String(modalApplicant.applicant_id))
                    }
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
            )}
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
                <strong>4. Kartu Pendaftaran:</strong> Setelah divalidasi oleh panitia, kartu tanda peserta dapat dicetak melalui Panel Panitia PPDB.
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
              <ShieldCheck size={20} className="text-brand-700" /> Pernyataan Privasi Data PPDB
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Data calon santri, dokumen persyaratan, dan bukti pembayaran dikirim ke server Backend API PPDB Ponpes Humairah (<span className="font-mono">{API_BASE_URL}</span>) dan digunakan khusus untuk proses seleksi penerimaan santri baru.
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
