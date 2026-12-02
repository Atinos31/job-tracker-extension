import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addApplication, getApplications, importApplications, updateApplication } from './storage'
import type { Application } from './types'

let stored: unknown[]

const createApplication = (changes: Partial<Application> = {}): Application => ({
  id: 'application-1',
  role: 'Software Engineer',
  company: 'Example Co',
  location: 'Remote',
  url: 'https://jobs.example.com/role/123',
  source: 'jobs.example.com',
  status: 'applied',
  dateSaved: '2026-12-01',
  dateApplied: '2026-12-01',
  followUpDate: '',
  nextAction: '',
  notes: '',
  statusHistory: [{ status: 'applied', changedAt: '2026-12-01T10:00:00.000Z' }],
  ...changes,
})

beforeEach(() => {
  stored = []
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        get: vi.fn(async (key: string) => ({ [key]: stored })),
        set: vi.fn(async (items: Record<string, unknown>) => {
          stored = items.applications as unknown[]
        }),
      },
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('application storage', () => {
  it('migrates older records without location and saved date', async () => {
    stored = [
      {
        id: 'legacy',
        role: 'Designer',
        company: 'Example',
        url: 'https://example.com/job',
        source: 'example.com',
        status: 'applied',
        dateApplied: '2026-10-12',
        notes: '',
      },
    ]

    await expect(getApplications()).resolves.toMatchObject([
      {
        id: 'legacy',
        location: '',
        dateSaved: '2026-10-12',
        dateApplied: '2026-10-12',
        followUpDate: '',
        statusHistory: [],
      },
    ])
  })

  it('detects duplicates when only tracking parameters differ', async () => {
    const application = createApplication()
    await expect(addApplication(application)).resolves.toBeUndefined()

    const duplicate = createApplication({
      id: 'application-2',
      url: `${application.url}?utm_source=newsletter#details`,
    })
    await expect(addApplication(duplicate)).resolves.toMatchObject({
      id: application.id,
    })
    expect(stored).toHaveLength(1)
  })

  it('records status changes and adds an applied date when leaving saved', async () => {
    const savedApplication = createApplication({
      status: 'saved',
      dateApplied: null,
      statusHistory: [{ status: 'saved', changedAt: '2026-12-01T10:00:00.000Z' }],
    })
    stored = [savedApplication]

    await updateApplication(savedApplication.id, { status: 'interview' })

    const [updated] = await getApplications()
    expect(updated.status).toBe('interview')
    expect(updated.dateApplied).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(updated.statusHistory).toHaveLength(2)
    expect(updated.statusHistory[1]).toMatchObject({ status: 'interview' })
  })

  it('merges a valid backup without replacing matching existing records', async () => {
    const existing = createApplication({ notes: 'Keep my notes' })
    stored = [existing]
    const newApplication = createApplication({
      id: 'application-2',
      role: 'Product Designer',
      url: 'https://jobs.example.com/role/456',
      location: 'Brussels',
    })
    const backup = JSON.stringify({
      version: 1,
      applications: [
        createApplication({ notes: 'Do not replace' }),
        newApplication,
      ],
    })

    await expect(importApplications(backup)).resolves.toBe(1)
    const applications = await getApplications()
    expect(applications).toHaveLength(2)
    expect(applications.find((app) => app.id === existing.id)?.notes).toBe('Keep my notes')
    expect(applications.find((app) => app.id === newApplication.id)?.location).toBe('Brussels')
  })

  it('rejects invalid backups without changing stored applications', async () => {
    stored = [createApplication()]
    const before = [...stored]
    const invalidBackup = JSON.stringify({
      applications: [{ id: 'missing-required-fields' }],
    })

    await expect(importApplications(invalidBackup)).rejects.toThrow(
      'An application record contains invalid fields.'
    )
    expect(stored).toEqual(before)
  })
})
