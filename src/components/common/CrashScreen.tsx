import { Button, Center } from '@chakra-ui/react'
import { TriangleAlert } from 'lucide-react'
import { Component, type ReactNode } from 'react'
import { Panel } from '@/components/data/Panel'
import { EmptyState } from '@/components/data/States'

export const CrashScreen = () => (
  <Center minH="100dvh" p="4" bg="canvas">
    <Panel w="full" maxW="440px">
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        text="Your saved data is safe. Open the page again to carry on."
        action={
          <Button h="44px" onClick={() => window.location.reload()}>
            Open again
          </Button>
        }
      />
    </Panel>
  </Center>
)

/** Last safety net: shows a message in place of a blank page. */
export class CrashBoundary extends Component<{ children: ReactNode }, { hasCrashed: boolean }> {
  state = { hasCrashed: false }

  static getDerivedStateFromError() {
    return { hasCrashed: true }
  }

  render() {
    return this.state.hasCrashed ? <CrashScreen /> : this.props.children
  }
}
