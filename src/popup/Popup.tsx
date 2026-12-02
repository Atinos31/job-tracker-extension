import { useEffect, useState } from 'react'
import { addApplication } from '../shared/storage'
import { extractJobDetails } from '../shared/jobExtraction'
import { statusLabel, t, useLanguagePreference } from '../shared/i18n'
import LanguagePicker from '../shared/LanguagePicker'
import type { Application, Status } from '../shared/types'

const today = () => new Date().toLocaleDateString('sv-SE')

const field: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: 6,
  marginBottom: 8,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : t('unexpectedError')
}

export default function Popup() {
  const { locale, error: languageError, changeLanguage } = useLanguagePreference()
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  const [location, setLocation] = useState('')
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<Status>('applied')
  const [dateApplied, setDateApplied] = useState(today())
  const [followUpDate, setFollowUpDate] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [duplicate, setDuplicate] = useState(false)
  const [message, setMessage] = useState('')
  const [id] = useState(() => crypto.randomUUID())

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = t('popupTitle')
  }, [locale])

  useEffect(() => {
    async function loadTab() {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        setRole(tab?.title ?? '')
        setUrl(tab?.url ?? '')
        if (tab?.id === undefined) {
          console.warn('Job Tracker could not identify the active tab for job details.')
          return
        }

        const permissions = chrome.runtime.getManifest().permissions ?? []
        if (!permissions.includes('scripting') || !chrome.scripting?.executeScript) {
          console.warn(
            !permissions.includes('scripting')
              ? 'Job Tracker is missing the scripting permission. Rebuild and reload the extension.'
              : 'Chrome did not provide the scripting API to Job Tracker. Reload the extension and confirm the current dist folder is loaded.'
          )
          return
        }

        const [injection] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: extractJobDetails,
        })
        const extracted = injection?.result
        if (!extracted) {
          console.warn('Job Tracker page extraction returned no details.')
          return
        }
        if (extracted.role) setRole(extracted.role)
        if (extracted.company) setCompany(extracted.company)
        if (extracted.location) setLocation(extracted.location)
      } catch (reason) {
        console.warn('Job Tracker could not read details from the active page.', reason)
      }
    }

    void loadTab()
  }, [])

  async function save(allowDuplicate = false) {
    setSaving(true)
    setMessage('')
    const application: Application = {
      id,
      role: role.trim(),
      company: company.trim(),
      location: location.trim(),
      url,
      source: (() => {
        try {
          return new URL(url).hostname.replace(/^www\./, '')
        } catch {
          return ''
        }
      })(),
      status,
      dateSaved: today(),
      dateApplied: status === 'saved' ? null : dateApplied,
      followUpDate,
      nextAction: nextAction.trim(),
      notes: notes.trim(),
      statusHistory: [{ status, changedAt: new Date().toISOString() }],
    }

    try {
      const existing = await addApplication(application, allowDuplicate)
      if (existing) {
        setDuplicate(true)
        setMessage(t('duplicateApplication', existing.role, existing.company))
      } else {
        setSaved(true)
        setDuplicate(false)
      }
    } catch (reason) {
      setMessage(t('errorSave', getErrorMessage(reason)))
    } finally {
      setSaving(false)
    }
  }

  function openDashboard() {
    void chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })
  }

  if (saved) {
    return (
      <div style={{ padding: 12 }}>
        <LanguagePicker locale={locale} error={languageError} onChange={changeLanguage} />
        <h3>{t('saved')}</h3>
        <button onClick={openDashboard}>{t('openDashboard')}</button>
      </div>
    )
  }

  return (
    <div style={{ padding: 12, fontFamily: 'sans-serif', fontSize: 14 }}>
      <LanguagePicker locale={locale} error={languageError} onChange={changeLanguage} />
      <h3 style={{ marginTop: 0 }}>{t('popupTitle')}</h3>
      <input style={field} placeholder={t('jobTitle')} value={role} onChange={(e) => setRole(e.target.value)} />
      <section
        aria-label={t('capturedDetails')}
        style={{
          margin: '12px 0',
          padding: 10,
          borderRadius: 6,
          background: '#f5f6fa',
        }}
      >
        <div style={{ marginBottom: 6 }}>
          <strong>{t('company')}:</strong> {company || t('notDetected')}
        </div>
        <div>
          <strong>{t('location')}:</strong> {location || t('notDetected')}
        </div>
      </section>
      <small style={{ display: 'block', marginBottom: 8, color: '#666' }}>
        {t('companyLocationOptional')}
      </small>
      <select style={field} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
        <option value="saved">{t('statusSavedOption')}</option>
        <option value="applied">{statusLabel('applied')}</option>
        <option value="interview">{statusLabel('interview')}</option>
        <option value="offer">{statusLabel('offer')}</option>
        <option value="rejected">{statusLabel('rejected')}</option>
        <option value="no_reply">{statusLabel('no_reply')}</option>
      </select>
      {status !== 'saved' && (
        <label style={{ display: 'block' }}>
          {t('dateApplied')}
          <input style={field} type="date" value={dateApplied} onChange={(e) => setDateApplied(e.target.value)} />
        </label>
      )}
      <label style={{ display: 'block' }}>
        {t('followUpDate')}
        <input style={field} type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
      </label>
      <input
        style={field}
        placeholder={t('nextActionPlaceholder')}
        value={nextAction}
        onChange={(e) => setNextAction(e.target.value)}
      />
      <textarea style={field} placeholder={t('notesPlaceholder')} value={notes} onChange={(e) => setNotes(e.target.value)} />
      {message && (
        <p role="status">{message}</p>
      )}
      <button onClick={() => void save()} disabled={!role.trim() || saving}>
        {saving ? t('saving') : t('save')}
      </button>{' '}
      {duplicate && (
        <button onClick={() => void save(true)} disabled={saving}>
          {t('saveDuplicateAnyway')}
        </button>
      )}{' '}
      <button onClick={openDashboard}>{t('dashboard')}</button>
    </div>
  )
}
