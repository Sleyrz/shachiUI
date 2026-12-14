import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Icon, type IconSize } from './Icon'
import { iconCategories, type IconName } from './icons'

const allIcons = Object.values(iconCategories).flat() as IconName[]
const sizes: IconSize[] = ['large', 'medium', 'small']

const meta = {
  title: 'Foundations/Icons',
  component: Icon,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11572',
    },
  },
  args: {
    name: 'home-2',
    size: 'large',
    color: '#0d1b1e',
  },
  argTypes: {
    name: { control: 'select', options: allIcons },
    size: { control: 'inline-radio', options: sizes },
    color: { control: 'color' },
  },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  parameters: { layout: 'centered' },
}

export const Gallery: Story = {
  args: { size: 'large' },
  argTypes: { name: { control: false } },
  render: ({ size, color }) => (
    <div style={{ display: 'grid', gap: 32, fontFamily: 'Inter, system-ui, sans-serif' }}>
      {Object.entries(iconCategories).map(([category, names]) => (
        <section key={category}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, color: '#5c7378' }}>
            {category}
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))',
              gap: 8,
            }}
          >
            {names.map((name) => (
              <figure
                key={name}
                style={{
                  margin: 0,
                  padding: '16px 8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  border: '1px solid #dce5e6',
                  borderRadius: 8,
                }}
              >
                <Icon name={name} size={size} color={color} />
                <figcaption style={{ fontSize: 11, color: '#5c7378', textAlign: 'center' }}>
                  {name}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  argTypes: { size: { control: false } },
  render: ({ name, color }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      {sizes.map((size) => (
        <Icon key={size} name={name} size={size} color={color} />
      ))}
    </div>
  ),
}

/** With `title` the icon is an image with a name; without it, it is hidden from assistive tech. */
export const WithTitle: Story = {
  args: { title: 'Home', size: 20 },
  play: async ({ canvasElement }) => {
    const icon = within(canvasElement).getByRole('img', { name: 'Home' })
    await expect(icon).toHaveAttribute('width', '20')
  },
}
