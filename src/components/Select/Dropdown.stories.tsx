import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Dropdown, type DropdownItem } from './Dropdown'

const routeActions: DropdownItem[] = [
  { id: 'save', label: 'Save route', icon: 'device-floppy' },
  { id: 'share', label: 'Share', icon: 'share' },
  { id: 'copy', label: 'Copy link', icon: 'copy' },
  'divider',
  { id: 'delete', label: 'Delete route', icon: 'trash', danger: true },
]

const meta = {
  title: 'Components/Select/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=99-782',
    },
  },
  decorators: [
    (Story) => (
      // Leaves room for the menu, which opens below the trigger.
      <div style={{ minHeight: 280 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Route options',
    items: routeActions,
    disabled: false,
    align: 'start',
    onAction: fn(),
  },
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'] },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Dropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const Disabled: Story = { args: { disabled: true } }

export const WithDisabledAction: Story = {
  args: {
    defaultOpen: true,
    items: [
      { id: 'save', label: 'Save route', icon: 'device-floppy', meta: 'Already saved', disabled: true },
      ...routeActions.slice(1),
    ],
  },
}

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.dropdown-preview--hover .dropdown__trigger{--dropdown-bg:var(--color-brand-sea-light);--dropdown-fg:var(--color-brand-sea-dark)}' +
  '.dropdown-preview--focus .dropdown__trigger{box-shadow:0 0 2px var(--spacing-3xs) var(--color-brand-sea-accent)}'

export const AllStates: Story = {
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 320px)',
        gap: 32,
        alignItems: 'start',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <style>{previewCss}</style>
      {[
        { name: 'Closed', props: {} },
        { name: 'Hover', props: { className: 'dropdown-preview--hover' } },
        { name: 'Focus', props: { className: 'dropdown-preview--focus' } },
        { name: 'Disabled', props: { disabled: true } },
        { name: 'Open', props: { defaultOpen: true } },
      ].map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
          <Dropdown {...args} {...s.props} />
        </div>
      ))}
    </div>
  ),
}

export const Example: Story = {
  render: function Render(args) {
    const [log, setLog] = useState<string>('No action yet.')
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: 480,
          padding: 16,
          border: '1px solid var(--color-border-default)',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'grid', gap: 4 }}>
          <strong style={{ fontSize: 16 }}>Gdańsk → Hel</strong>
          <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{log}</span>
        </div>
        <Dropdown {...args} align="end" onAction={(id) => setLog(`Last action: ${id}`)} />
      </div>
    )
  },
}
