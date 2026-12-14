import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  breakpoint,
  fontSize,
  fontWeight,
  lineHeight,
  radius,
  spacing,
} from '../tokens/foundations'
import './foundations.stories.css'

type PreviewKind = 'spacing' | 'radius' | 'font-size' | 'font-weight' | 'line-height' | 'none'

type TokenSectionProps = {
  title: string
  tokens: Array<[string, number]>
  unit?: string
  preview: PreviewKind
}

function TokenSection({ title, tokens, unit = '', preview }: TokenSectionProps) {
  return (
    <section className="foundation-section">
      <h2>{title}</h2>
      <div className="foundation-grid">
        {tokens.map(([name, value]) => (
          <article className="foundation-token" key={name}>
            <div className="foundation-token__preview">
              {preview === 'spacing' && (
                <span
                  className="foundation-token__spacing"
                  style={{ width: `${value}px` }}
                />
              )}
              {preview === 'radius' && (
                <span
                  className="foundation-token__shape"
                  style={{ borderRadius: `${value}px` }}
                />
              )}
              {preview === 'font-size' && (
                <span style={{ fontSize: `${value}px` }}>Aa</span>
              )}
              {preview === 'font-weight' && (
                <span style={{ fontWeight: value }}>Aa</span>
              )}
              {preview === 'line-height' && (
                <span className="foundation-token__line-height" style={{ lineHeight: value }}>
                  Type scale
                  <br />
                  Line height
                </span>
              )}
            </div>
            <div className="foundation-token__details">
              <code>{name}</code>
              <span>{`${value}${unit}`}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const meta = {
  title: 'Tokens/Foundations',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {
  render: () => (
    <main className="foundation-tokens">
      <header className="foundation-tokens__header">
        <p className="foundation-tokens__eyebrow">Shachi UI</p>
        <h1>Foundation tokens</h1>
        <p>Spacing, shape, typography, and breakpoint scales from the Figma variables.</p>
      </header>
      <TokenSection title="Spacing" tokens={Object.entries(spacing)} unit="px" preview="spacing" />
      <TokenSection title="Radius" tokens={Object.entries(radius)} unit="px" preview="radius" />
      <TokenSection title="Font size" tokens={Object.entries(fontSize)} unit="px" preview="font-size" />
      <TokenSection title="Font weight" tokens={Object.entries(fontWeight)} preview="font-weight" />
      <TokenSection title="Line height" tokens={Object.entries(lineHeight)} preview="line-height" />
      <TokenSection title="Breakpoints" tokens={Object.entries(breakpoint)} unit="px" preview="none" />
    </main>
  ),
}
