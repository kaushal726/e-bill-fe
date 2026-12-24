import { useState } from 'react'
import { hasErrors, type Errors } from '@/utils/validate'

/** Small form state: values, errors shown after the first submit, and one setter per field. */
export const useForm = <T extends object>(
  initial: T,
  validate: (values: T) => Errors<Extract<keyof T, string>>,
) => {
  const [values, setValues] = useState(initial)
  const [isSubmitted, setSubmitted] = useState(false)
  const errors = isSubmitted ? validate(values) : {}

  return {
    values,
    errors: errors as Errors<Extract<keyof T, string>>,
    setValues,
    set:
      <K extends keyof T>(key: K) =>
      (value: T[K]) =>
        setValues((current) => ({ ...current, [key]: value })),
    /** Runs the save only when everything is valid. */
    submit: (save: (values: T) => void) => {
      setSubmitted(true)
      if (!hasErrors(validate(values))) save(values)
    },
  }
}
