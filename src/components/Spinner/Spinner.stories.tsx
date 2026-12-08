import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner, type SpinnerSize, type SpinnerTone } from './Spinner'

const sizes: SpinnerSize[] = ['xs', 'sm', 'md', 'lg']
const tones: SpinnerTone[] = ['sea', 'eco', 'inverse']

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=310-6434',
    },
  },
  args: {
    size: 'md',
    tone: 'sea',
    label: 'Loading',
  },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    tone: { control: 'inline-radio', options: tones },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Sea: Story = {}
export const Eco: Story = { args: { tone: 'eco' } }
export const Inverse: Story = {
  args: { tone: 'inverse' },
  decorators: [
    (Story) => (
      <div style={{ padding: 24, borderRadius: 8, background: 'var(--color-brand-sea-default)' }}>
        <Story />
      </div>
    ),
  ],
}

/** Every tone and size. Inverse sits on a filled sea surface. */
export const AllVariants: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content repeat(4, 80px)',
        gap: 16,
        alignItems: 'center',
        justifyItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      <span />
      {sizes.map((size) => (
        <strong key={size}>{size.toUpperCase()}</strong>
      ))}
      {tones.map((tone) => (
        <div key={tone} style={{ display: 'contents' }}>
          <strong style={{ justifySelf: 'start', textTransform: 'capitalize' }}>{tone}</strong>
          {sizes.map((size) => (
            <span
              key={size}
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 72,
                height: 72,
                borderRadius: 8,
                background: tone === 'inverse' ? 'var(--color-brand-sea-default)' : undefined,
              }}
            >
              <Spinner {...args} tone={tone} size={size} />
            </span>
          ))}
        </div>
      ))}
    </div>
  ),
}

const text: CSSProperties = { fontSize: 14, lineHeight: 'normal' }
const loadingButton: CSSProperties = {
  ...text,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--spacing-xs)',
  padding: 'var(--spacing-sm) var(--spacing-md)',
  border: '1px solid transparent',
  borderRadius: 'var(--radius-md)',
  fontFamily: 'inherit',
  cursor: 'progress',
}
const card: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--spacing-xs)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--color-bg-card)',
}

/**
 * The "In context" frame from Figma. Where visible text names what is loading,
 * the spinner gets label={null} and the text carries the meaning.
 */
export const InContext: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-md)',
        width: 600,
        boxSizing: 'border-box',
        padding: 'var(--spacing-lg)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--color-bg-surface)',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: 'var(--color-text-primary)',
      }}
    >
      <strong style={{ ...text, fontWeight: 600 }}>In context</strong>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
        <button
          type="button"
          aria-busy="true"
          style={{ ...loadingButton, background: 'var(--color-brand-sea-default)', color: 'var(--color-brand-neutral-0)' }}
        >
          <Spinner tone="inverse" size="xs" label={null} />
          Saving route…
        </button>
        <button
          type="button"
          aria-busy="true"
          style={{ ...loadingButton, background: 'var(--color-brand-eco-default)', color: 'var(--color-brand-neutral-0)' }}
        >
          <Spinner tone="inverse" size="xs" label={null} />
          Syncing…
        </button>
        <button
          type="button"
          aria-busy="true"
          style={{
            ...loadingButton,
            background: 'var(--color-bg-card)',
            borderColor: 'var(--color-brand-sea-default)',
            color: 'var(--color-brand-sea-default)',
          }}
        >
          <Spinner tone="sea" size="xs" label={null} />
          Loading stops…
        </button>
      </div>
      <div style={{ ...card, padding: 'var(--spacing-md)' }}>
        <span style={{ ...text, flex: 1 }}>Line 148 · Sopot → Gdynia</span>
        <Spinner tone="eco" size="sm" label={null} />
        <span style={{ ...text, color: 'var(--color-text-secondary)' }}>Checking delays</span>
      </div>
      <div style={{ ...card, padding: 'var(--spacing-sm) var(--spacing-md)' }}>
        <span style={{ ...text, flex: 1, color: 'var(--color-text-secondary)' }}>Brzeźno beach</span>
        <Spinner tone="sea" size="sm" label="Searching" />
      </div>
    </div>
  ),
}
