import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Calendar } from './Calendar'

// Fixed dates so the stories match the Figma frame (December 2026, today = 5th).
const today = new Date(2026, 11, 5)

const meta = {
  title: 'Components/DatePicker/Calendar',
  component: Calendar,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=108-1343',
    },
  },
  args: {
    today,
    value: new Date(2026, 11, 11),
    min: new Date(2026, 11, 5),
    note: '1–4 December are in the past.',
    showActions: true,
    locale: 'en-GB',
    onChange: fn(),
  },
  argTypes: {
    locale: { control: 'inline-radio', options: ['en-GB', 'pl-PL', 'de-DE'] },
    note: { control: 'text' },
  },
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Date | null>(args.value ?? null)
    return <Calendar {...args} value={value} onChange={setValue} />
  },
}

export const WithoutFooter: Story = {
  args: { showActions: false, note: undefined },
}

export const Weekends: Story = {
  name: 'Weekends unavailable',
  args: {
    min: undefined,
    value: null,
    isDateUnavailable: (d: Date) => d.getDay() === 0 || d.getDay() === 6,
    note: 'Ferries do not run at weekends.',
  },
}

export const Polish: Story = {
  args: { locale: 'pl-PL', clearLabel: 'Wyczyść', todayLabel: 'Dzisiaj', note: '1–4 grudnia już minęły.' },
}

const dayStates = [
  { name: 'Default', className: '' },
  { name: 'Hover', className: 'calendar-preview--hover' },
  { name: 'Focus', className: 'calendar-preview--focus' },
  { name: 'Today', className: 'calendar__day--today' },
  { name: 'Selected', className: 'calendar__day--selected' },
  { name: 'Unavailable', className: 'calendar__day--unavailable' },
  { name: 'Outside month', className: 'calendar__day--outside' },
]

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.calendar-preview--hover{--day-bg:var(--color-brand-neutral-200)}' +
  '.calendar-preview--focus .calendar__day-surface{box-shadow:inset 0 0 0 2px var(--color-brand-sea-dark)}'

export const DayCellStates: Story = {
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=107-1380',
    },
  },
  render: () => (
    <div style={{ display: 'flex', gap: 16, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{previewCss}</style>
      {dayStates.map((s) => (
        <div key={s.name} style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
          <button
            type="button"
            tabIndex={-1}
            className={['calendar__day', s.className].filter(Boolean).join(' ')}
            aria-disabled={s.name === 'Unavailable' || undefined}
          >
            <span className="calendar__day-surface">17</span>
          </button>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

const day = (root: HTMLElement, iso: string) => {
  const button = root.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)
  if (!button) throw new Error(`No day ${iso} in the grid`)
  return button
}

const expectFocusedDay = async (root: HTMLElement, iso: string) => {
  await waitFor(() => expect(day(root, iso)).toHaveFocus())
  await expect(day(root, iso)).toHaveAttribute('tabindex', '0')
}

/** Arrows move by day and week, Home/End to the week's ends, PageUp/PageDown by month (Shift: year). */
export const KeyboardGridNavigation: Story = {
  args: { autoFocus: true, min: undefined, onEscape: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    // autoFocus puts focus on the selected day.
    await expectFocusedDay(canvasElement, '2026-12-11')

    await userEvent.keyboard('{ArrowRight}')
    await expectFocusedDay(canvasElement, '2026-12-12')
    await userEvent.keyboard('{ArrowLeft}')
    await expectFocusedDay(canvasElement, '2026-12-11')
    await userEvent.keyboard('{ArrowDown}')
    await expectFocusedDay(canvasElement, '2026-12-18')
    await userEvent.keyboard('{ArrowUp}')
    await expectFocusedDay(canvasElement, '2026-12-11')
    // Weeks start on Monday.
    await userEvent.keyboard('{Home}')
    await expectFocusedDay(canvasElement, '2026-12-07')
    await userEvent.keyboard('{End}')
    await expectFocusedDay(canvasElement, '2026-12-13')

    await userEvent.keyboard('{PageDown}')
    await expectFocusedDay(canvasElement, '2027-01-13')
    await expect(canvas.getByRole('heading')).toHaveTextContent('January 2027')
    await userEvent.keyboard('{PageUp}')
    await expectFocusedDay(canvasElement, '2026-12-13')
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}')
    await expectFocusedDay(canvasElement, '2027-12-13')
    await expect(canvas.getByRole('heading')).toHaveTextContent('December 2027')
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
    await expectFocusedDay(canvasElement, '2026-12-13')

    // Other keys are left alone.
    await userEvent.keyboard('a')
    await expectFocusedDay(canvasElement, '2026-12-13')

    // Moving past the end of the month turns the page.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    await expectFocusedDay(canvasElement, '2027-01-03')
    await expect(canvas.getByRole('heading')).toHaveTextContent('January 2027')

    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2027, 0, 3))

    await userEvent.keyboard('{Escape}')
    await expect(args.onEscape).toHaveBeenCalledTimes(1)
  },
}

/** Adding a month to 31 January clamps to the last day of February. */
export const PageDownClampsDay: Story = {
  args: { autoFocus: true, value: new Date(2027, 0, 31), min: undefined, onKeyDown: fn() },
  play: async ({ args, canvasElement }) => {
    await expectFocusedDay(canvasElement, '2027-01-31')
    await userEvent.keyboard('{PageDown}')
    await expectFocusedDay(canvasElement, '2027-02-28')
    await expect(within(canvasElement).getByRole('heading')).toHaveTextContent('February 2027')
    await expect(args.onKeyDown).toHaveBeenCalled()
    // Without onEscape, Esc does nothing.
    await userEvent.keyboard('{Escape}')
    await expectFocusedDay(canvasElement, '2027-02-28')
  },
}

/** The arrow buttons change the month. */
export const MonthButtons: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole('heading')
    await expect(heading).toHaveTextContent('December 2026')

    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }))
    await expect(heading).toHaveTextContent('January 2027')
    // The tab stop follows into the new month.
    await expect(day(canvasElement, '2027-01-11')).toHaveAttribute('tabindex', '0')

    await userEvent.click(canvas.getByRole('button', { name: 'Previous month' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Previous month' }))
    await expect(heading).toHaveTextContent('November 2026')
    await expect(canvas.getByRole('grid')).toHaveAccessibleName('November 2026')
  },
}

/** Clicks pick days, also from the next month; unavailable days are skipped. Today and Clear work. */
export const SelectsDates: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)

    await userEvent.click(day(canvasElement, '2026-12-20'))
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 20))

    // Before `min`: shown as unavailable and cannot be picked.
    const past = day(canvasElement, '2026-12-03')
    await expect(past).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(past)
    await expect(args.onChange).toHaveBeenCalledTimes(1)

    // A day of the next month, shown at the end of the grid, turns the page.
    await userEvent.click(day(canvasElement, '2027-01-02'))
    await expect(args.onChange).toHaveBeenLastCalledWith(new Date(2027, 0, 2))
    await expect(canvas.getByRole('heading')).toHaveTextContent('January 2027')

    await userEvent.click(canvas.getByRole('button', { name: 'Today' }))
    await expect(args.onChange).toHaveBeenLastCalledWith(new Date(2026, 11, 5))
    await expect(canvas.getByRole('heading')).toHaveTextContent('December 2026')

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    await expect(args.onChange).toHaveBeenLastCalledWith(null)
  },
}

/** When today is unavailable the Today button is disabled. Weekend days cannot be picked. */
export const TodayUnavailable: Story = {
  args: Weekends.args,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Today' })).toBeDisabled()
    await userEvent.click(day(canvasElement, '2026-12-06'))
    await expect(args.onChange).not.toHaveBeenCalled()
    await userEvent.click(day(canvasElement, '2026-12-07'))
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 11, 7))
  },
}

/** `max` blocks later days; with no value or today in view the first of the month is the tab stop. */
export const MaxAndTabStop: Story = {
  args: { value: null, min: undefined, max: new Date(2026, 11, 20), defaultMonth: new Date(2027, 1, 1) },
  play: async ({ args, canvasElement }) => {
    await expect(day(canvasElement, '2027-02-01')).toHaveAttribute('tabindex', '0')
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Previous month' }))
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Previous month' }))
    await expect(day(canvasElement, '2026-12-21')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(day(canvasElement, '2026-12-21'))
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}
