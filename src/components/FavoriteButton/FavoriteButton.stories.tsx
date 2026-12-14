import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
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
  args: { label: 'Add to favorites', defaultFavorite: false, onFavoriteChange: fn() },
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

/* ---------- Interaction tests ---------- */

/** A click toggles the heart and reports the new state. */
export const TogglesOnClick: Story = {
  args: { onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Add to favorites' })
    await expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
    await expect(button).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(button)
    await expect(args.onFavoriteChange).toHaveBeenLastCalledWith(false)
    await expect(button).toHaveAttribute('aria-pressed', 'false')
  },
}

/** `event.preventDefault()` in onClick cancels the toggle. */
export const PreventDefaultBlocksToggle: Story = {
  args: { onClick: fn((event) => event.preventDefault()) },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Add to favorites' })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await expect(args.onFavoriteChange).not.toHaveBeenCalled()
    await expect(button).toHaveAttribute('aria-pressed', 'false')
  },
}

/** Controlled: the click is reported, but the state follows the `favorite` prop. */
export const Controlled: Story = {
  args: { favorite: true },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Add to favorites' })
    await userEvent.click(button)
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(false)
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  },
}
