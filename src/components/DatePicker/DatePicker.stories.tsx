import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DatePicker } from './DatePicker'

const today = new Date(2026, 11, 5)

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=178-8684',
    },
  },
  decorators: [
    (Story) => (
      // Leaves room for the calendar, which opens below the field.
      <div style={{ minHeight: 560 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Travel date',
    placeholder: 'Select a date',
    message: 'Your ticket is valid all day.',
    status: 'default',
    required: true,
    disabled: false,
    readOnly: false,
    today,
    min: today,
    calendarNote: '1–4 December are in the past.',
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['default', 'error', 'warning', 'success'] },
    locale: { control: 'inline-radio', options: ['en-GB', 'pl-PL', 'de-DE'] },
    label: { control: 'text' },
    message: { control: 'text' },
    description: { control: 'text' },
    calendarNote: { control: 'text' },
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithValue: Story = {
  args: { defaultValue: new Date(2026, 11, 11) },
}

export const Open: Story = {
  args: { defaultValue: new Date(2026, 11, 11), defaultOpen: true },
}

export const ErrorState: Story = {
  name: 'Error',
  args: { message: 'Choose a travel date to continue.', status: 'error' },
}

export const ReadOnly: Story = {
  args: { defaultValue: new Date(2026, 11, 11), readOnly: true, message: 'Set by your season ticket.' },
}

export const Disabled: Story = {
  args: { defaultValue: new Date(2026, 11, 11), disabled: true },
}

export const Example: Story = {
  render: function Render(args) {
    const [date, setDate] = useState<Date | null>(null)
    const weekend = date !== null && (date.getDay() === 0 || date.getDay() === 6)

    return (
      <form style={{ display: 'grid', gap: 24 }} onSubmit={(e) => e.preventDefault()}>
        <DatePicker
          {...args}
          label="Ferry date"
          name="ferryDate"
          value={date}
          onChange={setDate}
          status={weekend ? 'warning' : date ? 'success' : 'default'}
          message={
            weekend
              ? 'Weekend ferries run every 2 hours.'
              : date
                ? 'Ferries run every 30 minutes.'
                : 'Pick the day you want to travel.'
          }
        />
      </form>
    )
  },
}
