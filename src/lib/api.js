const DEFAULT_API_BASE_URL = 'http://localhost:5000/api/v1'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '')
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/i, '')

const TOKEN_KEY = 'ppdb_humairah_token'
const USER_KEY = 'ppdb_humairah_user'
const REG_NO_KEY = 'ppdb_humairah_registration_no'

let unauthorizedHandler = null

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : null
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore storage errors
  }
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setSavedUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
    else localStorage.removeItem(USER_KEY)
  } catch {
    // ignore storage errors
  }
}

export function clearAuthSession() {
  setAuthToken('')
  setSavedUser(null)
}

export function getActiveRegistrationNo() {
  try {
    return localStorage.getItem(REG_NO_KEY) || ''
  } catch {
    return ''
  }
}

export function setActiveRegistrationNo(regNo) {
  try {
    if (regNo) localStorage.setItem(REG_NO_KEY, regNo)
    else localStorage.removeItem(REG_NO_KEY)
  } catch {
    // ignore storage errors
  }
}

export function resolveAssetUrl(assetPath) {
  if (!assetPath) return ''
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('data:') || assetPath.startsWith('blob:')) {
    return assetPath
  }
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`
  return `${BACKEND_ORIGIN}${normalized}`
}

export class ApiError extends Error {
  constructor(message, { status = 0, meta = null, isNetworkError = false, payload = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.meta = meta
    this.isNetworkError = isNetworkError
    this.payload = payload
  }
}

function buildUrl(path, params) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const url = new URL(`${API_BASE_URL}${cleanPath}`)
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }
  return url.toString()
}

export async function apiRequest(
  path,
  { method = 'GET', body, auth = false, isFormData = false, params, responseType = 'json', timeoutMs = 20000 } = {}
) {
  const headers = {}
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth) {
    const token = getAuthToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  let response
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (err) {
    clearTimeout(timer)
    const isTimeout = err?.name === 'AbortError'
    throw new ApiError(
      isTimeout
        ? `Permintaan ke server (${API_BASE_URL}) melebihi batas waktu. Pastikan server backend aktif.`
        : `Gagal terhubung ke server backend (${API_BASE_URL}). Pastikan server Express sudah dijalankan dan CORS diizinkan.`,
      { status: 0, isNetworkError: true }
    )
  } finally {
    clearTimeout(timer)
  }

  if (responseType === 'blob') {
    if (!response.ok) {
      let errMsg = `Gagal mengunduh file (HTTP ${response.status})`
      try {
        const errJson = await response.json()
        if (errJson?.message) errMsg = errJson.message
      } catch {
        // ignore non-json
      }
      if (response.status === 401 && auth && unauthorizedHandler) {
        unauthorizedHandler()
      }
      throw new ApiError(errMsg, { status: response.status })
    }
    const blob = await response.blob()
    const disposition = response.headers.get('content-disposition') || ''
    const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)
    const filename = match ? decodeURIComponent(match[1]) : 'data-pendaftar-ppdb.csv'
    return { blob, filename }
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
  } else {
    const text = await response.text().catch(() => '')
    payload = text ? { message: text } : null
  }

  if (!response.ok || payload?.success === false) {
    if (response.status === 401 && auth && unauthorizedHandler) {
      unauthorizedHandler()
    }
    throw new ApiError(
      payload?.message || `Permintaan gagal dengan status HTTP ${response.status}.`,
      {
        status: response.status,
        meta: payload?.meta || null,
        payload,
      }
    )
  }

  return payload || { success: true, message: 'OK', data: null, meta: null }
}

// ====================================================
// Formatters & Normalizers
// ====================================================
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function formatDateId(value) {
  if (!value) return '-'
  if (typeof value === 'string' && !/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value
  }
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`
}

export function formatDateTimeId(value) {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} · ${hh}:${mm} WIB`
}

export function normalizeApplicant(row) {
  if (!row || typeof row !== 'object') return null
  const name = row.full_name || row.name || 'Calon Santri'
  const regNo = row.registration_no || row.id || '-'
  const initial =
    row.avatar_initial ||
    row.initial ||
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() ||
    'ST'

  return {
    applicant_id: row.applicant_id ?? row.numeric_id ?? null,
    id: regNo,
    registration_no: regNo,
    name,
    nik: row.nik_number || row.nik || '-',
    birth_date: row.birth_date || '',
    gender_type: row.gender_type || '',
    program: row.program_name || row.program || 'Reguler',
    program_code: row.program_code || '',
    date: formatDateId(row.registered_at || row.created_at || row.date),
    registered_at: row.registered_at || row.created_at || '',
    status: row.document_state || row.status || 'Menunggu',
    payment: row.payment_state || row.payment || 'Menunggu',
    phone: row.guardian_phone || row.phone || '-',
    email: row.guardian_email || row.email || '-',
    school: row.origin_school || row.school || '-',
    address: row.domicile_address || row.address || '',
    initial,
    tone: row.avatar_tone || row.tone || 'blue',
    documents: Array.isArray(row.documents) ? row.documents : null,
    paymentDetail: row.payment && typeof row.payment === 'object' ? row.payment : row.payment_detail || null,
    validationHistories: Array.isArray(row.validation_histories) ? row.validation_histories : null,
    uploaded_documents_count: row.uploaded_documents_count ?? row.documents_count ?? null,
    raw: row,
  }
}

// ====================================================
// 01 - Health & Public Endpoints (F02, F13)
// ====================================================
export const checkHealth = () => apiRequest('/health')
export const getPublicInfo = () => apiRequest('/public/info')
export const getPrograms = () => apiRequest('/programs')
export const getBankAccounts = () => apiRequest('/bank-accounts')

// ====================================================
// 02 - Authentication (F07)
// ====================================================
export const loginAdmin = ({ email, password }) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  })

export const getCurrentUser = () => apiRequest('/auth/me', { auth: true })

export const logoutAdmin = () =>
  apiRequest('/auth/logout', {
    method: 'POST',
    auth: true,
  })

// ====================================================
// 03 - Alur Calon Santri (F03, F04, F05)
// ====================================================
export const registerApplicant = (payload) =>
  apiRequest('/applicants', {
    method: 'POST',
    body: payload,
  })

export const getApplicantStatus = (registrationNo) =>
  apiRequest(`/applicants/status/${encodeURIComponent(registrationNo)}`)

export const getApplicantDocuments = (registrationNo) =>
  apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/documents`)

export const uploadApplicantDocument = (registrationNo, docCategory, file) => {
  const formData = new FormData()
  formData.append('doc_category', docCategory)
  formData.append('file', file)
  return apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/documents`, {
    method: 'POST',
    body: formData,
    isFormData: true,
  })
}

export const deleteApplicantDocument = (registrationNo, docCategory) =>
  apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/documents/${encodeURIComponent(docCategory)}`, {
    method: 'DELETE',
  })

export const getApplicantPayment = (registrationNo) =>
  apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/payment`)

export const uploadApplicantPayment = (registrationNo, { payment_method, bank_code, reference_code, proof_file }) => {
  const formData = new FormData()
  formData.append('payment_method', payment_method)
  formData.append('bank_code', bank_code)
  if (reference_code) formData.append('reference_code', reference_code)
  if (proof_file) formData.append('proof_file', proof_file)
  return apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/payment`, {
    method: 'POST',
    body: formData,
    isFormData: true,
  })
}

// ====================================================
// 04 - Dashboard Panitia (F08 & F01)
// ====================================================
export const getDashboardSummary = () => apiRequest('/dashboard/summary', { auth: true })
export const getDashboardNotifications = () => apiRequest('/dashboard/notifications', { auth: true })

// ====================================================
// 05 - Panel Panitia: Data Pendaftar & Kartu (F09 & F06)
// ====================================================
export const getApplicants = (params = {}) =>
  apiRequest('/applicants', {
    auth: true,
    params,
  })

export const getApplicantDetail = (applicantId) =>
  apiRequest(`/applicants/${encodeURIComponent(applicantId)}`, { auth: true })

export const updateApplicant = (applicantId, payload) =>
  apiRequest(`/applicants/${encodeURIComponent(applicantId)}`, {
    method: 'PATCH',
    auth: true,
    body: payload,
  })

export const deleteApplicant = (applicantId) =>
  apiRequest(`/applicants/${encodeURIComponent(applicantId)}`, {
    method: 'DELETE',
    auth: true,
  })

export const exportApplicantsCsv = (params = {}) =>
  apiRequest('/applicants/export', {
    auth: true,
    params,
    responseType: 'blob',
  })

export const getApplicantCard = (applicantId) =>
  apiRequest(`/applicants/${encodeURIComponent(applicantId)}/card`, { auth: true })

// ====================================================
// 06 - Validasi Berkas & Pembayaran (F10)
// ====================================================
export const getValidations = (scope = 'Berkas') =>
  apiRequest('/validations', {
    auth: true,
    params: { scope },
  })

export const processValidation = (applicantId, { target_scope, decision, action_note }) =>
  apiRequest(`/validations/${encodeURIComponent(applicantId)}`, {
    method: 'PATCH',
    auth: true,
    body: { target_scope, decision, action_note },
  })

export const getValidationHistories = (applicantId) =>
  apiRequest(`/validations/${encodeURIComponent(applicantId)}/histories`, { auth: true })

// ====================================================
// 07 - WhatsApp Gateway, Laporan & Pengaturan (F11 & F12)
// ====================================================
export const getWhatsappTemplates = () => apiRequest('/whatsapp/templates', { auth: true })

export const sendWhatsappMessage = ({ applicant_id, recipient_name, recipient_phone, template_code, message_body }) =>
  apiRequest('/whatsapp/send', {
    method: 'POST',
    auth: true,
    body: {
      ...(applicant_id ? { applicant_id } : {}),
      recipient_name,
      recipient_phone,
      template_code,
      message_body,
    },
  })

export const getWhatsappLogs = (params = {}) =>
  apiRequest('/whatsapp/logs', {
    auth: true,
    params,
  })

export const getReportsSummary = () => apiRequest('/reports/summary', { auth: true })

export const updateSettings = (payload) =>
  apiRequest('/settings', {
    method: 'PATCH',
    auth: true,
    body: payload,
  })

// ====================================================
// 08 - Midtrans Payment Gateway (Snap & Sync)
// ====================================================
export const getMidtransConfig = () => apiRequest('/public/midtrans-config')

export const createMidtransSnapTransaction = (registrationNo) =>
  apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/payment/midtrans/snap`, {
    method: 'POST',
  })

export const syncMidtransPaymentStatus = (registrationNo) =>
  apiRequest(`/applicants/${encodeURIComponent(registrationNo)}/payment/midtrans/sync`)

export function loadMidtransSnapScript({ snap_script_url, client_key }) {
  return new Promise((resolve, reject) => {
    if (!snap_script_url || !client_key) {
      reject(new Error('Konfigurasi Midtrans (snap_script_url atau client_key) belum lengkap dari server.'))
      return
    }

    if (typeof window !== 'undefined' && window.snap && typeof window.snap.pay === 'function') {
      resolve(window.snap)
      return
    }

    const existing = document.querySelector('script[data-midtrans-snap="true"]')
    if (existing) {
      if (existing.getAttribute('src') === snap_script_url && existing.getAttribute('data-client-key') === client_key) {
        if (window.snap && typeof window.snap.pay === 'function') {
          resolve(window.snap)
          return
        }
        existing.addEventListener('load', () => {
          if (window.snap) resolve(window.snap)
          else reject(new Error('Midtrans Snap script gagal diinisialisasi.'))
        })
        existing.addEventListener('error', () => reject(new Error('Gagal memuat script Midtrans Snap.')))
        return
      }
      existing.remove()
    }

    const script = document.createElement('script')
    script.src = snap_script_url
    script.async = true
    script.setAttribute('data-client-key', client_key)
    script.setAttribute('data-midtrans-snap', 'true')
    script.onload = () => {
      if (window.snap && typeof window.snap.pay === 'function') {
        resolve(window.snap)
      } else {
        reject(new Error('Midtrans Snap tidak tersedia setelah script dimuat.'))
      }
    }
    script.onerror = () => {
      reject(new Error('Gagal memuat Midtrans Snap.js. Periksa koneksi internet atau nonaktifkan pemblokir iklan.'))
    }
    document.head.appendChild(script)
  })
}
