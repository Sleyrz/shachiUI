import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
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

/* ---------- Interaction tests ---------- */

const triggerOf = (root: HTMLElement) => within(root).getByRole('button', { name: /Travel date/ })

const day = (root: HTMLElement, iso: string) => {
  const button = root.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)
  if (!button) throw new Error(`No day ${iso} in the calendar`)
  return button
}

/** A click opens the calendar on today; picking a day fills the field and closes it. */
export const PicksDateWithMouse: Story = {
  args: { name: 'travel-date' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)

    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', canvas.getByRole('dialog').id)
    await waitFor(() => expect(day(canvasElement, '2026-12-05')).toHaveFocus())

    await userEvent.click(day(canvasElement, '2026-12-11'))
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 11))
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveTextContent('11 December 2026')
    await expect(canvasElement.querySelector('input[name="travel-date"]')).toHaveValue('2026-12-11')

    // A second click on the trigger closes an open calendar.
    await userEvent.click(trigger)
    await userEvent.click(trigger)
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  },
}

/** ArrowDown opens, the arrows move, Enter picks, Esc closes and returns focus. */
export const KeyboardFlow: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)
    trigger.focus()

    // Other keys on the trigger do nothing.
    await userEvent.keyboard('{ArrowUp}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(day(canvasElement, '2026-12-05')).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(day(canvasElement, '2026-12-06')).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 6))
    await expect(trigger).toHaveFocus()

    // Opens again on the chosen day.
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(day(canvasElement, '2026-12-06')).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    await expect(trigger).toHaveFocus()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
  },
}

/** Today picks today; Clear empties the field. */
export const TodayAndClear: Story = {
  args: { defaultValue: new Date(2026, 11, 11), locale: 'pl-PL', todayLabel: 'Dzisiaj', clearLabel: 'Wyczyść' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Dzisiaj' }))
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 5))
    await expect(trigger).toHaveTextContent('5 grudnia 2026')

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Wyczyść' }))
    await expect(args.onChange).toHaveBeenLastCalledWith(null)
    await expect(trigger).toHaveTextContent('Select a date')
  },
}

/** Unavailable days do nothing; a press outside closes the calendar. */
export const UnavailableAndOutsideClick: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(triggerOf(canvasElement))

    await userEvent.click(day(canvasElement, '2026-12-03'))
    await expect(args.onChange).not.toHaveBeenCalled()
    await expect(canvas.getByRole('dialog')).toBeInTheDocument()

    await userEvent.click(document.body)
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  },
}

/** Read-only never opens, by click or key. */
export const ReadOnlyDoesNotOpen: Story = {
  args: { readOnly: true, defaultValue: new Date(2026, 11, 11), defaultOpen: true },
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toHaveAttribute('aria-readonly', 'true')
  },
}

/** Controlled: the pick is reported, the field shows `value`, formatted by `formatDate`. */
export const ControlledWithFormat: Story = {
  args: {
    value: new Date(2026, 11, 11),
    formatDate: (d: Date) => `Day ${d.getDate()}`,
  },
  play: async ({ args, canvasElement }) => {
    const trigger = triggerOf(canvasElement)
    await expect(trigger).toHaveTextContent('Day 11')
    await userEvent.click(trigger)
    await userEvent.click(day(canvasElement, '2026-12-12'))
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 12))
    await expect(trigger).toHaveTextContent('Day 11')
  },
}
