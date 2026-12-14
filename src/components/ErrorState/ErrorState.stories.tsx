import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { ErrorState, type ErrorStateProps } from './ErrorState'

const loadFailed: ErrorStateProps = {
  kind: 'load-failed',
  title: 'We couldn’t load your routes',
  description: 'The server didn’t answer. Your saved routes are safe. Try again in a moment.',
  code: 'Error 503 · 15:00 · ref SH-4821',
  actions: (
    <>
      <Button variant="primary">Try again</Button>
      <Button variant="ghost">Open map</Button>
    </>
  ),
}

const noAccess: ErrorStateProps = {
  kind: 'no-access',
  title: 'You can’t open this route',
  description: 'It’s private. Ask its owner to share it with you.',
  code: 'Error 403',
  actions: (
    <>
      <Button variant="primary">Request access</Button>
      <Button variant="ghost">Back to routes</Button>
    </>
  ),
}

const notFound: ErrorStateProps = {
  kind: 'not-found',
  title: 'This route isn’t here',
  description: 'The link may be old, or the route was deleted.',
  code: 'Error 404',
  actions: <Button variant="primary">Go to saved routes</Button>,
}

const meta = {
  title: 'Components/ErrorState',
  component: ErrorState,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=169-8591',
    },
  },
  args: { ...loadFailed, style: { width: 440 } },
  argTypes: {
    kind: { control: 'inline-radio', options: ['load-failed', 'no-access', 'not-found'] },
    tone: { control: 'inline-radio', options: [undefined, 'sea', 'success', 'warning', 'danger'] },
    icon: { control: 'select', options: [undefined, 'alert-triangle', 'lock', 'search', 'alert-circle'] },
    actions: { table: { disable: true } },
  },
} satisfies Meta<typeof ErrorState>

export default meta
type Story = StoryObj<typeof meta>

export const LoadFailed: Story = {}

export const NoAccess: Story = { args: noAccess }

export const NotFound: Story = { args: notFound }

/** Below 400px of width the padding shrinks and the buttons stack at 48px. */
export const Mobile: Story = { args: { style: { width: 343 } } }

/** The Figma grid: three types, desktop (440px) over mobile (343px). */
export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 440px)', gap: 32, alignItems: 'start' }}>
      {[440, 343].flatMap((width) =>
        [loadFailed, noAccess, notFound].map((props, index) => (
          <ErrorState key={`${width}-${index}`} {...props} style={{ width }} />
        )),
      )}
    </div>
  ),
}
