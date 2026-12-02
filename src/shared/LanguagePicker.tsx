import { SUPPORTED_LOCALES, t } from './i18n'
import type { Locale } from './i18n'

interface LanguagePickerProps {
  locale: Locale
  error: string
  onChange: (locale: Locale) => void
}

const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  nl: 'Nederlands',
  de: 'Deutsch',
}

export default function LanguagePicker({ locale, error, onChange }: LanguagePickerProps) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>{t('languageLabel')}</span>
        <select
          aria-label={t('languageLabel')}
          value={locale}
          onChange={(event) => onChange(event.target.value as Locale)}
        >
          {SUPPORTED_LOCALES.map((option) => (
            <option key={option} value={option}>
              {LANGUAGE_NAMES[option]}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert" style={{ color: '#b00020', margin: '4px 0' }}>
          {error}
        </p>
      )}
    </div>
  )
}
