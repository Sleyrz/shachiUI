import type { Meta, StoryObj } from '@storybook/react-vite'
import { colors } from '../tokens/colors'
import '../tokens/colors.css'
import './colors.stories.css'

type ColorGroup = {
  title: string
  tokens: Array<keyof typeof colors>
}

const groups: ColorGroup[] = [
  {
    title: 'Brand Sea',
    tokens: [
      'colorBrandSea900',
      'colorBrandSea700',
      'colorBrandSea600',
      'colorBrandSea500',
      'colorBrandSea300',
      'colorBrandSea100',
      'colorBrandSeaAccent',
      'colorBrandSeaDefault',
      'colorBrandSeaDark',
      'colorBrandSeaLight',
      'colorBrandSeaBg',
      'colorBrandSeaHover',
    ],
  },
  {
    title: 'Brand Eco',
    tokens: [
      'colorBrandEco900',
      'colorBrandEco700',
      'colorBrandEco600',
      'colorBrandEco500',
      'colorBrandEco300',
      'colorBrandEco100',
      'colorBrandEcoAccent',
      'colorBrandEcoDefault',
      'colorBrandEcoDark',
      'colorBrandEcoLight',
      'colorBrandEcoBg',
      'colorBrandEcoHover',
    ],
  },
  {
    title: 'Neutral',
    tokens: [
      'colorBrandNeutral950',
      'colorBrandNeutral800',
      'colorBrandNeutral600',
      'colorBrandNeutral500',
      'colorBrandNeutral400',
      'colorBrandNeutral200',
      'colorBrandNeutral0',
      'colorBrandNeutralHover',
    ],
  },
  {
    title: 'Feedback',
    tokens: [
      'colorFeedbackSuccessStrong',
      'colorFeedbackSuccessTint',
      'colorFeedbackSuccessHover',
      'colorFeedbackWarningStrong',
      'colorFeedbackWarningTextOnTint',
      'colorFeedbackWarningTint',
      'colorFeedbackWarningHover',
      'colorFeedbackDangerStrong',
      'colorFeedbackDangerTint',
      'colorFeedbackDangerHover',
      'colorFeedbackInfoStrong',
      'colorFeedbackInfoTint',
      'colorFeedbackInfoHover',
    ],
  },
  {
    title: 'Semantic',
    tokens: [
      'colorTextPrimary',
      'colorTextSecondary',
      'colorTextDefault',
      'colorBgBase',
      'colorBgSurface',
      'colorBgCard',
      'colorBorderDefault',
    ],
  },
]

const meta = {
  title: 'Tokens/Colors',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {
  render: () => (
    <main className="color-tokens">
      <header className="color-tokens__header">
        <p className="color-tokens__eyebrow">Shachi UI</p>
        <h1>Color tokens</h1>
        <p>Light theme palette from the Shachi design tokens.</p>
      </header>
      {groups.map((group) => (
        <section className="color-tokens__group" key={group.title}>
          <h2>{group.title}</h2>
          <div className="color-tokens__grid">
            {group.tokens.map((token) => (
              <article className="color-token" key={token}>
                <div
                  className="color-token__swatch"
                  style={{ backgroundColor: colors[token] }}
                />
                <div className="color-token__details">
                  <code>{token}</code>
                  <span>{colors[token]}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  ),
}
