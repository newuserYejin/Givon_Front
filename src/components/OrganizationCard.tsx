import { Link } from 'react-router-dom'
import type { OrganizationSummary } from '@/types/donation'

type OrganizationCardProps = {
  organization: OrganizationSummary
}

export const OrganizationCard = ({ organization }: OrganizationCardProps) => (
  <Link
    to={`/org/${encodeURIComponent(organization.id)}`}
    className="group flex h-full min-w-0 items-center gap-4 rounded-2xl border border-[var(--givon-line)] bg-white p-4 hover:border-[var(--givon-green)]"
  >
    <span className={`givon-photo ${String(organization.id) === '2' ? 'givon-photo--center' : 'givon-photo--organization'} h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28`} aria-hidden="true" />
    <div className="min-w-0 flex-1">
      {organization.category && <span className="inline-flex rounded-full bg-[var(--givon-mint)] px-2.5 py-1 text-xs font-medium text-[var(--givon-green)]">{organization.category}</span>}
      <h3 className="mt-1 break-words text-lg font-bold">{organization.name}</h3>
      {organization.description && <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--givon-muted)]">{organization.description}</p>}
    </div>
    <span aria-hidden="true" className="shrink-0 text-xl">›</span>
  </Link>
)
