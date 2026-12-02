import { useEffect, useState } from 'react'
import type { Status } from './types'

export const SUPPORTED_LOCALES = ['en', 'fr', 'nl', 'de'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

const en = {
  popupTitle: 'Save application',
  jobTitle: 'Job title',
  capturedDetails: 'Automatically captured job details',
  company: 'Company',
  location: 'Location',
  notDetected: 'Not detected',
  companyLocationOptional:
    'Company and location are optional. The job will save even when the page does not provide them.',
  statusSavedOption: 'Saved (not applied yet)',
  statusSaved: 'Saved',
  statusApplied: 'Applied',
  statusInterview: 'Interview',
  statusOffer: 'Offer',
  statusRejected: 'Rejected',
  statusNoReply: 'No reply',
  dateApplied: 'Date applied',
  followUpDate: 'Follow-up date',
  nextActionPlaceholder: 'Next action (e.g. email recruiter)',
  notesPlaceholder: 'Notes (contact, salary, next step...)',
  save: 'Save',
  saving: 'Saving…',
  saveDuplicateAnyway: 'Save duplicate anyway',
  dashboard: 'Dashboard',
  saved: 'Saved',
  openDashboard: 'Open dashboard',
  duplicateApplication: 'A similar application already exists: {0} at {1}.',
  errorSave: 'Could not save this application: {0}',
  unexpectedError: 'An unexpected error occurred.',
  dashboardTitle: 'Job applications',
  periodCountSingular: 'Period: {0} · {1} application',
  periodCountPlural: 'Period: {0} · {1} applications',
  allDates: 'All dates',
  welcome: 'Welcome — getting started and privacy',
  gettingStartedPrivacy: 'Getting started and privacy',
  gettingStartedStep1: 'Open a job listing and click the Job Tracker toolbar icon.',
  gettingStartedStep2:
    'Review the captured title, company, and location. Capture is best-effort, so correct anything missing or inaccurate.',
  gettingStartedStep3:
    'Save the application, then use the board to move it through statuses. Use the table view for detailed edits.',
  localStorageNotice:
    'Your records stay in this Chrome profile. They are not uploaded or automatically synced to other devices. Download a JSON backup before changing profiles or uninstalling.',
  gmailPrivacyNotice:
    'Gmail links open a search for the saved company and role; the extension does not read your inbox.',
  downloadJsonBackup: 'Download a JSON backup',
  followUpReminders: 'Follow-up reminders',
  showAllApplications: 'Show all applications',
  followUpsDue: 'Follow-ups due in 7 days ({0})',
  overdue: 'Overdue',
  dueOn: 'Due {0}',
  atCompany: 'at {0}',
  andMore: 'And {0} more…',
  board: 'Board',
  table: 'Table',
  searchPlaceholder: 'Search role, company, location, notes...',
  allMonths: 'All months',
  allStatuses: 'All statuses',
  exportCsv: 'Export CSV',
  downloadBackup: 'Download backup',
  importBackup: 'Import backup',
  printPdf: 'Print / Save as PDF',
  noApplications:
    'No applications yet. Open a job page and click the extension icon to save one.',
  noMatchingApplications: 'No applications match these filters.',
  boardHelp:
    'Drag cards between columns or use each card’s status menu. Scroll horizontally to view every stage.',
  applicationsByStatus: 'Applications by status',
  statusApplications: '{0} applications',
  dropApplication: 'Drop an application here',
  companyNotSet: 'Company not set',
  followUpLabel: 'Follow-up: {0}',
  moveToStatus: 'Move {0} to status',
  savedColumn: 'Saved',
  appliedColumn: 'Applied',
  roleColumn: 'Role',
  companyColumn: 'Company',
  locationColumn: 'Location',
  sourceColumn: 'Source',
  statusHistoryColumn: 'Status / history',
  followUpColumn: 'Follow-up',
  nextActionColumn: 'Next action',
  notesColumn: 'Notes',
  emailColumn: 'Email',
  history: 'History',
  companyFor: 'Company for {0}',
  locationFor: 'Location for {0}',
  followUpFor: 'Follow-up date for {0}',
  nextActionFor: 'Next action for {0}',
  notesFor: 'Notes for {0}',
  searchGmail: 'Search Gmail',
  searchGmailFor: 'Search Gmail for {0}',
  searchGmailForAt: 'Search Gmail for {0} at {1}',
  delete: 'Delete',
  confirmDelete: 'Delete this application?',
  errorLoad: 'Could not load applications: {0}',
  errorUpdate: 'Could not update application: {0}',
  errorDelete: 'Could not delete application: {0}',
  importedOne: 'Imported 1 new application. Existing records were kept.',
  importedMany: 'Imported {0} new applications. Existing records were kept.',
  errorImport: 'Could not import backup: {0}',
  errorExportCsv: 'Could not export CSV: {0}',
  errorExportBackup: 'Could not create backup: {0}',
  csvDateSaved: 'Date saved',
  csvDateApplied: 'Date applied',
  csvRole: 'Role',
  csvCompany: 'Company',
  csvLocation: 'Location',
  csvSource: 'Source',
  csvStatus: 'Status',
  csvFollowUp: 'Follow-up date',
  csvNextAction: 'Next action',
  csvUrl: 'URL',
  csvNotes: 'Notes',
  languageLabel: 'Language',
  errorLanguageLoad: 'Could not load language preference: {0}',
  errorLanguageSave: 'Could not save language preference: {0}',
} as const

type MessageKey = keyof typeof en
type Messages = Record<MessageKey, string>

const translations: Record<Locale, Messages> = {
  en,
  fr: {
    popupTitle: 'Enregistrer une candidature',
    jobTitle: 'Intitulé du poste',
    capturedDetails: 'Détails de l’offre détectés automatiquement',
    company: 'Entreprise',
    location: 'Lieu',
    notDetected: 'Non détecté',
    companyLocationOptional:
      'L’entreprise et le lieu sont facultatifs. L’offre sera enregistrée même si la page ne les fournit pas.',
    statusSavedOption: 'Enregistrée (pas encore postulée)',
    statusSaved: 'Enregistrée',
    statusApplied: 'Candidature envoyée',
    statusInterview: 'Entretien',
    statusOffer: 'Offre reçue',
    statusRejected: 'Refusée',
    statusNoReply: 'Sans réponse',
    dateApplied: 'Date de candidature',
    followUpDate: 'Date de relance',
    nextActionPlaceholder: 'Prochaine action (ex. contacter le recruteur)',
    notesPlaceholder: 'Notes (contact, salaire, prochaine étape…)',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    saveDuplicateAnyway: 'Enregistrer quand même le doublon',
    dashboard: 'Tableau de bord',
    saved: 'Enregistrée',
    openDashboard: 'Ouvrir le tableau de bord',
    duplicateApplication: 'Une candidature similaire existe déjà : {0} chez {1}.',
    errorSave: 'Impossible d’enregistrer cette candidature : {0}',
    unexpectedError: 'Une erreur inattendue s’est produite.',
    dashboardTitle: 'Candidatures',
    periodCountSingular: 'Période : {0} · {1} candidature',
    periodCountPlural: 'Période : {0} · {1} candidatures',
    allDates: 'Toutes les dates',
    welcome: 'Bienvenue — démarrage et confidentialité',
    gettingStartedPrivacy: 'Démarrage et confidentialité',
    gettingStartedStep1: 'Ouvrez une offre d’emploi et cliquez sur l’icône Job Tracker.',
    gettingStartedStep2:
      'Vérifiez le poste, l’entreprise et le lieu détectés. La détection est indicative : corrigez les informations manquantes ou incorrectes.',
    gettingStartedStep3:
      'Enregistrez la candidature, puis déplacez-la dans le tableau selon son statut. Utilisez la vue tableau pour modifier les détails.',
    localStorageNotice:
      'Vos données restent dans ce profil Chrome. Elles ne sont ni envoyées ni synchronisées automatiquement avec vos autres appareils. Téléchargez une sauvegarde JSON avant de changer de profil ou de désinstaller.',
    gmailPrivacyNotice:
      'Les liens Gmail lancent une recherche sur l’entreprise et le poste enregistrés ; l’extension ne lit pas votre boîte de réception.',
    downloadJsonBackup: 'Télécharger une sauvegarde JSON',
    followUpReminders: 'Rappels de relance',
    showAllApplications: 'Afficher toutes les candidatures',
    followUpsDue: 'Relances à faire dans les 7 jours ({0})',
    overdue: 'En retard',
    dueOn: 'À faire le {0}',
    atCompany: 'chez {0}',
    andMore: 'Et {0} de plus…',
    board: 'Tableau',
    table: 'Liste',
    searchPlaceholder: 'Rechercher poste, entreprise, lieu, notes…',
    allMonths: 'Tous les mois',
    allStatuses: 'Tous les statuts',
    exportCsv: 'Exporter en CSV',
    downloadBackup: 'Télécharger une sauvegarde',
    importBackup: 'Importer une sauvegarde',
    printPdf: 'Imprimer / Enregistrer en PDF',
    noApplications:
      'Aucune candidature. Ouvrez une offre et cliquez sur l’icône de l’extension pour l’enregistrer.',
    noMatchingApplications: 'Aucune candidature ne correspond à ces filtres.',
    boardHelp:
      'Déplacez les cartes entre les colonnes ou utilisez le menu de statut. Faites défiler horizontalement pour voir toutes les étapes.',
    applicationsByStatus: 'Candidatures par statut',
    statusApplications: 'Candidatures {0}',
    dropApplication: 'Déposez une candidature ici',
    companyNotSet: 'Entreprise non renseignée',
    followUpLabel: 'Relance : {0}',
    moveToStatus: 'Déplacer {0} vers le statut',
    savedColumn: 'Enregistrées',
    appliedColumn: 'Envoyées',
    roleColumn: 'Poste',
    companyColumn: 'Entreprise',
    locationColumn: 'Lieu',
    sourceColumn: 'Source',
    statusHistoryColumn: 'Statut / historique',
    followUpColumn: 'Relance',
    nextActionColumn: 'Prochaine action',
    notesColumn: 'Notes',
    emailColumn: 'E-mail',
    history: 'Historique',
    companyFor: 'Entreprise pour {0}',
    locationFor: 'Lieu pour {0}',
    followUpFor: 'Date de relance pour {0}',
    nextActionFor: 'Prochaine action pour {0}',
    notesFor: 'Notes pour {0}',
    searchGmail: 'Rechercher dans Gmail',
    searchGmailFor: 'Rechercher dans Gmail : {0}',
    searchGmailForAt: 'Rechercher dans Gmail : {0} chez {1}',
    delete: 'Supprimer',
    confirmDelete: 'Supprimer cette candidature ?',
    errorLoad: 'Impossible de charger les candidatures : {0}',
    errorUpdate: 'Impossible de modifier la candidature : {0}',
    errorDelete: 'Impossible de supprimer la candidature : {0}',
    importedOne: '1 nouvelle candidature importée. Les données existantes ont été conservées.',
    importedMany: '{0} nouvelles candidatures importées. Les données existantes ont été conservées.',
    errorImport: 'Impossible d’importer la sauvegarde : {0}',
    errorExportCsv: 'Impossible d’exporter le CSV : {0}',
    errorExportBackup: 'Impossible de créer la sauvegarde : {0}',
    csvDateSaved: 'Date d’enregistrement',
    csvDateApplied: 'Date de candidature',
    csvRole: 'Poste',
    csvCompany: 'Entreprise',
    csvLocation: 'Lieu',
    csvSource: 'Source',
    csvStatus: 'Statut',
    csvFollowUp: 'Date de relance',
    csvNextAction: 'Prochaine action',
    csvUrl: 'URL',
    csvNotes: 'Notes',
    languageLabel: 'Langue',
    errorLanguageLoad: 'Impossible de charger la préférence linguistique : {0}',
    errorLanguageSave: 'Impossible d’enregistrer la préférence linguistique : {0}',
  },
  nl: {
    popupTitle: 'Sollicitatie opslaan',
    jobTitle: 'Functietitel',
    capturedDetails: 'Automatisch gevonden vacaturegegevens',
    company: 'Bedrijf',
    location: 'Locatie',
    notDetected: 'Niet gevonden',
    companyLocationOptional:
      'Bedrijf en locatie zijn optioneel. De vacature wordt opgeslagen, ook als de pagina deze gegevens niet bevat.',
    statusSavedOption: 'Opgeslagen (nog niet gesolliciteerd)',
    statusSaved: 'Opgeslagen',
    statusApplied: 'Gesolliciteerd',
    statusInterview: 'Sollicitatiegesprek',
    statusOffer: 'Aanbod',
    statusRejected: 'Afgewezen',
    statusNoReply: 'Geen antwoord',
    dateApplied: 'Sollicitatiedatum',
    followUpDate: 'Opvolgdatum',
    nextActionPlaceholder: 'Volgende actie (bijv. recruiter mailen)',
    notesPlaceholder: 'Notities (contact, salaris, volgende stap...)',
    save: 'Opslaan',
    saving: 'Opslaan…',
    saveDuplicateAnyway: 'Toch dubbel opslaan',
    dashboard: 'Dashboard',
    saved: 'Opgeslagen',
    openDashboard: 'Dashboard openen',
    duplicateApplication: 'Een vergelijkbare sollicitatie bestaat al: {0} bij {1}.',
    errorSave: 'Sollicitatie opslaan mislukt: {0}',
    unexpectedError: 'Er is een onverwachte fout opgetreden.',
    dashboardTitle: 'Sollicitaties',
    periodCountSingular: 'Periode: {0} · {1} sollicitatie',
    periodCountPlural: 'Periode: {0} · {1} sollicitaties',
    allDates: 'Alle datums',
    welcome: 'Welkom — aan de slag en privacy',
    gettingStartedPrivacy: 'Aan de slag en privacy',
    gettingStartedStep1: 'Open een vacature en klik op het Job Tracker-pictogram in de werkbalk.',
    gettingStartedStep2:
      'Controleer de gevonden functie, het bedrijf en de locatie. De automatische herkenning is niet altijd volledig; vul ontbrekende of onjuiste gegevens aan.',
    gettingStartedStep3:
      'Sla de sollicitatie op en verplaats deze op het bord naar de juiste status. Gebruik de tabelweergave om details te bewerken.',
    localStorageNotice:
      'Je gegevens blijven in dit Chrome-profiel. Ze worden niet geüpload of automatisch gesynchroniseerd met andere apparaten. Download een JSON-back-up voordat je van profiel wisselt of de extensie verwijdert.',
    gmailPrivacyNotice:
      'Gmail-links zoeken op het opgeslagen bedrijf en de functie; de extensie leest je inbox niet.',
    downloadJsonBackup: 'JSON-back-up downloaden',
    followUpReminders: 'Opvolgherinneringen',
    showAllApplications: 'Alle sollicitaties tonen',
    followUpsDue: 'Opvolging binnen 7 dagen ({0})',
    overdue: 'Te laat',
    dueOn: 'Op {0}',
    atCompany: 'bij {0}',
    andMore: 'En nog {0}…',
    board: 'Bord',
    table: 'Tabel',
    searchPlaceholder: 'Zoek functie, bedrijf, locatie, notities...',
    allMonths: 'Alle maanden',
    allStatuses: 'Alle statussen',
    exportCsv: 'CSV exporteren',
    downloadBackup: 'Back-up downloaden',
    importBackup: 'Back-up importeren',
    printPdf: 'Afdrukken / Opslaan als PDF',
    noApplications:
      'Nog geen sollicitaties. Open een vacature en klik op het extensiepictogram om deze op te slaan.',
    noMatchingApplications: 'Geen sollicitaties gevonden voor deze filters.',
    boardHelp:
      'Sleep kaarten tussen kolommen of gebruik het statusmenu op een kaart. Scroll horizontaal om alle stappen te zien.',
    applicationsByStatus: 'Sollicitaties per status',
    statusApplications: 'Sollicitaties {0}',
    dropApplication: 'Sleep hier een sollicitatie naartoe',
    companyNotSet: 'Bedrijf niet ingevuld',
    followUpLabel: 'Opvolgen: {0}',
    moveToStatus: '{0} verplaatsen naar status',
    savedColumn: 'Opgeslagen',
    appliedColumn: 'Gesolliciteerd',
    roleColumn: 'Functie',
    companyColumn: 'Bedrijf',
    locationColumn: 'Locatie',
    sourceColumn: 'Bron',
    statusHistoryColumn: 'Status / geschiedenis',
    followUpColumn: 'Opvolging',
    nextActionColumn: 'Volgende actie',
    notesColumn: 'Notities',
    emailColumn: 'E-mail',
    history: 'Geschiedenis',
    companyFor: 'Bedrijf voor {0}',
    locationFor: 'Locatie voor {0}',
    followUpFor: 'Opvolgdatum voor {0}',
    nextActionFor: 'Volgende actie voor {0}',
    notesFor: 'Notities voor {0}',
    searchGmail: 'Zoeken in Gmail',
    searchGmailFor: 'Zoeken in Gmail naar {0}',
    searchGmailForAt: 'Zoeken in Gmail naar {0} bij {1}',
    delete: 'Verwijderen',
    confirmDelete: 'Deze sollicitatie verwijderen?',
    errorLoad: 'Sollicitaties laden mislukt: {0}',
    errorUpdate: 'Sollicitatie bijwerken mislukt: {0}',
    errorDelete: 'Sollicitatie verwijderen mislukt: {0}',
    importedOne: '1 nieuwe sollicitatie geïmporteerd. Bestaande gegevens zijn behouden.',
    importedMany: '{0} nieuwe sollicitaties geïmporteerd. Bestaande gegevens zijn behouden.',
    errorImport: 'Back-up importeren mislukt: {0}',
    errorExportCsv: 'CSV exporteren mislukt: {0}',
    errorExportBackup: 'Back-up maken mislukt: {0}',
    csvDateSaved: 'Datum opgeslagen',
    csvDateApplied: 'Sollicitatiedatum',
    csvRole: 'Functie',
    csvCompany: 'Bedrijf',
    csvLocation: 'Locatie',
    csvSource: 'Bron',
    csvStatus: 'Status',
    csvFollowUp: 'Opvolgdatum',
    csvNextAction: 'Volgende actie',
    csvUrl: 'URL',
    csvNotes: 'Notities',
    languageLabel: 'Taal',
    errorLanguageLoad: 'Taalvoorkeur laden mislukt: {0}',
    errorLanguageSave: 'Taalvoorkeur opslaan mislukt: {0}',
  },
  de: {
    popupTitle: 'Bewerbung speichern',
    jobTitle: 'Stellenbezeichnung',
    capturedDetails: 'Automatisch erkannte Stellenangaben',
    company: 'Unternehmen',
    location: 'Standort',
    notDetected: 'Nicht erkannt',
    companyLocationOptional:
      'Unternehmen und Standort sind optional. Die Stelle wird auch gespeichert, wenn die Seite diese Angaben nicht bereitstellt.',
    statusSavedOption: 'Gespeichert (noch nicht beworben)',
    statusSaved: 'Gespeichert',
    statusApplied: 'Beworben',
    statusInterview: 'Vorstellungsgespräch',
    statusOffer: 'Angebot',
    statusRejected: 'Abgelehnt',
    statusNoReply: 'Keine Antwort',
    dateApplied: 'Bewerbungsdatum',
    followUpDate: 'Nachfassdatum',
    nextActionPlaceholder: 'Nächster Schritt (z. B. Recruiter kontaktieren)',
    notesPlaceholder: 'Notizen (Kontakt, Gehalt, nächster Schritt...)',
    save: 'Speichern',
    saving: 'Wird gespeichert…',
    saveDuplicateAnyway: 'Trotzdem als Duplikat speichern',
    dashboard: 'Übersicht',
    saved: 'Gespeichert',
    openDashboard: 'Übersicht öffnen',
    duplicateApplication: 'Eine ähnliche Bewerbung ist bereits vorhanden: {0} bei {1}.',
    errorSave: 'Bewerbung konnte nicht gespeichert werden: {0}',
    unexpectedError: 'Ein unerwarteter Fehler ist aufgetreten.',
    dashboardTitle: 'Bewerbungen',
    periodCountSingular: 'Zeitraum: {0} · {1} Bewerbung',
    periodCountPlural: 'Zeitraum: {0} · {1} Bewerbungen',
    allDates: 'Alle Zeiträume',
    welcome: 'Willkommen — erste Schritte und Datenschutz',
    gettingStartedPrivacy: 'Erste Schritte und Datenschutz',
    gettingStartedStep1: 'Öffne eine Stellenanzeige und klicke auf das Job-Tracker-Symbol in der Symbolleiste.',
    gettingStartedStep2:
      'Prüfe die erkannte Stelle, das Unternehmen und den Standort. Die Erkennung ist unverbindlich; ergänze fehlende oder falsche Angaben.',
    gettingStartedStep3:
      'Speichere die Bewerbung und verschiebe sie im Board durch die Statusspalten. In der Tabellenansicht kannst du Details bearbeiten.',
    localStorageNotice:
      'Deine Daten bleiben in diesem Chrome-Profil. Sie werden nicht hochgeladen oder automatisch mit anderen Geräten synchronisiert. Lade vor einem Profilwechsel oder der Deinstallation eine JSON-Sicherung herunter.',
    gmailPrivacyNotice:
      'Gmail-Links suchen nach dem gespeicherten Unternehmen und der Stelle; die Erweiterung liest deinen Posteingang nicht.',
    downloadJsonBackup: 'JSON-Sicherung herunterladen',
    followUpReminders: 'Erinnerungen zum Nachfassen',
    showAllApplications: 'Alle Bewerbungen anzeigen',
    followUpsDue: 'In den nächsten 7 Tagen nachfassen ({0})',
    overdue: 'Überfällig',
    dueOn: 'Fällig am {0}',
    atCompany: 'bei {0}',
    andMore: 'Und {0} weitere…',
    board: 'Board',
    table: 'Tabelle',
    searchPlaceholder: 'Stelle, Unternehmen, Standort, Notizen suchen...',
    allMonths: 'Alle Monate',
    allStatuses: 'Alle Status',
    exportCsv: 'CSV exportieren',
    downloadBackup: 'Sicherung herunterladen',
    importBackup: 'Sicherung importieren',
    printPdf: 'Drucken / Als PDF speichern',
    noApplications:
      'Noch keine Bewerbungen. Öffne eine Stellenanzeige und klicke auf das Erweiterungssymbol, um sie zu speichern.',
    noMatchingApplications: 'Keine Bewerbungen entsprechen diesen Filtern.',
    boardHelp:
      'Ziehe Karten zwischen den Spalten oder nutze das Statusmenü der Karte. Scrolle horizontal, um alle Phasen zu sehen.',
    applicationsByStatus: 'Bewerbungen nach Status',
    statusApplications: 'Bewerbungen {0}',
    dropApplication: 'Bewerbung hier ablegen',
    companyNotSet: 'Unternehmen nicht angegeben',
    followUpLabel: 'Nachfassen: {0}',
    moveToStatus: '{0} in Status verschieben',
    savedColumn: 'Gespeichert',
    appliedColumn: 'Beworben',
    roleColumn: 'Stelle',
    companyColumn: 'Unternehmen',
    locationColumn: 'Standort',
    sourceColumn: 'Quelle',
    statusHistoryColumn: 'Status / Verlauf',
    followUpColumn: 'Nachfassen',
    nextActionColumn: 'Nächster Schritt',
    notesColumn: 'Notizen',
    emailColumn: 'E-Mail',
    history: 'Verlauf',
    companyFor: 'Unternehmen für {0}',
    locationFor: 'Standort für {0}',
    followUpFor: 'Nachfassdatum für {0}',
    nextActionFor: 'Nächster Schritt für {0}',
    notesFor: 'Notizen für {0}',
    searchGmail: 'In Gmail suchen',
    searchGmailFor: 'In Gmail nach {0} suchen',
    searchGmailForAt: 'In Gmail nach {0} bei {1} suchen',
    delete: 'Löschen',
    confirmDelete: 'Diese Bewerbung löschen?',
    errorLoad: 'Bewerbungen konnten nicht geladen werden: {0}',
    errorUpdate: 'Bewerbung konnte nicht aktualisiert werden: {0}',
    errorDelete: 'Bewerbung konnte nicht gelöscht werden: {0}',
    importedOne: '1 neue Bewerbung importiert. Vorhandene Einträge bleiben erhalten.',
    importedMany: '{0} neue Bewerbungen importiert. Vorhandene Einträge bleiben erhalten.',
    errorImport: 'Sicherung konnte nicht importiert werden: {0}',
    errorExportCsv: 'CSV konnte nicht exportiert werden: {0}',
    errorExportBackup: 'Sicherung konnte nicht erstellt werden: {0}',
    csvDateSaved: 'Speicherdatum',
    csvDateApplied: 'Bewerbungsdatum',
    csvRole: 'Stelle',
    csvCompany: 'Unternehmen',
    csvLocation: 'Standort',
    csvSource: 'Quelle',
    csvStatus: 'Status',
    csvFollowUp: 'Nachfassdatum',
    csvNextAction: 'Nächster Schritt',
    csvUrl: 'URL',
    csvNotes: 'Notizen',
    languageLabel: 'Sprache',
    errorLanguageLoad: 'Spracheinstellung konnte nicht geladen werden: {0}',
    errorLanguageSave: 'Spracheinstellung konnte nicht gespeichert werden: {0}',
  },
}

const LANGUAGE_PREFERENCE_KEY = 'preferredLanguage'
let activeLocale: Locale | undefined

function getBrowserLocale(): Locale {
  let browserLocale = 'en'
  try {
    browserLocale = chrome.i18n.getUILanguage()
  } catch {
    // Use English outside the extension runtime, such as tests and local previews.
  }
  const language = browserLocale.toLowerCase().split(/[-_]/)[0]
  return SUPPORTED_LOCALES.find((locale) => locale === language) ?? 'en'
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && SUPPORTED_LOCALES.some((locale) => locale === value)
}

export function getLocale(): Locale {
  return activeLocale ?? getBrowserLocale()
}

function errorText(reason: unknown): string {
  return reason instanceof Error ? reason.message : t('unexpectedError')
}

export function useLanguagePreference() {
  const [locale, setLocale] = useState(getLocale)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let listening = false

    const applyPreference = (value: unknown) => {
      const nextLocale = isLocale(value) ? value : getBrowserLocale()
      activeLocale = nextLocale
      if (active) setLocale(nextLocale)
    }

    const onChanged = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string
    ) => {
      if (areaName === 'local' && changes[LANGUAGE_PREFERENCE_KEY]) {
        applyPreference(changes[LANGUAGE_PREFERENCE_KEY].newValue)
      }
    }

    void Promise.resolve()
      .then(async () => {
        if (!active) return undefined
        chrome.storage.onChanged.addListener(onChanged)
        listening = true
        return chrome.storage.local.get(LANGUAGE_PREFERENCE_KEY)
      })
      .then((values) => {
        if (active && values) applyPreference(values[LANGUAGE_PREFERENCE_KEY])
      })
      .catch((reason: unknown) => {
        if (active) setError(t('errorLanguageLoad', errorText(reason)))
      })

    return () => {
      active = false
      if (listening) {
        chrome.storage.onChanged.removeListener(onChanged)
      }
    }
  }, [])

  async function changeLanguage(nextLocale: Locale) {
    setError('')
    try {
      await chrome.storage.local.set({ [LANGUAGE_PREFERENCE_KEY]: nextLocale })
      activeLocale = nextLocale
      setLocale(nextLocale)
    } catch (reason) {
      setError(t('errorLanguageSave', errorText(reason)))
    }
  }

  return { locale, error, changeLanguage }
}

export function t(key: MessageKey, ...values: Array<string | number>): string {
  return translations[getLocale()][key].replace(/\{(\d+)\}/g, (match, index: string) => {
    const value = values[Number(index)]
    return value === undefined ? match : String(value)
  })
}

export function statusLabel(status: Status): string {
  const keys: Record<Status, MessageKey> = {
    saved: 'statusSaved',
    applied: 'statusApplied',
    interview: 'statusInterview',
    offer: 'statusOffer',
    rejected: 'statusRejected',
    no_reply: 'statusNoReply',
  }
  return t(keys[status])
}

export function csvHeaders() {
  return [
    t('csvDateSaved'),
    t('csvDateApplied'),
    t('csvRole'),
    t('csvCompany'),
    t('csvLocation'),
    t('csvSource'),
    t('csvStatus'),
    t('csvFollowUp'),
    t('csvNextAction'),
    t('csvUrl'),
    t('csvNotes'),
  ]
}
