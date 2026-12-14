import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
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
