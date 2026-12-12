import { useMemo, useState } from 'react'
import { PlusIcon } from 'lucide-react'
import { RISK_LABELS, type RiskStatus } from '@shared/contracts'
import { CommitmentsTable } from '@/components/commitments-table'
import { PageHeader } from '@/components/page-header'
import { EmptyState, ErrorState, LiveMessage, LoadingState } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CountTiles } from '@/features/dashboard/count-tiles'
import { useResolver } from '@/hooks/use-resolver'
import { backend } from '@/lib/backend'
import { RISK_ORDER } from '@/lib/status-styles'
import { byPromisedDate } from '@/lib/sort'
import { useRouter } from '@/lib/router-context'
import { paths } from '@/lib/routes'

export function DashboardPage() {
  const { navigate } = useRouter()
  const [filter, setFilter] = useState<RiskStatus | null>(null)
  const { state, refetch } = useResolver(() => backend('listCommitments', { scope: 'active' }), 'dashboard')

  const active = useMemo(
    () => (state.status === 'success' ? state.data.commitments.filter((c) => c.lifecycle === 'active') : []),
    [state],
  )

  const counts = useMemo(() => {
    const result = Object.fromEntries(RISK_ORDER.map((s) => [s, 0])) as Record<RiskStatus, number>
    for (const commitment of active) {
      if (commitment.risk) result[commitment.risk.status] += 1
    }
    return result
  }, [active])

  const rows = useMemo(
    () => active.filter((c) => !filter || c.risk?.status === filter).sort(byPromisedDate),
    [active, filter],
  )

  const newButton = (
    <Button onClick={() => navigate(paths.newCommitment())}>
      <PlusIcon aria-hidden="true" />
      New commitment
    </Button>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Impact Dashboard"
        description="RippleGuard automatically checks linked Jira due date and status changes. Reopen this dashboard to see the latest results. No alerts are sent."
        actions={state.status === 'success' && active.length === 0 ? null : newButton}
      />

      {state.status === 'loading' ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-hidden="true">
            {RISK_ORDER.map((s) => (
              <Skeleton key={s} className="h-24" />
            ))}
          </div>
          <LoadingState label="Loading commitments" />
        </>
      ) : null}

      {state.status === 'error' ? <ErrorState error={state.error} onRetry={refetch} /> : null}

      {state.status === 'success' ? (
        <>
          <CountTiles counts={counts} selected={filter} onSelect={setFilter} />
          <LiveMessage
            message={
              filter
                ? `Showing ${rows.length} ${RISK_LABELS[filter]} commitments`
                : `Showing ${rows.length} active commitments`
            }
          />

          {active.length === 0 ? (
            <EmptyState
              title="No active commitments to show"
              description="Start with a promise and one Jira issue. Copy the source link, the sentence with the promised date, and the issue key. After you save, you’ll see how the Jira due date compares."
              action={newButton}
            />
          ) : rows.length === 0 ? (
            <EmptyState
              title={`No commitments marked “${filter ? RISK_LABELS[filter] : ''}”`}
              description="Clear the filter to see all active commitments you can access."
              action={
                <Button variant="outline" size="sm" onClick={() => setFilter(null)}>
                  Clear filter
                </Button>
              }
            />
          ) : (
            <CommitmentsTable
              commitments={rows}
              caption={filter ? `${RISK_LABELS[filter]} commitments, sorted by promised date` : 'Active commitments, sorted by promised date'}
            />
          )}
        </>
      ) : null}
    </div>
  )
}
