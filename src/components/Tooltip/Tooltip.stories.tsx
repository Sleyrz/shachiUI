import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { CircleButton } from '../CircleButton/CircleButton'
import { Icon } from '../Icon/Icon'
import { Tooltip, type TooltipPlacement } from './Tooltip'

const copyTrigger: Meta<typeof Tooltip>['args'] = {
  trigger: (props) => (
    <CircleButton aria-label="Copy link" variant="outline" icon={<Icon name="copy" size={16} />} {...props} />
  ),
}

const description = 'Saved areas work without a network. They update over Wi-Fi.'

/** Room around the trigger so the tooltip fits on every side. */
const stage = { display: 'grid', placeItems: 'center', minHeight: 240, fontFamily: 'Inter, system-ui, sans-serif' }

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=112-2448',
    },
  },
  decorators: [
    (Story) => (
      <div style={stage}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...copyTrigger,
    label: 'Copy link',
    shortcut: 'Ctrl+C',
    placement: 'top',
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    trigger: { table: { disable: true } },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

/** Hover the button or tab to it. Esc closes the tooltip. */
export const Default: Story = {}

export const Open: Story = {
  args: { defaultOpen: true },
}

export const WithoutShortcut: Story = {
  args: { shortcut: undefined, defaultOpen: true },
}

export const Description: Story = {
  args: {
    label: 'Offline maps',
    description,
    shortcut: undefined,
    defaultOpen: true,
    trigger: (props) => (
      <Button variant="ghost" {...props}>
        Offline maps
      </Button>
    ),
  },
}

const placements: TooltipPlacement[] = ['top', 'right', 'bottom', 'left']

/** Every placement of both types, pinned open. */
export const AllPlacements: Story = {
  decorators: [],
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 560px)',
        gridAutoRows: 200,
        placeItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {placements.flatMap((placement) => [
        <Tooltip
          key={`${placement}-label`}
          open
          placement={placement}
          label="Copy link"
          shortcut="Ctrl+C"
          trigger={(props) => (
            <CircleButton aria-label="Copy link" variant="outline" icon={<Icon name="copy" size={16} />} {...props} />
          )}
        />,
        <Tooltip
          key={`${placement}-description`}
          open
          placement={placement}
          label="Offline maps"
          description={description}
          trigger={(props) => (
            <CircleButton aria-label="Offline maps" variant="outline" icon={<Icon name="map-2" size={16} />} {...props} />
          )}
        />,
      ])}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

const copyButton = (root: HTMLElement) => within(root).getByRole('button', { name: 'Copy link' })

/** Lets already-due timers run (they fire in the order they were set). */
const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0))

/** The pointer rests on the trigger for `delay` ms, then the tooltip opens. Leaving closes it. */
export const OpensOnHover: Story = {
  args: { delay: 50, onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const button = copyButton(canvasElement)

    await userEvent.hover(button)
    const tooltip = await within(canvasElement).findByRole('tooltip')
    await expect(tooltip).toHaveTextContent('Copy link')
    await expect(button).toHaveAttribute('aria-describedby', tooltip.id)
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)

    // Coming back during the close grace period keeps it open.
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await nextTask()
    await waitFor(() => expect(within(canvasElement).getByRole('tooltip')).toBeVisible())

    await userEvent.unhover(button)
    await waitFor(() => expect(within(canvasElement).queryByRole('tooltip')).not.toBeInTheDocument())
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await expect(button).not.toHaveAttribute('aria-describedby')
  },
}

/** Keyboard focus opens it at once; Esc and blur close it. */
export const OpensOnKeyboardFocus: Story = {
  args: { onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)

    await userEvent.tab()
    await expect(copyButton(canvasElement)).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible())
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)

    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    // Esc on a closed tooltip does nothing more.
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2)

    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible())
    await userEvent.tab()
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
  },
}

/** A touch on the trigger never opens it; a mouse does. */
export const IgnoresTouch: Story = {
  args: { delay: 0, onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const button = copyButton(canvasElement)

    button.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }))
    await nextTask()
    await expect(args.onOpenChange).not.toHaveBeenCalled()

    button.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
    await waitFor(() => expect(args.onOpenChange).toHaveBeenCalledWith(true))
  },
}

/** `disabled` never opens, by hover or focus. */
export const DisabledNeverOpens: Story = {
  args: { disabled: true, delay: 0, defaultOpen: true, onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()

    await userEvent.tab()
    await userEvent.hover(copyButton(canvasElement))
    await nextTask()
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
    await expect(args.onOpenChange).not.toHaveBeenCalled()
  },
}

/** Controlled: requests to close are reported, but `open` decides. */
export const Controlled: Story = {
  args: { open: true, onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible())

    copyButton(canvasElement).focus()
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible())
  },
}
