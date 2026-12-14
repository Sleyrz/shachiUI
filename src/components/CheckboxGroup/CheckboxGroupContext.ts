import { createContext, useContext, type ChangeEvent } from 'react'
import type { CheckboxStatus } from '../Checkbox/Checkbox'

export type CheckboxGroupContextValue = {
  name: string
  value: string[]
  onToggle: (value: string, checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  status: CheckboxStatus
  disabled?: boolean
  readOnly?: boolean
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)

export const useCheckboxGroup = () => useContext(CheckboxGroupContext)
