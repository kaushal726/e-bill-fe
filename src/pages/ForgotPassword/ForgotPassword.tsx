import { Button, HStack, Stack, Text } from '@chakra-ui/react'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { errorMessage, request } from '@/api/request'
import { AuthField } from '@/components/auth/AuthField'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PillButton } from '@/components/common/PillButton'
import { notify } from '@/components/common/notify'
import { useForm } from '@/hooks/useForm'
import { collectErrors, isEmail } from '@/utils/validate'

const MIN_PASSWORD_LENGTH = 8

type ResetValues = { otp: string; password: string; confirmPassword: string }

const validateReset = (form: ResetValues) =>
  collectErrors<keyof ResetValues>({
    otp: !/^\d{6}$/.test(form.otp.trim()) && 'Enter the 6 digit code',
    password:
      form.password.length < MIN_PASSWORD_LENGTH &&
      `Use at least ${MIN_PASSWORD_LENGTH} characters`,
    confirmPassword: form.password !== form.confirmPassword && 'Passwords do not match',
  })

const showError = (error: unknown) => notify(errorMessage(error), 'error')

const useSendCode = (onSent: () => void) =>
  useMutation({
    mutationFn: (emailId: string) =>
      request('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD_REQUEST, { body: { emailId } }),
    onSuccess: () => {
      notify('Check your email for the code.', 'success')
      onSent()
    },
    onError: showError,
  })

const EmailStep = ({ onSent }: { onSent: (emailId: string) => void }) => {
  const { values, errors, set, submit } = useForm({ emailId: '' }, ({ emailId }) =>
    collectErrors<'emailId'>({ emailId: !isEmail(emailId) && 'Enter a valid email' }),
  )
  const emailId = values.emailId.trim()
  const send = useSendCode(() => onSent(emailId))

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit(() => send.mutate(emailId))
      }}
    >
      <Stack gap="3">
        <AuthField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.emailId}
          error={errors.emailId}
          onChange={set('emailId')}
        />
        <PillButton type="submit" h="64px" fontSize="lg" mt="1" loading={send.isPending}>
          Send code
        </PillButton>
      </Stack>
    </form>
  )
}

const ResetStep = ({ emailId, onChangeEmail }: { emailId: string; onChangeEmail: () => void }) => {
  const navigate = useNavigate()
  const { values, errors, set, submit } = useForm<ResetValues>(
    { otp: '', password: '', confirmPassword: '' },
    validateReset,
  )
  const resend = useSendCode(() => undefined)
  const reset = useMutation({
    mutationFn: ({ otp, password }: ResetValues) =>
      request('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD_RESET, {
        body: { emailId, otp: otp.trim(), password },
      }),
    onSuccess: () => {
      notify('Password changed. Log in with the new one.', 'success')
      navigate('/login')
    },
    onError: showError,
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit((form) => reset.mutate(form))
      }}
    >
      <Stack gap="3">
        <AuthField
          label="6 digit code"
          maxLength={6}
          autoComplete="one-time-code"
          value={values.otp}
          error={errors.otp}
          onChange={set('otp')}
        />
        <AuthField
          type="password"
          label="New password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          onChange={set('password')}
        />
        <AuthField
          type="password"
          label="New password again"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          onChange={set('confirmPassword')}
        />
        <PillButton type="submit" h="64px" fontSize="lg" mt="1" loading={reset.isPending}>
          Change password
        </PillButton>
        <HStack justify="space-between">
          <Button variant="ghost" h="44px" onClick={onChangeEmail}>
            Change email
          </Button>
          <Button
            variant="ghost"
            h="44px"
            loading={resend.isPending}
            onClick={() => resend.mutate(emailId)}
          >
            Send again
          </Button>
        </HStack>
      </Stack>
    </form>
  )
}

const ForgotPassword = () => {
  const [sentTo, setSentTo] = useState('')
  return (
    <AuthLayout
      title={sentTo ? 'Enter the code' : 'Forgot password?'}
      text={
        sentTo
          ? `If ${sentTo} is registered, the code is in your email.`
          : 'We will email you a code.'
      }
    >
      {sentTo ? (
        <ResetStep emailId={sentTo} onChangeEmail={() => setSentTo('')} />
      ) : (
        <EmailStep onSent={setSentTo} />
      )}
      <Text asChild display="block" textAlign="center" fontWeight="600" color="ink" py="2" mt="2">
        <Link to="/login">Back to log in</Link>
      </Text>
    </AuthLayout>
  )
}

export default ForgotPassword
