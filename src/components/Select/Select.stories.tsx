import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select, type SelectOption, type SelectProps } from './Select'

const stops: SelectOption[] = [
  { value: 'gdansk-wrzeszcz', label: 'Gdańsk Wrzeszcz', meta: 'SKM · 8 min' },
  { value: 'sopot', label: 'Sopot', meta: 'SKM · 17 min' },
  { value: 'gdynia-orlowo', label: 'Gdynia Orłowo', meta: 'SKM · 32 min' },
  { value: 'hel', label: 'Hel', meta: 'Ferry · summer only', disabled: true },
]

const meta = {
  title: 'Components/Select/Select',
  component: Select,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=98-737',
    },
  },
  decorators: [
    (Story) => (
      // Leaves room for the list, which opens below the field.
      <div style={{ minHeight: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Destination',
    options: stops.map((o) => ({ ...o, meta: undefined })),
    placeholder: 'Choose a stop',
    message: 'We use it to plan your route.',
    status: 'default',
    required: true,
    disabled: false,
    readOnly: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['default', 'error', 'warning', 'success'] },
    label: { control: 'text' },
    message: { control: 'text' },
    description: { control: 'text' },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithValue: Story = { args: { defaultValue: 'sopot' } }

export const Open: Story = { args: { defaultValue: 'sopot', defaultOpen: true } }

export const WithMeta: Story = {
  name: 'Options with meta',
  args: { options: stops, defaultValue: 'sopot', defaultOpen: true },
}

export const ErrorState: Story = {
  name: 'Error',
  args: { status: 'error', message: 'Choose a destination to continue.' },
}

export const Warning: Story = {
  args: {
    status: 'warning',
    options: stops.map((o) => ({ ...o, disabled: false, meta: undefined })),
    defaultValue: 'hel',
    message: 'The ferry to Hel runs in summer only.',
  },
}

export const Success: Story = {
  args: { status: 'success', defaultValue: 'sopot', message: 'Direct SKM connection available.' },
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'sopot', message: 'Set by your season ticket.' },
}

export const Disabled: Story = { args: { disabled: true, defaultValue: 'sopot' } }

const states: { name: string; props: Partial<SelectProps>; className?: string }[] = [
  { name: 'Empty', props: {} },
  { name: 'Default', props: { defaultValue: 'sopot' } },
  { name: 'Hover', props: { defaultValue: 'sopot' }, className: 'select-preview--hover' },
  { name: 'Focus', props: { defaultValue: 'sopot' }, className: 'select-preview--focus' },
  { name: 'Read only', props: { defaultValue: 'sopot', readOnly: true, message: 'Set by your season ticket.' } },
  { name: 'Error', props: { status: 'error', message: 'Choose a destination to continue.' } },
  {
    name: 'Warning',
    props: {
      status: 'warning',
      options: [...stops.slice(0, 3), { value: 'hel', label: 'Hel' }],
      defaultValue: 'hel',
      message: 'The ferry to Hel runs in summer only.',
    },
  },
  { name: 'Success', props: { status: 'success', defaultValue: 'sopot', message: 'Direct SKM connection available.' } },
  { name: 'Disabled', props: { disabled: true, defaultValue: 'sopot' } },
]

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.select-preview--hover .form-field__field{--form-field-bg:var(--color-bg-surface);--form-field-border:var(--color-brand-sea-dark)}' +
  '.select-preview--focus .form-field__field{box-shadow:0 0 2px var(--spacing-3xs) var(--color-brand-sea-accent)}'

export const AllStates: Story = {
  decorators: [(Story) => <Story />],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 328px)',
        gap: '32px',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <style>{previewCss}</style>
      {states.map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
          <Select {...args} {...s.props} className={s.className} />
        </div>
      ))}
    </div>
  ),
}

export const Example: Story = {
  render: function Render(args) {
    const [stop, setStop] = useState<string | null>(null)
    const option = stops.find((s) => s.value === stop)

    return (
      <form style={{ display: 'grid', gap: 24 }} onSubmit={(e) => e.preventDefault()}>
        <Select
          {...args}
          name="destination"
          options={stops}
          value={stop}
          onChange={(v) => setStop(v)}
          status={stop ? 'success' : 'default'}
          message={option ? `Travel time: ${option.meta}.` : 'We use it to plan your route.'}
        />
      </form>
    )
  },
}
