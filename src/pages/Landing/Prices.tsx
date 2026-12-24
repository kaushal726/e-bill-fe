import { Box, Flex, Grid, SimpleGrid, Text } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { PillButton } from '@/components/common/PillButton'
import { PAINT } from '@/styles/paint'
import { formatMoney } from '@/utils/format'
import { describePlan, type Plan, PLANS, whatsappLink } from '@/utils/plans'
import { Heading, Lead, Panel, Reveal } from './parts'

const INCLUDED = [
  'GST bills as PDF',
  'Products and stock',
  'Customer and supplier dues',
  'Purchases',
  'Split payments and advance',
  'Staff, attendance and salary',
  'Profit and money reports',
  'Bring your lists from Excel',
]

const PlanCard = ({ plan }: { plan: Plan }) => {
  const isBest = 'note' in plan
  return (
    <Flex
      direction={{ base: 'column', md: 'row', lg: 'column' }}
      align={{ base: 'stretch', md: 'center', lg: 'stretch' }}
      justify="space-between"
      gap={{ base: '5', lg: '8' }}
      h="full"
      bg={isBest ? 'navy' : 'white'}
      color={isBest ? 'white' : 'ink'}
      borderRadius="28px"
      p={{ base: '6', lg: '8' }}
    >
      <Box>
        <Flex align="center" justify={{ lg: 'space-between' }} minH="32px" gap="3" wrap="wrap">
          <Text as="h3" fontWeight="600" fontSize="xl">
            {plan.name}
          </Text>
          {isBest && (
            <Text
              bg={PAINT.mint}
              color="ink"
              fontWeight="600"
              fontSize="sm"
              px="3"
              py="1"
              borderRadius="full"
              whiteSpace="nowrap"
            >
              {plan.note}
            </Text>
          )}
        </Flex>
        <Flex align="baseline" gap="2" mt={{ base: '3', lg: '8' }}>
          <Text
            fontFamily="display"
            fontWeight="800"
            fontSize={{ base: '52px', lg: '50px', xl: '68px' }}
            lineHeight="1"
            letterSpacing="-0.04em"
          >
            {formatMoney(plan.price)}
          </Text>
          <Text fontWeight="500" whiteSpace="nowrap">
            a {plan.per}
          </Text>
        </Flex>
      </Box>
      <PillButton
        asChild
        minW="200px"
        {...(isBest && { bg: PAINT.mint, color: 'ink', _hover: { bg: 'white' } })}
      >
        <a
          href={whatsappLink(`Hello, I want e-BillX for my shop. Plan: ${describePlan(plan)}.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Choose {plan.name.toLowerCase()}
        </a>
      </PillButton>
    </Flex>
  )
}

export const Prices = () => (
  <Panel id="prices" bg={PAINT.yellow} color="ink">
    <Reveal>
      <Heading>Every plan has everything.</Heading>
      <Lead mt="4">Pay by the week, the month or the year. You get the full app either way.</Lead>
    </Reveal>
    <Grid
      mt={{ base: '7', lg: '12' }}
      gap="3"
      templateColumns={{ base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' }}
    >
      {PLANS.map((plan) => (
        <PlanCard key={plan.key} plan={plan} />
      ))}
    </Grid>
    <Box mt={{ base: '8', lg: '12' }}>
      <Text fontWeight="700" fontSize="lg">
        In every plan
      </Text>
      <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, sm: 2, lg: 4 }} mt="3" gapX="6">
        {INCLUDED.map((item) => (
          <Flex as="li" key={item} align="center" gap="2.5" py="1.5" fontWeight="500">
            <Check size={18} strokeWidth={3} aria-hidden />
            {item}
          </Flex>
        ))}
      </SimpleGrid>
    </Box>
  </Panel>
)
