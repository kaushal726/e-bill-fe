import { Grid, Skeleton, Stack } from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import { AddButton } from '@/components/data/AddButton'
import { Panel } from '@/components/data/Panel'
import { ErrorState } from '@/components/data/States'
import { Page } from '@/components/shell/Page'
import { useDashboardStats, type DashboardStats } from '@/hooks/useDashboardStats'
import { useIsPhone } from '@/hooks/useIsPhone'
import { DesktopDashboard } from './DesktopDashboard'
import { PhoneDashboard } from './PhoneDashboard'
import { useDashboardView } from './useDashboardView'

const PAGE_BACKGROUND = 'linear-gradient(180deg, #fffaf5 0%, #f8fafc 36%, #eef2ff 100%)'
const LOADING_TILES = 4

const DashboardLoading = () => (
  <Stack gap={5} aria-label="Loading">
    <Skeleton h="300px" borderRadius="30px" />
    <Grid templateColumns={{ base: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }} gap={4}>
      {Array.from({ length: LOADING_TILES }, (_, index) => (
        <Skeleton key={index} h="120px" borderRadius="26px" />
      ))}
    </Grid>
    <Skeleton h="340px" borderRadius="28px" />
  </Stack>
)

const DashboardContent = ({ data }: { data: DashboardStats }) => {
  const isPhone = useIsPhone()
  const view = useDashboardView(data)
  return isPhone ? <PhoneDashboard view={view} /> : <DesktopDashboard view={view} />
}

const Dashboard = () => {
  const navigate = useNavigate()
  const { data, isLoading, refetch } = useDashboardStats()

  return (
    <Page
      title="Dashboard"
      background={PAGE_BACKGROUND}
      actions={<AddButton desktopOnly label="New bill" onClick={() => navigate('/sales/new')} />}
    >
      {isLoading && <DashboardLoading />}
      {!isLoading && !data && (
        <Panel>
          <ErrorState onRetry={refetch} />
        </Panel>
      )}
      {data && <DashboardContent data={data} />}
    </Page>
  )
}

export default Dashboard
