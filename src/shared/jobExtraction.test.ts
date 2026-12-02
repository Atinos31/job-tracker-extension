import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'
import { extractJobDetails } from './jobExtraction'

describe('job page extraction', () => {
  it('reads company and multiple locations from nested JobPosting data', () => {
    const page = new JSDOM(`
      <title>Engineer | Example Jobs</title>
      <h1>Platform Engineer</h1>
      <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@graph": [{
            "@type": "JobPosting",
            "title": "Platform Engineer",
            "hiringOrganization": { "@type": "Organization", "name": "Example Corp" },
            "jobLocation": [
              { "address": { "addressLocality": "Brussels", "addressCountry": "Belgium" } },
              { "address": { "addressLocality": "Amsterdam", "addressCountry": "Netherlands" } }
            ]
          }]
        }
      </script>
    `).window.document

    expect(extractJobDetails(page)).toEqual({
      role: 'Platform Engineer',
      company: 'Example Corp',
      location: 'Brussels, Belgium / Amsterdam, Netherlands',
    })
  })

  it('uses common job-board selectors and recognizes remote postings', () => {
    const page = new JSDOM(`
      <title>Designer | Example Careers</title>
      <h1>Product Designer</h1>
      <div data-testid="inlineHeader-companyName">Example Studio</div>
      <div data-testid="jobsearch-JobInfoHeader-companyLocation">Remote - Belgium</div>
      <script type="application/ld+json">
        {
          "@type": "JobPosting",
          "title": "Product Designer",
          "jobLocationType": "TELECOMMUTE"
        }
      </script>
    `).window.document

    expect(extractJobDetails(page)).toEqual({
      role: 'Product Designer',
      company: 'Example Studio',
      location: 'Remote - Belgium',
    })
  })

  it('falls back to page metadata and title without inventing a location', () => {
    const page = new JSDOM(`
      <title>Customer Success Lead | Contoso</title>
      <meta property="og:title" content="Customer Success Lead">
      <meta property="og:locality" content="Ghent">
    `).window.document

    expect(extractJobDetails(page)).toEqual({
      role: 'Customer Success Lead',
      company: 'Contoso',
      location: 'Ghent',
    })
  })

  it('ignores malformed JSON-LD and uses visible page fallbacks', () => {
    const page = new JSDOM(`
      <title>Careers at Contoso</title>
      <h1>Data Analyst</h1>
      <a href="/company/contoso">Contoso</a>
      <div class="job-location">Paris, France</div>
      <script type="application/ld+json">{bad json</script>
    `).window.document

    expect(extractJobDetails(page)).toEqual({
      role: 'Data Analyst',
      company: 'Contoso',
      location: 'Paris, France',
    })
  })

  it('uses the employer site name when available, but not a job-board brand', () => {
    const employerPage = new JSDOM(
      '<title>Senior Engineer</title><meta property="og:site_name" content="Acme Robotics">',
      { url: 'https://careers.acme.example/jobs/42' }
    ).window.document
    const jobBoardPage = new JSDOM(
      '<title>Senior Engineer</title><meta property="og:site_name" content="Indeed">',
      { url: 'https://www.indeed.com/viewjob?jk=42' }
    ).window.document

    expect(extractJobDetails(employerPage).company).toBe('Acme Robotics')
    expect(extractJobDetails(jobBoardPage).company).toBe('')
  })

  it('uses a branded employer subdomain as a last-resort company fallback', () => {
    const page = new JSDOM('<title>Backend Engineer</title><h1>Backend Engineer</h1>', {
      url: 'https://acme-robotics.careers.example/jobs/42',
    }).window.document

    expect(extractJobDetails(page).company).toBe('Acme Robotics')
  })

  it('extracts LinkedIn company and location from the unified job header', () => {
    const page = new JSDOM(`
      <title>Senior Product Designer | LinkedIn</title>
      <h1 class="job-details-jobs-unified-top-card__job-title">Senior Product Designer</h1>
      <div class="job-details-jobs-unified-top-card__company-name">
        <a>Northstar Labs</a>
      </div>
      <div class="job-details-jobs-unified-top-card__primary-description-container">
        <span class="tvm__text">Northstar Labs</span>
        <span class="tvm__text">Brussels, Belgium (Hybrid)</span>
        <span class="tvm__text">2 days ago</span>
      </div>
    `, { url: 'https://www.linkedin.com/jobs/view/123' }).window.document

    expect(extractJobDetails(page)).toEqual({
      role: 'Senior Product Designer',
      company: 'Northstar Labs',
      location: 'Brussels, Belgium (Hybrid)',
    })
  })

  it('does not mistake LinkedIn posting activity text for a location', () => {
    const page = new JSDOM(`
      <title>Software Engineer | LinkedIn</title>
      <h1>Software Engineer</h1>
      <div class="job-details-jobs-unified-top-card__company-name">Northstar Labs</div>
      <div class="job-details-jobs-unified-top-card__primary-description-container">
        <span class="tvm__text">Northstar Labs</span>
        <span class="tvm__text">3 days ago · Over 100 applicants</span>
      </div>
    `, { url: 'https://www.linkedin.com/jobs/view/123' }).window.document

    expect(extractJobDetails(page)).toMatchObject({
      company: 'Northstar Labs',
      location: '',
    })
  })
})
