import type { Meta, StoryObj } from '@storybook/react-vite'
import { FavoriteButton } from './FavoriteButton'

const meta = {
  title: 'Components/FavoriteButton',
  component: FavoriteButton,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=232-12242',
    },
  },
  args: { label: 'Add to favorites', defaultFavorite: false },
} satisfies Meta<typeof FavoriteButton>

export default meta
type Story = StoryObj<typeof meta>

/** Click to toggle. */
export const Default: Story = {}

export const Favorite: Story = {
  args: { defaultFavorite: true },
}

export const BothStates: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 16 }}>
      <FavoriteButton {...args} favorite={false} />
      <FavoriteButton {...args} favorite />
    </div>
  ),
}
