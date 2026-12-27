import DefaultTheme from "vitepress/theme"
import { h } from "vue"
import TranslationNotice from "./TranslationNotice.vue"

// custom CSS
import "../style/print.css"

export default {
  ...DefaultTheme,
  // VitePress hides the footer on pages with a sidebar, so the translation notice needs
  // its own place above the content.
  Layout: () =>
    h(DefaultTheme.Layout, null, { "doc-before": () => h(TranslationNotice) }),
  enhanceApp(ctx) {
    DefaultTheme.enhanceApp(ctx)
    // ...
  },
  // Upstream's Giscus comments are left out: they are posted to the original author's
  // repository. The plugin stays in package.json so upstream updates merge cleanly.
}
