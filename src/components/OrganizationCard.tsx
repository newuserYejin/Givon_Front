import { Card } from 'antd'
import type { OrganizationSummary } from '@/types/donation'

type OrganizationCardProps = {
  organization: OrganizationSummary
}

export const OrganizationCard = ({ organization }: OrganizationCardProps) => (
  <Card
    className="h-full border border-slate-200 bg-white text-slate-800 shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
    styles={{ body: { padding: 24 } }}
  >
    {organization.category && (
      <div className="text-sm font-medium text-slate-500">{organization.category}</div>
    )}
    <h3 className="mt-2 text-2xl font-semibold text-slate-900">{organization.name}</h3>
    {organization.description && (
      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">{organization.description}</p>
    )}
  </Card>
)
