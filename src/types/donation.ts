export type DonationStage = 'selection' | 'preparing' | 'picked_up' | 'delivered' | 'completed'

export type DonationItem = {
  id: string
  name: string
  description: string
  unit: string
  suggestedQuantity: number
  urgency: 'high' | 'medium' | 'low'
}

export type OrganizationSummary = {
  id: string
  name: string
  category: string | null
  description: string | null
}

export type Organization = {
  id: string
  name: string
  category: string
  location: string
  summary: string
  description: string
  impact: string[]
  headline: string
  accent: string
  progress: {
    donated: number
    target: number
  }
  neededItems: DonationItem[]
}

export type DonationStatusStep = {
  label: string
  detail: string
  at: string
}

export type DonationStatus = {
  orgId: string
  stage: DonationStage
  updatedAt: string
  note: string
  history: DonationStatusStep[]
}

export type DonationSelection = {
  itemId: string
  quantity: number
}

export type DonationRequest = {
  items: DonationSelection[]
  donorName?: string
  message?: string
}

export type DonationResponse = {
  donationId: string
  status: DonationStatus
}

export type ItemRequestSearchBy = 'itemName' | 'organizationName'

export type ItemRequestSearch = {
  searchBy: ItemRequestSearchBy
  q: string
  page: number
}

export type ItemRequestSummary = {
  requestId: string
  organizationId: string
  organizationName: string
  itemName: string
  unit: string
  unitPriceKrw: number
  reason: string | null
  availableQuantity: number
}

export type ItemRequestOrganization = {
  organizationId: string
  organizationName: string
  items: ItemRequestSummary[]
}

export type ItemRequestPage = {
  organizations: ItemRequestOrganization[]
  page: number
  hasNext: boolean
}
