export interface ExtractedJobDetails {
  role: string
  company: string
  location: string
}

export function extractJobDetails(page: Document = document): ExtractedJobDetails {
  type Posting = {
    title?: string
    company?: string
    location?: string
    remote?: boolean
  }

  const clean = (value: string | null | undefined): string =>
    (value ?? '').replace(/\s+/g, ' ').trim()

  const textFrom = (selector: string): string => {
    const element = page.querySelector<HTMLElement>(selector)
    return clean(element?.innerText || element?.textContent)
  }

  const allTextFrom = (selector: string): string[] =>
    [...page.querySelectorAll<HTMLElement>(selector)]
      .map((element) => clean(element.innerText || element.textContent))
      .filter(Boolean)

  const meta = (...selectors: string[]): string => {
    for (const selector of selectors) {
      const value = clean(page.querySelector<HTMLMetaElement>(selector)?.content)
      if (value) return value
    }
    return ''
  }

  const valueFrom = (value: unknown): string => {
    if (typeof value === 'string') return clean(value)
    if (typeof value !== 'object' || value === null) return ''
    const record = value as Record<string, unknown>
    return clean(typeof record.name === 'string' ? record.name : '')
  }

  const addressFrom = (value: unknown): string => {
    if (Array.isArray(value)) {
      return [...new Set(value.map(addressFrom).filter(Boolean))].join(' / ')
    }
    if (typeof value === 'string') return clean(value)
    if (typeof value !== 'object' || value === null) return ''

    const record = value as Record<string, unknown>
    if (record.address && record.address !== value) {
      const nested = addressFrom(record.address)
      if (nested) return nested
    }
    const parts = [
      record.addressLocality,
      record.addressRegion,
      record.postalCode,
      record.addressCountry,
    ].map(valueFrom).filter(Boolean)
    return [...new Set(parts)].join(', ')
  }

  const findPosting = (value: unknown, depth = 0): Posting | undefined => {
    if (depth > 12) return undefined
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = findPosting(item, depth + 1)
        if (found) return found
      }
      return undefined
    }
    if (typeof value !== 'object' || value === null) return undefined

    const record = value as Record<string, unknown>
    const type = record['@type']
    const isJobPosting =
      (typeof type === 'string' && type.endsWith('JobPosting')) ||
      (Array.isArray(type) &&
        type.some((entry) => typeof entry === 'string' && entry.endsWith('JobPosting')))
    if (isJobPosting && typeof record.title === 'string') {
      const location = addressFrom(record.jobLocation)
      const typeValue = record.jobLocationType
      return {
        title: clean(record.title),
        company: valueFrom(record.hiringOrganization),
        location,
        remote:
          (typeof typeValue === 'string' && typeValue.toUpperCase().includes('TELECOMMUTE')) ||
          (Array.isArray(typeValue) &&
            typeValue.some(
              (item) =>
                typeof item === 'string' && item.toUpperCase().includes('TELECOMMUTE')
            )),
      }
    }

    for (const child of Object.values(record)) {
      const found = findPosting(child, depth + 1)
      if (found) return found
    }
    return undefined
  }

  let posting: Posting | undefined
  for (const script of page.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      posting = findPosting(JSON.parse(script.textContent ?? '') as unknown)
    } catch {
      continue
    }
    if (posting) break
  }

  const role =
    posting?.title ||
    textFrom(
      'h1.job-details-jobs-unified-top-card__job-title, h1.jobs-unified-top-card__job-title, h1'
    ) ||
    meta('meta[property="og:title"]') ||
    clean(page.title)

  const hostname = page.defaultView?.location.hostname.replace(/^www\./, '') ?? ''
  const isLinkedIn = hostname === 'linkedin.com' || hostname.endsWith('.linkedin.com')
  const genericHosts = new Set([
    'linkedin.com',
    'indeed.com',
    'glassdoor.com',
    'greenhouse.io',
    'lever.co',
    'workday.com',
    'ashbyhq.com',
  ])
  const hostParts = hostname.split('.')
  const isGenericHost = genericHosts.has(hostParts.slice(-2).join('.'))

  const companySelectors = [
    '[itemprop="hiringOrganization"] [itemprop="name"]',
    '[itemprop="hiringOrganization"]',
    '.job-details-jobs-unified-top-card__company-name a',
    '.job-details-jobs-unified-top-card__company-name',
    '.jobs-unified-top-card__company-name',
    '[data-testid="inlineHeader-companyName"]',
    '[data-testid*="company-name" i]',
    '[data-testid*="companyName" i]',
    '[class*="company-name" i]',
    '[class*="companyName" i]',
    '.topcard__org-name-link',
    '.job-details-jobs-unified-top-card__company-name',
    '.company-name',
    'a[href*="/company/"]',
    'a[href*="/companies/"]',
  ]
  const company =
    posting?.company ||
    companySelectors.map(textFrom).find(Boolean) ||
    meta(
      'meta[name="company"]',
      'meta[property="job:company"]',
      'meta[name="job:company"]',
      'meta[name="application-name"]'
    ) ||
    (!isGenericHost && meta('meta[property="og:site_name"]')) ||
    ''

  const locationSelectors = isLinkedIn
    ? [
        '.job-details-jobs-unified-top-card__primary-description-container .tvm__text',
        '.job-details-jobs-unified-top-card__primary-description-container .tvm__text--low-emphasis',
        '.jobs-unified-top-card__subtitle-primary-grouping .job-card-container__metadata-item',
        '.jobs-unified-top-card__subtitle-primary-grouping',
      ]
    : []
  const locationFallbackSelectors = [
    '[itemprop="jobLocation"]',
    '[data-testid="jobsearch-JobInfoHeader-companyLocation"]',
    '[data-testid*="location" i]',
    '[class*="job-location" i]',
    '[class*="jobLocation" i]',
    '.topcard__flavor--bullet',
    '.posting-categories .location',
    '.location',
  ]
  const linkedinLocation = locationSelectors
    .flatMap(allTextFrom)
    .flatMap((text) => text.split(/\s*[·•|]\s*/))
    .map(clean)
    .find(
      (candidate) =>
        candidate &&
        candidate.toLowerCase() !== company?.toLowerCase() &&
        !/\b(\d+\s+(minute|hour|day|week|month)s?\s+ago|reposted|applicants?|clicks?|people clicked)\b/i.test(
          candidate
        )
    )
  const location =
    posting?.location ||
    linkedinLocation ||
    locationFallbackSelectors.map(textFrom).find(Boolean) ||
    meta(
      'meta[property="job:location"]',
      'meta[name="location"]',
      'meta[name="geo.placename"]',
      'meta[property="og:locality"]',
      'meta[name="geo.region"]'
    ) ||
    ''

  const titleParts = clean(page.title)
    .split(/\s(?:\||·|—|–|at)\s/i)
    .map(clean)
    .filter(Boolean)
  const blockedTitlePart = /(jobs?|careers?|linkedin|indeed|glassdoor|greenhouse|lever|workday|ashby|welcome to)/i
  const companyFromTitle = titleParts.find(
    (part) => part.toLowerCase() !== role.toLowerCase() && !blockedTitlePart.test(part)
  )

  const companyFromHost =
    hostParts.length > 2 && !isGenericHost
      ? hostParts[0]
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, (letter) => letter.toUpperCase())
      : ''

  return {
    role,
    company:
      company ||
      (companyFromTitle && titleParts.length > 1 ? companyFromTitle : '') ||
      companyFromHost,
    location: posting?.remote
      ? location
        ? /^remote\b/i.test(location)
          ? location
          : `Remote · ${location}`
        : 'Remote'
      : location,
  }
}
