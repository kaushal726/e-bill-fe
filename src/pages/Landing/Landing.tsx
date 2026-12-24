import { Box, Button, Center, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { Boxes, CalendarCheck, HandCoins, MessageCircle, ReceiptIndianRupee } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '@/components/shell/Brand'
import { NAVY_BACKGROUND } from '@/components/shell/navyBackground'
import { formatMoney } from '@/utils/format'
import { PLANS, whatsappLink } from '@/utils/plans'
import { SampleBill } from './SampleBill'

const FEATURES = [
  { icon: ReceiptIndianRupee, title: 'Bills', text: 'With GST, shared on WhatsApp' },
  { icon: HandCoins, title: 'Dues', text: 'Who owes you, and for how long' },
  { icon: Boxes, title: 'Stock', text: 'Goes up and down by itself' },
  { icon: CalendarCheck, title: 'Staff', text: 'Attendance and salary' },
]
const ASK_LINK = whatsappLink('Hello, I want e-BillX for my shop.')

const LoginButton = () => (
  <Button asChild h="52px" px="7" fontSize="md" bg="warm" _hover={{ bg: 'warm' }}>
    <Link to="/login">Log in</Link>
  </Button>
)

const AskButton = ({ label }: { label: string }) => (
  <Button asChild h="52px" px="6" fontSize="md" variant="outline">
    <a href={ASK_LINK} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={18} aria-hidden /> {label}
    </a>
  </Button>
)

const Hero = () => (
  <Box bg={NAVY_BACKGROUND} color="white" px={{ base: '5', lg: '14' }}>
    <Box maxW="1200px" mx="auto" py={{ base: '6', lg: '9' }}>
      <Brand />
      <Flex
        direction={{ base: 'column', lg: 'row' }}
        align="center"
        gap={{ base: '9', lg: '16' }}
        pt={{ base: '9', lg: '16' }}
        pb={{ base: '4', lg: '16' }}
      >
        <Box flex="1.2" w="full">
          <Text
            as="h1"
            fontSize={{ base: '3xl', lg: '6xl' }}
            fontWeight="800"
            lineHeight="1.08"
            letterSpacing="-0.035em"
          >
            Your shop&apos;s bills, stock and dues.
          </Text>
          <HStack gap="3" mt="9" hideBelow="lg">
            <LoginButton />
            <AskButton label="Get it for your shop" />
          </HStack>
        </Box>
        <Flex flex="1" w="full" justify="center">
          <SampleBill />
        </Flex>
      </Flex>
    </Box>
  </Box>
)

/** Desktop: four tiles in a row. */
const FeatureTiles = () => (
  <SimpleGrid columns={4} gap="4" hideBelow="lg">
    {FEATURES.map(({ icon: Icon, title, text }) => (
      <Box key={title} bg="surface" borderRadius="22px" p="6">
        <Center boxSize="48px" borderRadius="16px" bg="accent.soft" color="accent.text">
          <Icon size={22} aria-hidden />
        </Center>
        <Text mt="5" fontSize="xl" fontWeight="700">
          {title}
        </Text>
        <Text color="ink.muted">{text}</Text>
      </Box>
    ))}
  </SimpleGrid>
)

/** Phone: one card with rows. */
const FeatureRows = () => (
  <Stack gap="0" bg="surface" borderRadius="22px" px="5" hideFrom="lg">
    {FEATURES.map(({ icon: Icon, title, text }, index) => (
      <HStack key={title} py="4" gap="4" borderTopWidth={index ? '1px' : '0'} borderColor="line">
        <Center boxSize="44px" borderRadius="15px" bg="accent.soft" color="accent.text">
          <Icon size={20} aria-hidden />
        </Center>
        <Box>
          <Text fontWeight="700">{title}</Text>
          <Text fontSize="sm" color="ink.muted">
            {text}
          </Text>
        </Box>
      </HStack>
    ))}
  </Stack>
)

const Prices = () => (
  <Flex
    direction={{ base: 'column', lg: 'row' }}
    bg="surface"
    borderRadius="22px"
    px={{ base: '5', lg: '8' }}
    py={{ base: '2', lg: '7' }}
    align={{ lg: 'center' }}
  >
    <Text flex="1" fontSize="xl" fontWeight="700" py={{ base: '4', lg: '0' }}>
      Price
    </Text>
    {PLANS.map(({ key, name, price, per }) => (
      <Flex
        key={key}
        flex="1"
        direction={{ base: 'row', lg: 'column' }}
        justify="space-between"
        align={{ base: 'center', lg: 'flex-start' }}
        py={{ base: '4', lg: '0' }}
        borderTopWidth={{ base: '1px', lg: '0' }}
        borderColor="line"
      >
        <Text color="ink.muted">{name}</Text>
        <Text fontSize={{ base: 'lg', lg: '2xl' }} fontWeight="800">
          {formatMoney(price)}
          <Text as="span" fontSize="sm" fontWeight="500" color="ink.muted">
            {' '}
            per {per}
          </Text>
        </Text>
      </Flex>
    ))}
  </Flex>
)

const Landing = () => (
  <Box minH="100dvh" bg="canvas" pb={{ base: '28', lg: '16' }}>
    <Hero />
    <Box px={{ base: '4', lg: '14' }} pt={{ base: '5', lg: '10' }}>
      <Stack maxW="1200px" mx="auto" gap="4">
        <FeatureTiles />
        <FeatureRows />
        <Prices />
      </Stack>
    </Box>
    <HStack
      hideFrom="lg"
      position="fixed"
      insetX="0"
      bottom="0"
      gap="2"
      px="4"
      pt="3"
      pb="calc(12px + env(safe-area-inset-bottom))"
      bg="surface"
      borderTopWidth="1px"
      borderColor="line"
      css={{ '& > *': { flex: 1, paddingInline: '8px' } }}
    >
      <AskButton label="Get it" />
      <LoginButton />
    </HStack>
  </Box>
)

export default Landing
