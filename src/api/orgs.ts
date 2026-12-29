import { apiClient } from '@/api/client'
import { mockApi } from '@/api/mock'
import type { DonationRequest, DonationResponse, DonationStatus, Organization, OrganizationSummary } from '@/types/donation'

const withFallback = async <T>(request: Promise<{ data: T }>, fallback: () => Promise<T>) => {
  try {
    const response = await request
    return response.data
  } catch {
    return fallback()
  }
}

export const getOrganizations = async () => {
  const response = await apiClient.get<OrganizationSummary[]>('/api/organizations')
  return response.data
}

export const getOrganization = async (id: string) => {
  return withFallback(
    apiClient.get<Organization>(`/orgs/${id}`).then(({ data }) => ({ data: { ...data, isExample: false } })),
    async () => ({ ...await mockApi.getOrganization(id), isExample: true }),
  )
}

export const getOrganizationStatus = async (id: string) => {
  const { data } = await apiClient.get<DonationStatus>(`/orgs/${id}/status`)
  return data
}

export const donateToOrganization = async (id: string, payload: DonationRequest) => {
  const { data } = await apiClient.post<DonationResponse>(`/orgs/${id}/donations`, payload)
  return data
}
