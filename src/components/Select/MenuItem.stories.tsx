import type { Meta, StoryObj } from '@storybook/react-vite'
import { MenuItem, type MenuItemProps } from './MenuItem'

const meta = {
  title: 'Components/Select/MenuItem',
  component: MenuItem,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=97-654',
    },
  },
  args: {
    label: 'Option',
    selected: false,
    active: false,
    disabled: false,
    danger: false,
  },
  argTypes: {
    icon: { control: 'select', options: [undefined, 'map-pin', 'share', 'copy', 'trash'] },
    meta: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MenuItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithMeta: Story = { args: { meta: 'Tram · 12 min', icon: 'map-pin' } }
export const Selected: Story = { args: { selected: true } }
export const Danger: Story = { args: { danger: true, icon: 'trash', label: 'Delete route' } }

const states: { name: string; props: Partial<MenuItemProps> }[] = [
  { name: 'Default', props: {} },
  { name: 'Hover', props: { className: 'menu-item-preview--hover' } },
  { name: 'Focus', props: { active: true } },
  { name: 'Selected', props: { selected: true } },
  { name: 'Disabled', props: { disabled: true } },
  { name: 'Danger', props: { danger: true } },
]

/** Hover is pinned with an inline override, so every state shows at once. */
const previewCss =
  '.menu-item-preview--hover{--menu-item-bg:var(--color-brand-neutral-200);--menu-item-meta:var(--color-brand-neutral-800)}'

export const AllStates: Story = {
  decorators: [(Story) => <Story />],
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 240px)', gap: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{previewCss}</style>
      {states.map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
          <MenuItem {...args} {...s.props} />
          <MenuItem {...args} {...s.props} icon="map-pin" meta="Tram · 12 min" />
        </div>
      ))}
    </div>
  ),
}
