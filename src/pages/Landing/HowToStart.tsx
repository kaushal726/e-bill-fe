import { Box, Grid, Text } from '@chakra-ui/react'
import { Heading, Reveal } from './parts'

const STEPS = [
  { title: 'Message us', text: 'Tell us your shop name on WhatsApp and pick a plan.' },
  { title: 'Get your login', text: 'We open your account and send you the login.' },
  { title: 'Start billing', text: 'Add your products, or bring the list from Excel.' },
]

export const HowToStart = () => (
  <Box as="section" px={{ base: '5', lg: '12' }} py={{ base: '12', lg: '24' }}>
    <Reveal>
      <Heading>Start in three steps.</Heading>
    </Reveal>
    <Grid
      as="ol"
      listStyleType="none"
      mt={{ base: '6', lg: '12' }}
      columnGap="10"
      templateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }}
    >
      {STEPS.map(({ title, text }, index) => (
        <Box
          as="li"
          key={title}
          borderTopWidth="3px"
          borderColor="ink"
          pt="5"
          pb={{ base: '8', md: '0' }}
        >
          <Text
            as="h3"
            fontFamily="display"
            fontWeight="800"
            fontSize={{ base: '26px', lg: '32px' }}
            letterSpacing="-0.02em"
          >
            {index + 1}. {title}
          </Text>
          <Text mt="2" fontSize="lg" color="ink.soft" maxW="32ch" textWrap="pretty">
            {text}
          </Text>
        </Box>
      ))}
    </Grid>
  </Box>
)
