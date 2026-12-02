import { afterEach, describe, expect, it, vi } from 'vitest'
import { csvHeaders, getLocale, statusLabel, t } from './i18n'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('localization', () => {
  it.each([
    ['en-US', 'Save application', 'Applied'],
    ['fr-BE', 'Enregistrer une candidature', 'Candidature envoyée'],
    ['nl-BE', 'Sollicitatie opslaan', 'Gesolliciteerd'],
    ['de-DE', 'Bewerbung speichern', 'Beworben'],
  ])('uses the supported language for %s', (browserLocale, popupTitle, appliedLabel) => {
    vi.stubGlobal('chrome', {
      i18n: { getUILanguage: () => browserLocale },
    })

    expect(getLocale()).toBe(browserLocale.slice(0, 2))
    expect(t('popupTitle')).toBe(popupTitle)
    expect(statusLabel('applied')).toBe(appliedLabel)
  })

  it('falls back to English for unsupported and non-extension locales', () => {
    vi.stubGlobal('chrome', {
      i18n: { getUILanguage: () => 'es-ES' },
    })
    expect(getLocale()).toBe('en')
    expect(t('followUpsDue', 2)).toBe('Follow-ups due in 7 days (2)')

    vi.stubGlobal('chrome', undefined)
    expect(getLocale()).toBe('en')
    expect(t('popupTitle')).toBe('Save application')
  })

  it('localizes interpolated text and CSV headings', () => {
    vi.stubGlobal('chrome', {
      i18n: { getUILanguage: () => 'de' },
    })

    expect(t('duplicateApplication', 'Designer', 'Example GmbH')).toBe(
      'Eine ähnliche Bewerbung ist bereits vorhanden: Designer bei Example GmbH.'
    )
    expect(csvHeaders()).toEqual([
      'Speicherdatum',
      'Bewerbungsdatum',
      'Stelle',
      'Unternehmen',
      'Standort',
      'Quelle',
      'Status',
      'Nachfassdatum',
      'Nächster Schritt',
      'URL',
      'Notizen',
    ])
  })
})
