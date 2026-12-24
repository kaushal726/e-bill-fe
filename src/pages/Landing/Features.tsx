import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { Device } from '@/components/showcase/Device'
import { PAINT } from '@/styles/paint'
import { Heading, Lead, Reveal } from './parts'
import { PHONE_REPORT, SCREENS } from '@/components/showcase/screens'

const phonePictureOf = (name: (typeof SCREENS)[number]['name']) =>
  SCREENS.find((screen) => screen.name === name)?.phone ?? ''

const FEATURES = [
  {
    title: 'Bills with GST',
    points: ['GST added or included', 'Discount in ₹ or %', 'Download or share as PDF'],
    picture: phonePictureOf('New bill'),
    bg: PAINT.yellow,
  },
  {
    title: 'Stock that counts itself',
    points: ['Goes down when you sell', 'Goes up when you buy', 'Shows what is running low'],
    picture: phonePictureOf('Stock'),
    bg: PAINT.sky,
  },
  {
    title: 'Every due, in one list',
    points: ['Who owes you and how much', 'How many days it is pending', 'What you owe suppliers'],
    picture: phonePictureOf('Dues'),
    bg: PAINT.mint,
  },
  {
    title: 'Staff and salary',
    points: ['Present, half day, absent, leave', 'Salary from attendance', 'Weekly or monthly pay'],
    picture: phonePictureOf('Attendance'),
    bg: PAINT.beige,
  },
  {
    title: 'Know what you earned',
    points: ['Money in and money out', 'Profit on every product', 'Cash, UPI, card and cheque'],
    picture: PHONE_REPORT,
    bg: PAINT.sky,
  },
]

type FeatureCardProps = (typeof FEATURES)[number]

const FeatureCard = ({ title, points, picture, bg }: FeatureCardProps) => (
  <Flex
    direction="column"
    h="full"
    bg={bg}
    color="ink"
    borderRadius={{ base: '28px', lg: '36px' }}
    pt={{ base: '6', lg: '9' }}
    px={{ base: '5', lg: '9' }}
    overflow="hidden"
  >
    <Text
      as="h3"
      fontFamily="display"
      fontWeight="800"
      fontSize={{ base: '28px', lg: '34px' }}
      lineHeight="1.05"
      letterSpacing="-0.025em"
      textWrap="balance"
    >
      {title}
    </Text>
    <Box as="ul" listStyleType="none" mt="4" mb="8">
      {points.map((point) => (
        <Flex as="li" key={point} gap="2.5" py="1" align="baseline" fontWeight="500">
          <Box as="span" transform="translateY(3px)" flexShrink="0">
            <Check size={17} strokeWidth={3} aria-hidden />
          </Box>
          {point}
        </Flex>
      ))}
    </Box>
    <Box mt="auto" h={{ base: '300px', lg: '360px' }} overflow="hidden">
      <Device
        kind="phone"
        pictures={[{ src: picture, alt: `${title}: how it looks on a phone` }]}
        w="full"
        maxW="270px"
        mx="auto"
      />
    </Box>
  </Flex>
)

const WIDE_CARDS = 2

/** Two wide cards and three below them on a computer, a row to swipe on a phone. */
export const Features = () => (
  <Box as="section" id="features" scrollMarginTop="84px" py={{ base: '12', lg: '24' }}>
    <Box px={{ base: '5', lg: '12' }}>
      <Reveal>
        <Heading>What it does for you.</Heading>
        <Lead mt="4" color="ink.soft">
          You make the bill. The stock, the dues and the profit follow by themselves.
        </Lead>
      </Reveal>
    </Box>
    <Grid
      mt={{ base: '7', lg: '12' }}
      gap="2"
      mx={{ base: '-2', md: '0' }}
      px={{ base: '2', md: '0' }}
      overflowX={{ base: 'auto', md: 'visible' }}
      scrollSnapType={{ base: 'x mandatory', md: 'none' }}
      scrollPaddingX="2"
      scrollbarWidth="none"
      gridAutoFlow={{ base: 'column', md: 'row' }}
      gridAutoColumns={{ base: 'min(82vw, 330px)', md: 'auto' }}
      gridTemplateColumns={{ md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' }}
      css={{ '& > *': { scrollSnapAlign: 'start' } }}
    >
      {FEATURES.map((feature, index) => (
        <Box
          key={feature.title}
          gridColumn={{
            md: index === FEATURES.length - 1 ? 'span 2' : undefined,
            lg: index < WIDE_CARDS ? 'span 3' : 'span 2',
          }}
        >
          <FeatureCard {...feature} />
        </Box>
      ))}
    </Grid>
  </Box>
)
