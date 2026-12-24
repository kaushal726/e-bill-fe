import { Box, Button, Flex, HStack, Stack, Text } from '@chakra-ui/react'
import { Check, LogOut, MessageCircle, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Panel } from '@/components/data/Panel'
import { MadeBy } from '@/components/common/MadeBy'
import { notify } from '@/components/common/notify'
import { Brand } from '@/components/shell/Brand'
import { useLogout } from '@/hooks/useLogout'
import { useProfile } from '@/hooks/useProfile'
import type { Profile } from '@/types/models'
import { formatMoney } from '@/utils/format'
import { isPlanEnded } from '@/utils/subscriptionAccess'
import { describePlan, PLANS, whatsappLink, type Plan } from '@/utils/plans'

const renewLink = (plan: Plan, profile?: Profile) =>
  whatsappLink(
    [
      'Hello e-BillX team, I want to restart my plan.',
      '',
      `Plan: ${describePlan(plan)}`,
      `Shop: ${profile?.shopName ?? ''}`,
      `Name: ${[profile?.firstName, profile?.lastName].filter(Boolean).join(' ')}`,
      `Email: ${profile?.emailId ?? ''}`,
      `ID: ${profile?._id ?? ''}`,
    ].join('\n'),
  )

type PlanOptionProps = { plan: Plan; isPicked: boolean; onPick: () => void }

const PlanOption = ({ plan, isPicked, onPick }: PlanOptionProps) => (
  <HStack
    as="button"
    role="radio"
    aria-checked={isPicked}
    onClick={onPick}
    w="full"
    minH="72px"
    px="4"
    gap="4"
    textAlign="left"
    borderWidth="2px"
    borderRadius="18px"
    borderColor={isPicked ? 'accent' : 'line'}
    bg={isPicked ? 'accent.soft' : 'surface'}
  >
    <Flex
      boxSize="22px"
      align="center"
      justify="center"
      borderRadius="full"
      borderWidth="2px"
      borderColor={isPicked ? 'accent' : 'line.strong'}
      bg={isPicked ? 'accent' : 'surface'}
      color="white"
      flexShrink={0}
    >
      {isPicked && <Check size={13} strokeWidth={3} aria-hidden />}
    </Flex>
    <Box flex="1">
      <Text fontWeight="700">{plan.name}</Text>
      {'note' in plan && (
        <Text fontSize="xs" color="accent.text">
          {plan.note}
        </Text>
      )}
    </Box>
    <Box textAlign="right">
      <Text fontWeight="800" fontSize="lg">
        {formatMoney(plan.price)}
      </Text>
      <Text fontSize="xs" color="ink.muted">
        per {plan.per}
      </Text>
    </Box>
  </HStack>
)

const Subscription = () => {
  const { data: profile, refetch, isFetching } = useProfile()
  const logout = useLogout()
  const [plan, setPlan] = useState<Plan>(PLANS[1])

  // Once the plan is active, the guard around this page opens the shop by itself.
  const checkAgain = async () => {
    const { data, isError } = await refetch()
    if (isError) notify('Could not check your plan. Please try again.', 'error')
    else if (isPlanEnded(data))
      notify('Your plan is not active yet. Please check again soon.', 'info')
  }

  return (
    <Flex
      minH="100dvh"
      direction="column"
      align="center"
      bg="navy"
      px="4"
      py={{ base: '8', md: '14' }}
      gap="8"
    >
      <Box color="white">
        <Brand />
      </Box>
      <Panel w="full" maxW="480px" p={{ base: '5', md: '7' }}>
        <Text as="h1" fontSize="2xl" fontWeight="800" letterSpacing="-0.02em">
          Your plan has ended
        </Text>
        <Text color="ink.muted" mt="1">
          Your data is safe. Pick a plan to open {profile?.shopName || 'your shop'} again.
        </Text>
        <Stack gap="3" mt="5" role="radiogroup" aria-label="Plan">
          {PLANS.map((option) => (
            <PlanOption
              key={option.key}
              plan={option}
              isPicked={option.key === plan.key}
              onPick={() => setPlan(option)}
            />
          ))}
        </Stack>
        <Button asChild w="full" h="50px" mt="5" fontSize="md">
          <a href={renewLink(plan, profile ?? undefined)} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden /> Ask on WhatsApp
          </a>
        </Button>
        <HStack mt="3" justify="space-between">
          <Button variant="ghost" h="44px" loading={isFetching} onClick={checkAgain}>
            <RefreshCw size={16} aria-hidden /> Already renewed
          </Button>
          <Button variant="ghost" h="44px" onClick={logout}>
            <LogOut size={16} aria-hidden /> Log out
          </Button>
        </HStack>
      </Panel>
      <MadeBy
        mt="auto"
        bg="surface"
        borderRadius={{ base: '18px', md: '22px' }}
        px="5"
        fontSize="sm"
      />
    </Flex>
  )
}

export default Subscription
