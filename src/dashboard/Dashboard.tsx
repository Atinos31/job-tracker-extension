import { useEffect, useMemo, useRef, useState } from 'react'
import {
  deleteApplication,
  getApplications,
  importApplications,
  updateApplication,
} from '../shared/storage'
import { downloadBackup, downloadCsv } from '../shared/export'
import { getGmailSearchUrl } from '../shared/gmail'
import { statusLabel, t, useLanguagePreference } from '../shared/i18n'
import LanguagePicker from '../shared/LanguagePicker'
import type { Application, Status } from '../shared/types'

const STATUS_ORDER: Status[] = [
  'saved',
  'applied',
  'interview',
  'offer',
  'rejected',
  'no_reply',
]

const cell: React.CSSProperties = {
  padding: '8px 10px',
  borderBottom: '1px solid #ddd',
  textAlign: 'left',
  verticalAlign: 'top',
}

const printCss = `
  .print-only { display: none; }
  @media print {
    .no-print { display: none !important; }
    .print-only { display: block; }
    input, textarea, select { border: none; background: none; font: inherit; }
  }
`

const today = () => new Date().toLocaleDateString('sv-SE')

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : t('unexpectedError')
}

export default function Dashboard() {
  const { locale, error: languageError, changeLanguage } = useLanguagePreference()
  const [apps, setApps] = useState<Application[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [month, setMonth] = useState('all')
  const [followUpsOnly, setFollowUpsOnly] = useState(false)
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board')
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = t('dashboardTitle')
  }, [locale])

  useEffect(() => {
    let active = true
    const load = () => {
      getApplications()
        .then((applications) => {
          if (active) {
            setApps(applications)
            setError('')
          }
        })
        .catch((reason: unknown) => {
          if (active) setError(t('errorLoad', getErrorMessage(reason)))
        })
    }

    load()
    const onChanged = () => load()
    chrome.storage.onChanged.addListener(onChanged)
    return () => {
      active = false
      chrome.storage.onChanged.removeListener(onChanged)
    }
  }, [])

  const months = useMemo(
    () =>
      Array.from(new Set(apps.map((app) => app.dateSaved.slice(0, 7)).filter(Boolean)))
        .sort()
        .reverse(),
    [apps]
  )

  const dueApplications = useMemo(() => {
    const lastUpcomingDate = new Date()
    lastUpcomingDate.setDate(lastUpcomingDate.getDate() + 7)
    const throughDate = lastUpcomingDate.toLocaleDateString('sv-SE')
    return apps
      .filter(
        (app) =>
          app.followUpDate &&
          app.followUpDate <= throughDate &&
          !['offer', 'rejected', 'no_reply'].includes(app.status)
      )
      .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
  }, [apps])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps
      .filter((app) => month === 'all' || app.dateSaved.startsWith(month))
      .filter((app) => filter === 'all' || app.status === filter)
      .filter((app) => !followUpsOnly || dueApplications.some((due) => due.id === app.id))
      .filter(
        (app) =>
          !q ||
          `${app.role} ${app.company} ${app.location} ${app.source} ${app.notes} ${app.nextAction}`
            .toLowerCase()
            .includes(q)
      )
      .sort((a, b) => b.dateSaved.localeCompare(a.dateSaved))
  }, [apps, query, filter, month, followUpsOnly, dueApplications])

  async function update(id: string, changes: Partial<Application>) {
    try {
      await updateApplication(id, changes)
      setError('')
    } catch (reason) {
      setError(t('errorUpdate', getErrorMessage(reason)))
    }
  }

  async function remove(id: string) {
    if (!confirm(t('confirmDelete'))) return
    try {
      await deleteApplication(id)
      setError('')
    } catch (reason) {
      setError(t('errorDelete', getErrorMessage(reason)))
    }
  }

  async function importBackup(file: File | undefined) {
    if (!file) return
    setNotice('')
    try {
      const count = await importApplications(await file.text())
      setNotice(count === 1 ? t('importedOne') : t('importedMany', count))
      setError('')
    } catch (reason) {
      setError(t('errorImport', getErrorMessage(reason)))
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  function exportCsv() {
    try {
      downloadCsv(visible, `job-applications-${month}.csv`)
      setError('')
    } catch (reason) {
      setError(t('errorExportCsv', getErrorMessage(reason)))
    }
  }

  function exportBackup() {
    try {
      downloadBackup(apps)
      setError('')
    } catch (reason) {
      setError(t('errorExportBackup', getErrorMessage(reason)))
    }
  }

  const periodLabel = month === 'all' ? t('allDates') : month

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 1400, margin: '0 auto', padding: 24 }}>
      <style>{printCss}</style>
      <h1>{t('dashboardTitle')}</h1>
      <LanguagePicker locale={locale} error={languageError} onChange={changeLanguage} />
      <p>
        {visible.length === 1
          ? t('periodCountSingular', periodLabel, visible.length)
          : t('periodCountPlural', periodLabel, visible.length)}
      </p>
      <details
        open={apps.length === 0}
        style={{
          margin: '16px 0',
          padding: 16,
          border: '1px solid #dfe3ef',
          borderRadius: 10,
          background: '#f8f9fc',
        }}
      >
        <summary style={{ cursor: 'pointer', fontWeight: 650 }}>
          {apps.length === 0 ? t('welcome') : t('gettingStartedPrivacy')}
        </summary>
        <ol style={{ lineHeight: 1.7 }}>
          <li>{t('gettingStartedStep1')}</li>
          <li>{t('gettingStartedStep2')}</li>
          <li>{t('gettingStartedStep3')}</li>
        </ol>
        <p>{t('localStorageNotice')}</p>
        <p>{t('gmailPrivacyNotice')}</p>
        <button onClick={exportBackup}>{t('downloadJsonBackup')}</button>
      </details>
      <section aria-label={t('followUpReminders')} style={{ marginBottom: 16 }}>
        <button
          aria-pressed={followUpsOnly}
          onClick={() => setFollowUpsOnly((current) => !current)}
        >
          {followUpsOnly ? t('showAllApplications') : t('followUpsDue', dueApplications.length)}
        </button>
        {dueApplications.length > 0 && (
          <ul>
            {dueApplications.slice(0, 5).map((app) => (
              <li key={app.id}>
                {app.followUpDate < today()
                  ? t('overdue')
                  : t('dueOn', app.followUpDate)}:{' '}
                {app.role} {t('atCompany', app.company || t('companyNotSet'))}
                {app.nextAction ? ` — ${app.nextAction}` : ''}
              </li>
            ))}
            {dueApplications.length > 5 && (
              <li>{t('andMore', dueApplications.length - 5)}</li>
            )}
          </ul>
        )}
      </section>

      <div className="no-print" style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          aria-pressed={viewMode === 'board'}
          onClick={() => setViewMode('board')}
        >
          {t('board')}
        </button>
        <button
          aria-pressed={viewMode === 'table'}
          onClick={() => setViewMode('table')}
        >
          {t('table')}
        </button>
        <input
          style={{ flex: 1, padding: 8, minWidth: 200 }}
          placeholder={t('searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select style={{ padding: 8 }} value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">{t('allMonths')}</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          style={{ padding: 8 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value as Status | 'all')}
        >
          <option value="all">{t('allStatuses')}</option>
          {STATUS_ORDER.map((value) => (
            <option key={value} value={value}>
              {statusLabel(value)}
            </option>
          ))}
        </select>
        <button onClick={exportCsv}>{t('exportCsv')}</button>
        <button onClick={exportBackup}>{t('downloadBackup')}</button>
        <button onClick={() => fileInput.current?.click()}>{t('importBackup')}</button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => void importBackup(event.target.files?.[0])}
        />
        <button onClick={() => window.print()}>{t('printPdf')}</button>
      </div>

      {error && <p role="alert" style={{ color: '#b00020' }}>{error}</p>}
      {notice && <p role="status">{notice}</p>}

      {visible.length === 0 ? (
        <p>
          {apps.length === 0
            ? t('noApplications')
            : t('noMatchingApplications')}
        </p>
      ) : (
        viewMode === 'board' ? (
          <>
          <p role="note">{t('boardHelp')}</p>
          <div
            aria-label={t('applicationsByStatus')}
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${STATUS_ORDER.length}, minmax(220px, 1fr))`,
              gap: 12,
              overflowX: 'auto',
              paddingBottom: 12,
              alignItems: 'start',
            }}
          >
            {STATUS_ORDER.map((status) => {
              const columnApps = visible.filter((app) => app.status === status)
              return (
                <section
                  key={status}
                  aria-label={t('statusApplications', statusLabel(status))}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault()
                    if (draggedAppId) void update(draggedAppId, { status })
                    setDraggedAppId(null)
                  }}
                  style={{
                    background: '#f4f5f8',
                    borderRadius: 10,
                    padding: 12,
                    minHeight: 180,
                    border: draggedAppId ? '1px dashed #c5c7d0' : '1px solid #e3e5eb',
                  }}
                >
                  <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>
                    {statusLabel(status)} <span style={{ color: '#666' }}>({columnApps.length})</span>
                  </h2>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {columnApps.map((app) => (
                      <article
                        key={app.id}
                        draggable
                        onDragStart={() => setDraggedAppId(app.id)}
                        onDragEnd={() => setDraggedAppId(null)}
                        style={{
                          background: '#fff',
                          border: '1px solid #e0e2e8',
                          borderRadius: 8,
                          padding: 12,
                          boxShadow: '0 1px 2px #17203312',
                          cursor: 'grab',
                        }}
                      >
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontWeight: 650, color: '#24243a', textDecoration: 'none' }}
                        >
                          {app.role}
                        </a>
                        {(app.company || app.location) && (
                          <div style={{ marginTop: 6, color: '#505267', fontSize: 13 }}>
                            {[app.company, app.location].filter(Boolean).join(' · ')}
                          </div>
                        )}
                        {app.followUpDate && (
                          <div style={{ marginTop: 10, fontSize: 12 }}>
                            {t('followUpLabel', app.followUpDate)}
                          </div>
                        )}
                        {app.nextAction && (
                          <div style={{ marginTop: 4, fontSize: 13 }}>{app.nextAction}</div>
                        )}
                        <div className="no-print" style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          <select
                            aria-label={t('moveToStatus', app.role)}
                            value={app.status}
                            onChange={(event) =>
                              void update(app.id, { status: event.target.value as Status })
                            }
                          >
                            {STATUS_ORDER.map((option) => (
                              <option key={option} value={option}>
                                {statusLabel(option)}
                              </option>
                            ))}
                          </select>
                          {getGmailSearchUrl(app) && (
                            <a
                              href={getGmailSearchUrl(app)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {t('searchGmail')}
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                    {columnApps.length === 0 && (
                      <p style={{ color: '#777', fontSize: 13 }}>{t('dropApplication')}</p>
                    )}
                  </div>
                </section>
              )
            })}
          </div>
          </>
        ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 1280, borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={cell}>{t('savedColumn')}</th>
                <th style={cell}>{t('appliedColumn')}</th>
                <th style={cell}>{t('roleColumn')}</th>
                <th style={cell}>{t('companyColumn')}</th>
                <th style={cell}>{t('locationColumn')}</th>
                <th style={cell}>{t('sourceColumn')}</th>
                <th style={cell}>{t('statusHistoryColumn')}</th>
                <th style={cell}>{t('followUpColumn')}</th>
                <th style={cell}>{t('nextActionColumn')}</th>
                <th style={cell}>{t('notesColumn')}</th>
                <th style={cell} className="no-print">{t('emailColumn')}</th>
                <th style={cell} className="no-print"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((app) => (
                <tr key={app.id}>
                  <td style={cell}>{app.dateSaved}</td>
                  <td style={cell}>{app.dateApplied ?? '—'}</td>
                  <td style={cell}>
                    <a href={app.url} target="_blank" rel="noreferrer">
                      {app.role}
                    </a>
                    <div className="print-only" style={{ fontSize: 11, wordBreak: 'break-all' }}>
                      {app.url}
                    </div>
                  </td>
                  <td style={cell}>
                    <input
                      aria-label={t('companyFor', app.role)}
                      placeholder={t('notDetected')}
                      defaultValue={app.company}
                      onBlur={(e) => void update(app.id, { company: e.target.value })}
                    />
                  </td>
                  <td style={cell}>
                    <input
                      aria-label={t('locationFor', app.role)}
                      placeholder={t('notDetected')}
                      defaultValue={app.location}
                      onBlur={(e) => void update(app.id, { location: e.target.value })}
                    />
                  </td>
                  <td style={cell}>{app.source}</td>
                  <td style={cell}>
                    <select
                      aria-label={t('moveToStatus', app.role)}
                      value={app.status}
                      onChange={(e) => void update(app.id, { status: e.target.value as Status })}
                    >
                      {STATUS_ORDER.map((value) => (
                        <option key={value} value={value}>
                          {statusLabel(value)}
                        </option>
                      ))}
                    </select>
                    {app.statusHistory.length > 0 && (
                      <details>
                        <summary>{t('history')}</summary>
                        <ul>
                          {app.statusHistory.map((change, index) => (
                            <li key={`${change.changedAt}-${index}`}>
                              {statusLabel(change.status)} ·{' '}
                              {new Date(change.changedAt).toLocaleString(locale)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>
                  <td style={cell}>
                    <input
                      aria-label={t('followUpFor', app.role)}
                      type="date"
                      value={app.followUpDate}
                      onChange={(e) => void update(app.id, { followUpDate: e.target.value })}
                    />
                  </td>
                  <td style={cell}>
                    <input
                      aria-label={t('nextActionFor', app.role)}
                      defaultValue={app.nextAction}
                      onBlur={(e) => void update(app.id, { nextAction: e.target.value })}
                    />
                  </td>
                  <td style={cell}>
                    <textarea
                      aria-label={t('notesFor', app.role)}
                      defaultValue={app.notes}
                      rows={2}
                      onBlur={(e) => void update(app.id, { notes: e.target.value })}
                    />
                  </td>
                  <td style={cell} className="no-print">
                    {getGmailSearchUrl(app) && (
                      <a
                        href={getGmailSearchUrl(app)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={
                          app.company
                            ? t('searchGmailForAt', app.role, app.company)
                            : t('searchGmailFor', app.role)
                        }
                      >
                        {t('searchGmail')}
                      </a>
                    )}
                  </td>
                  <td style={cell} className="no-print">
                    <button onClick={() => void remove(app.id)}>{t('delete')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )
      )}
    </div>
  )
}
