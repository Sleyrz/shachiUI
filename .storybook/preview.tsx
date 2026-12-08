import type { Preview } from '@storybook/react-vite'
import '../src/tokens/colors.css'
import '../src/tokens/layout.css'
import '../src/tokens/typography.css'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      test: 'todo'
    }
  },
};

export default preview;