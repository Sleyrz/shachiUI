import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Toast, type ToastProps, type ToastTone } from './Toast'

const examples: Record<ToastTone, Pick<ToastProps, 'tone' | 'title' | 'message' | 'actionLabel'>> = {
  info: { tone: 'info', title: 'Timetable updated', message: 'New departure times are on the map.', actionLabel: 'View' },
  warning: { tone: 'warning', title: 'Weak connection', message: 'Departures may be a few minutes old.', actionLabel: 'Refresh' },
  success: { tone: 'success', title: 'Route saved', message: 'Sopot → Brzeźno is in your saved routes.', actionLabel: 'View' },
  error: { tone: 'error', title: 'Route not saved', message: 'We couldn’t reach the server.', actionLabel: 'Retry' },
}

const tones = Object.keys(examples) as ToastTone[]

const meta = {
  title: 'Components/Toast',
  component: Toast,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=123-3092',
    },
  },
  args: {
    ...examples.info,
    // No timeout in the static stories, so the toast stays on screen.
    duration: null,
    onClose: fn(),
    onAction: fn(),
  },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
  },
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Warning: Story = { args: examples.warning }

export const Success: Story = { args: examples.success }

export const ErrorTone: Story = { name: 'Error', args: examples.error }

export const TitleOnly: Story = {
  args: { message: undefined, actionLabel: undefined },
}

export const AllTones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
      {tones.map((tone) => (
        <Toast key={tone} {...args} {...examples[tone]} />
      ))}
    </div>
  ),
}

type Item = (typeof examples)[ToastTone] & { key: number }

/**
 * Toasts stack in the bottom right corner. Info and success close after 5 s
 * (the timer pauses on hover and focus); warning and error stay until dismissed.
 */
export const Playground: Story = {
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    const [items, setItems] = useState<Item[]>([])
    const nextId = useRef(0)
    const remove = (key: number) => setItems((list) => list.filter((item) => item.key !== key))

    return (
      <div style={{ minHeight: 480, padding: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {tones.map((tone) => (
            <Button
              key={tone}
              variant="ghost"
              onClick={() => setItems((list) => [...list, { ...examples[tone], key: nextId.current++ }])}
            >
              Show {tone}
            </Button>
          ))}
        </div>

        <div
          aria-label="Notifications"
          role="region"
          style={{ position: 'fixed', right: 24, bottom: 24, display: 'grid', gap: 12, zIndex: 40 }}
        >
          {items.map(({ key, ...item }) => (
            <Toast key={key} {...item} onClose={() => remove(key)} onAction={() => remove(key)} />
          ))}
        </div>
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Closes on its own after `duration`. */
export const ClosesAfterTimeout: Story = {
  args: { ...examples.success, duration: 300 },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith('timeout'), { timeout: 2000 })
    await expect(args.onClose).toHaveBeenCalledTimes(1)
  },
}

/**
 * Two toasts with the same duration. The reference closes on time; the one under
 * the pointer or holding focus waits, and its timer restarts when it is left.
 */
const referenceClosed = fn()

const PausePair: Story['render'] = (args) => (
  <div style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
    <Toast {...args} />
    <Toast {...examples.info} title="Reference" duration={args.duration} onClose={referenceClosed} />
  </div>
)

export const PausesOnHover: Story = {
  args: { duration: 300 },
  render: PausePair,
  play: async ({ args, canvasElement }) => {
    referenceClosed.mockClear()
    const [toast] = within(canvasElement).getAllByRole('status')

    await userEvent.hover(toast)
    await waitFor(() => expect(referenceClosed).toHaveBeenCalledWith('timeout'), { timeout: 2000 })
    await expect(args.onClose).not.toHaveBeenCalled()

    await userEvent.unhover(toast)
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith('timeout'), { timeout: 2000 })
  },
}

export const PausesOnFocus: Story = {
  args: { duration: 300 },
  render: PausePair,
  play: async ({ args, canvasElement }) => {
    referenceClosed.mockClear()
    const canvas = within(canvasElement)
    const [toast] = canvas.getAllByRole('status')

    within(toast).getByRole('button', { name: 'View' }).focus()
    // Focus moving inside the toast keeps it paused.
    await userEvent.tab()
    await expect(within(toast).getByRole('button', { name: 'Dismiss' })).toHaveFocus()
    await waitFor(() => expect(referenceClosed).toHaveBeenCalledWith('timeout'), { timeout: 2000 })
    await expect(args.onClose).not.toHaveBeenCalled()

    // Focus leaving the toast restarts the timer.
    within(toast).getByRole('button', { name: 'Dismiss' }).blur()
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith('timeout'), { timeout: 2000 })
  },
}

/** Esc, the close button and the action each report what happened. */
export const DismissActions: Story = {
  args: { onKeyDown: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)

    canvas.getByRole('button', { name: 'View' }).focus()
    // Other keys only reach the caller's onKeyDown.
    await userEvent.keyboard('a')
    await expect(args.onKeyDown).toHaveBeenCalled()
    await expect(args.onClose).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    await expect(args.onClose).toHaveBeenCalledWith('escape')

    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }))
    await expect(args.onClose).toHaveBeenLastCalledWith('close-button')

    await userEvent.click(canvas.getByRole('button', { name: 'View' }))
    await expect(args.onAction).toHaveBeenCalledTimes(1)
  },
}

/** Without onClose there is no close button and Esc does nothing. Custom icons replace the tone's. */
export const WithoutOnClose: Story = {
  args: { onClose: undefined, icon: 'map-2', duration: 300 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument()
    canvas.getByRole('button', { name: 'View' }).focus()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.getByRole('status')).toBeVisible()
  },
}

export const CustomIconNode: Story = {
  args: { icon: <span data-testid="custom-icon">★</span> },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('custom-icon')).toBeInTheDocument()
  },
}
