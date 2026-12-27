<script setup lang="ts">
import { computed } from "vue"
import { useData } from "vitepress"

const { lang, page } = useData()

// `docs/id/` mirrors `docs/en/`, which upstream serves from its root.
const source = computed(
  () =>
    "https://nixos-and-flakes.thiscute.world/" +
    page.value.relativePath
      .replace(/^id\//, "")
      .replace(/(^|\/)index\.md$/, "$1")
      .replace(/\.md$/, "")
)
</script>

<template>
  <aside
    v-if="lang === 'id-ID'"
    class="translation-notice"
    aria-label="Status terjemahan"
  >
    Terjemahan komunitas bahasa Indonesia, dibuat dan diperiksa dengan bantuan AI; belum
    ditinjau manusia. Sumber: <a :href="source">NixOS &amp; Flakes Book</a> karya Ryan
    Yin. Berlisensi
    <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
  </aside>
</template>

<style scoped>
.translation-notice {
  margin-bottom: 24px;
  border-left: 4px solid var(--vp-c-divider);
  padding-left: 16px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 24px;
}

.translation-notice a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
