import { createContext, useContext, type ChangeEvent } from 'react'
import type { RadioStatus } from '../Radio/Radio'

export type RadioGroupContextValue = {
  name: string
  value: string | undefined
  onChange: (value: string, event: ChangeEvent<HTMLInputElement>) => void
  status: RadioStatus
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

export const useRadioGroup = () => useContext(RadioGroupContext)
