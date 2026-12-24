import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MadeBy } from '@/components/common/MadeBy'
import { Brand } from '@/components/shell/Brand'
import { DevicePair } from '@/components/showcase/DevicePair'
import { PAINT } from '@/styles/paint'
import { GET_APP_LINK } from '@/utils/plans'

type AuthLayoutProps = { title: string; text?: string; children: ReactNode }

const NewShop = () => (
  <Text
    mt="4"
    pt="5"
    borderTopWidth="1px"
    borderColor="line"
    fontWeight="500"
    color="ink.soft"
    textAlign="center"
  >
    New shop?{' '}
    <Text asChild fontWeight="700" color="ink" textDecoration="underline" textUnderlineOffset="4px">
      <a href={GET_APP_LINK} target="_blank" rel="noopener noreferrer">
        Get e-BillX on WhatsApp
      </a>
    </Text>
  </Text>
)

const FormCard = ({ title, text, children }: AuthLayoutProps) => (
  <Box
    w="full"
    maxW="460px"
    mx="auto"
    bg="white"
    borderRadius={{ base: '28px', lg: '32px' }}
    px={{ base: '5', sm: '8', lg: '10' }}
    py={{ base: '7', lg: '10' }}
  >
    <Text
      as="h1"
      fontFamily="display"
      fontWeight="800"
      fontSize={{ base: '34px', lg: '42px' }}
      lineHeight="1.05"
      letterSpacing="-0.03em"
    >
      {title}
    </Text>
    {text && (
      <Text mt="2" fontWeight="500" color="ink.soft" overflowWrap="anywhere">
        {text}
      </Text>
    )}
    <Box mt={{ base: '5', lg: '7' }}>{children}</Box>
    <NewShop />
  </Box>
)

/** One mint page with the form on a white card. Computers also see the app beside it. */
export const AuthLayout = (props: AuthLayoutProps) => (
  <Box minH="100dvh" display="flex" bg="white" p="2">
    <Flex
      direction="column"
      flex="1"
      minW="0"
      gap="6"
      bg={PAINT.mint}
      color="ink"
      borderRadius={{ base: '28px', lg: '36px' }}
      px={{ base: '3', sm: '6', lg: '12' }}
      py={{ base: '4', lg: '8' }}
      overflow="hidden"
    >
      <Flex asChild minH="44px" align="center" alignSelf="flex-start" px={{ base: '2', lg: '0' }}>
        <Link to="/" aria-label="e-BillX home">
          <Brand isOnMint size="lg" />
        </Link>
      </Flex>
      <Grid
        flex="1"
        alignItems="center"
        gap="16"
        templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 460px)' }}
      >
        <DevicePair hideBelow="lg" w="full" maxW="1120px" mx="auto" />
        <FormCard {...props} />
      </Grid>
      <MadeBy />
    </Flex>
  </Box>
)
