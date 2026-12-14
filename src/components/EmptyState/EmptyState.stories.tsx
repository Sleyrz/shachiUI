import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { EmptyState, type EmptyStateProps } from './EmptyState'

const firstUse: EmptyStateProps = {
  icon: 'list-details',
  title: 'No saved routes yet',
  description: 'Save a route and it shows up here, ready to open on the map.',
  actions: (
    <>
      <Button variant="primary">Plan a route</Button>
      <Button variant="ghost">Open map</Button>
    </>
  ),
}

const noResults: EmptyStateProps = {
  icon: 'search',
  title: 'No stops match “Brzezmo”',
  description: 'Check the spelling or clear your filters to see all stops.',
  actions: (
    <>
      <Button variant="primary">Clear filters</Button>
      <Button variant="ghost">Edit search</Button>
    </>
  ),
}

const allClear: EmptyStateProps = {
  icon: 'circle-check',
  tone: 'success',
  title: 'No alerts right now',
  description: 'We’ll tell you if a line you saved is late or changes its route.',
  actions: <Button variant="ghost">Alert settings</Button>,
}

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=169-7746',
    },
  },
  args: { ...firstUse, style: { width: 440 } },
  argTypes: {
    icon: { control: 'select', options: ['list-details', 'search', 'circle-check', 'map-2', 'bell'] },
    tone: { control: 'inline-radio', options: ['sea', 'success'] },
    actions: { table: { disable: true } },
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const FirstUse: Story = {}

export const NoResults: Story = { args: noResults }

export const AllClear: Story = { args: allClear }

/** Below 400px of width the padding shrinks and the buttons stack at 48px. */
export const Mobile: Story = { args: { style: { width: 343 } } }

export const WithoutActions: Story = { args: { actions: undefined } }

/** The Figma grid: three types, desktop (440px) over mobile (343px). */
export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 440px)', gap: 32, alignItems: 'start' }}>
      {[440, 343].flatMap((width) =>
        [firstUse, noResults, allClear].map((props, index) => (
          <EmptyState key={`${width}-${index}`} {...props} style={{ width }} />
        )),
      )}
    </div>
  ),
}
