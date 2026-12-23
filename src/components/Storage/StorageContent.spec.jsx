import { render, screen } from '@testing-library/react'
import React from 'react'

import { useInstanceInfo } from 'cozy-client'

import StorageContent from '@/components/Storage/StorageContent'
import AppLike from '@/test/AppLike'

jest.mock('@/components/Premium/PremiumLink', () => ({
  PremiumLink: () => null
}))

jest.mock('cozy-client', () => ({
  ...jest.requireActual('cozy-client'),
  __esModule: true,
  useInstanceInfo: jest.fn()
}))

const setup = storage => {
  useInstanceInfo.mockReturnValue({ isLoaded: true, storage })
  render(
    <AppLike>
      <StorageContent />
    </AppLike>
  )
}

describe('StorageContent', () => {
  it('shows the limit and the space left', () => {
    setup({
      humanDiskUsage: '0.36',
      humanDiskQuota: '0.40',
      humanSpaceAvailable: '0.04',
      percentUsage: '90'
    })

    expect(screen.getByText('0.36 GB')).toBeInTheDocument()
    expect(screen.getByText('of 0.40 GB used')).toBeInTheDocument()
    expect(screen.getByText('Available: 0.04 GB')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '90'
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('shows only the usage when the member has no limit', () => {
    setup({ humanDiskUsage: '0.36' })

    expect(screen.getByText('0.36 GB')).toBeInTheDocument()
    expect(screen.getByText('used')).toBeInTheDocument()
    expect(screen.queryByText(/Available/)).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('fills the bar when the usage is over the limit', () => {
    setup({
      humanDiskUsage: '0.60',
      humanDiskQuota: '0.40',
      humanSpaceAvailable: '0',
      percentUsage: '150'
    })

    expect(screen.getByText('Available: 0 GB')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100'
    )
  })
})
