import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Badge, type BadgeColor, type BadgeProps, type BadgeVariant } from './Badge'

const variants: BadgeVariant[] = ['outline', 'solid', 'ghost']
const colors: BadgeColor[] = ['sea', 'eco', 'neutral', 'success', 'warning', 'danger', 'info']

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11302',
    },
  },
  args: {
    children: 'Bike path',
    variant: 'outline',
    color: 'sea',
    dot: true,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    color: { control: 'inline-radio', options: colors },
    icon: { control: 'select', options: [undefined, 'map-pin', 'map', 'bell', 'info-circle'] },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Outline: Story = {}
export const Solid: Story = { args: { variant: 'solid' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const WithIcon: Story = { args: { icon: 'map-pin', children: 'Sopot' } }
export const Dismissible: Story = { args: { icon: 'map-pin', children: 'Gdańsk', onDismiss: fn() } }
export const Disabled: Story = { args: { disabled: true, onDismiss: fn() } }

const columns: { name: string; props: Partial<BadgeProps> }[] = [
  { name: 'Default', props: {} },
  { name: 'Disabled', props: { disabled: true } },
  { name: 'Dismissible', props: { onDismiss: () => {} } },
  { name: 'Dismissible, disabled', props: { onDismiss: () => {}, disabled: true } },
]

export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 40, fontFamily: 'Inter, system-ui, sans-serif', fontSize: 12 }}>
      {variants.map((variant) => (
        <div
          key={variant}
          style={{
            display: 'grid',
            gridTemplateColumns: 'max-content repeat(4, 160px)',
            gap: '16px 24px',
            alignItems: 'center',
          }}
        >
          <strong style={{ textTransform: 'capitalize', fontSize: 14 }}>{variant}</strong>
          {columns.map((c) => (
            <strong key={c.name}>{c.name}</strong>
          ))}
          {colors.map((color) => (
            <div key={color} style={{ display: 'contents' }}>
              <span style={{ textTransform: 'capitalize' }}>{color}</span>
              {columns.map((c) => (
                <span key={c.name}>
                  <Badge {...args} variant={variant} color={color} {...c.props} />
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Examples: Story = {
  parameters: { layout: 'padded' },
  render: function Render(args) {
    const [filters, setFilters] = useState<{ label: string; color: BadgeColor }[]>([
      { label: 'Tram', color: 'sea' },
      { label: 'Bus', color: 'sea' },
      { label: 'City bike', color: 'eco' },
    ])
    const remove = (label: string) => setFilters((f) => f.filter((x) => x.label !== label))
    const row = { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } as const

    return (
      <div style={{ display: 'grid', gap: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={row}>
          <Badge {...args} color="sea" icon="map-pin">Sopot</Badge>
          <Badge {...args} color="eco" icon="map">Bike path</Badge>
          <Badge {...args} color="success" icon="circle-check">On time</Badge>
          <Badge {...args} color="warning" icon="alert-circle">Delayed</Badge>
          <Badge {...args} color="danger" icon="alert-circle">Cancelled</Badge>
          <Badge {...args} color="info" icon="info-circle">New stop</Badge>
        </div>
        <div style={row}>
          <Badge {...args} color="sea" icon="map-pin" onDismiss={() => {}}>Gdańsk</Badge>
          <Badge {...args} color="eco" icon="map" onDismiss={() => {}}>Bike path</Badge>
          <Badge {...args} color="neutral" icon="bell" onDismiss={() => {}}>Alerts</Badge>
          <Badge {...args} color="info" icon="info-circle" onDismiss={() => {}}>Ferry</Badge>
        </div>
        <div
          style={{
            display: 'grid',
            gap: 12,
            width: 700,
            padding: 16,
            border: '1px solid var(--color-border-default)',
            borderRadius: 8,
            fontSize: 14,
          }}
        >
          <div style={row}>
            <span>Line 148 · Sopot → Gdynia</span>
            <Badge {...args} color="warning" icon="alert-circle">Delayed 6 min</Badge>
          </div>
          <div style={{ ...row, gap: 8 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Active filters</span>
            {filters.map((f) => (
              <Badge key={f.label} {...args} color={f.color} onDismiss={() => remove(f.label)}>
                {f.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** The remove button calls onDismiss and is named after the text. */
export const DismissOnClick: Story = {
  args: { icon: 'map-pin', children: 'Gdańsk', onDismiss: fn() },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remove Gdańsk' }))
    await expect(args.onDismiss).toHaveBeenCalledTimes(1)
  },
}

/** Ghost with a dot, a custom icon node and non-text content gets the generic remove label. */
export const GhostDotWithNodes: Story = {
  args: {
    variant: 'ghost',
    dot: true,
    icon: <span data-testid="badge-icon">★</span>,
    children: <strong>Sopot</strong>,
    onDismiss: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvasElement.querySelector('.badge__dot')).toBeInTheDocument()
    await expect(canvas.getByTestId('badge-icon')).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Remove' })).toBeInTheDocument()
  },
}
