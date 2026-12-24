import { Flex, type FlexProps, Link, Text } from '@chakra-ui/react'
import { Instagram } from 'lucide-react'
import { MAKER } from '@/utils/maker'
import { AxiomMark } from './AxiomMark'

const InstagramLink = ({ iconSize }: { iconSize: number }) => (
  <Link
    href={MAKER.instagram.url}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`${MAKER.name} on Instagram`}
    color="inherit"
    fontWeight="600"
    minH="44px"
    gap="2"
  >
    <Instagram size={iconSize} aria-hidden />
    {MAKER.instagram.handle}
  </Link>
)

/** The maker's mark, name and Instagram page in one line, for the pages seen before logging in. */
export const MadeBy = (props: FlexProps) => (
  <Flex align="center" justify="center" wrap="wrap" columnGap="5" color="ink" {...props}>
    <Flex align="center" gap="2.5" minH="44px">
      <AxiomMark h="24px" w="auto" flexShrink="0" />
      <Text fontWeight="600">Made by {MAKER.name}</Text>
    </Flex>
    <InstagramLink iconSize={20} />
  </Flex>
)

/** The quiet, stacked version at the end of every page inside the app, the same as in GymDesk. */
export const MadeByFoot = (props: FlexProps) => (
  <Flex as="footer" direction="column" align="center" pt="6" color="ink.soft" {...props}>
    <AxiomMark w="48px" h="39px" />
    <Text mt="2" fontSize="11px" fontWeight="500" letterSpacing="0.02em" color="ink.muted">
      Crafted with care by{' '}
      <Text as="strong" fontWeight="700" letterSpacing="0.04em">
        {MAKER.name}
      </Text>
    </Text>
    <Flex fontSize="sm">
      <InstagramLink iconSize={18} />
    </Flex>
  </Flex>
)
