import { Stack, Text } from '@chakra-ui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { errorMessage, request } from '@/api/request'
import { AuthField } from '@/components/auth/AuthField'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PillButton } from '@/components/common/PillButton'
import { notify } from '@/components/common/notify'
import { useForm } from '@/hooks/useForm'
import { setAuthenticated } from '@/utils/authSession'
import { clearSubscriptionInactive } from '@/utils/subscriptionAccess'
import { collectErrors, isEmail } from '@/utils/validate'

type LoginValues = { emailId: string; password: string }

const validate = (form: LoginValues) =>
  collectErrors<keyof LoginValues>({
    emailId: !isEmail(form.emailId) && 'Enter a valid email',
    password: !form.password && 'Enter your password',
  })

const Login = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // The page someone wanted before they were asked to log in.
  const from = useLocation().state?.from
  const { values, errors, set, submit } = useForm<LoginValues>(
    { emailId: '', password: '' },
    validate,
  )
  const login = useMutation({
    mutationFn: (body: LoginValues) => request('post', API_ENDPOINTS.AUTH.LOGIN, { body }),
    onSuccess: () => {
      queryClient.clear()
      setAuthenticated(true)
      clearSubscriptionInactive()
      navigate(from ? `${from.pathname}${from.search}` : '/dashboard', { replace: true })
    },
    onError: (error) => notify(errorMessage(error), 'error'),
  })

  return (
    <AuthLayout title="Log in">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit((form) => login.mutate({ ...form, emailId: form.emailId.trim() }))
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
          <AuthField
            type="password"
            label="Password"
            autoComplete="current-password"
            value={values.password}
            error={errors.password}
            onChange={set('password')}
          />
          <PillButton type="submit" h="64px" fontSize="lg" mt="1" loading={login.isPending}>
            Log in
          </PillButton>
          <Text asChild textAlign="center" fontWeight="600" color="ink" py="2">
            <Link to="/forgot-password">Forgot password?</Link>
          </Text>
        </Stack>
      </form>
    </AuthLayout>
  )
}

export default Login
