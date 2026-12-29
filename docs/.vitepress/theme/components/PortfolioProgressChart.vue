<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import milestoneLedger from '../portfolio-milestones.json'

import { chart, formatPercent, historicalChart } from '../portfolio-chart.mjs'

// SSR and the initial browser render use the same historical baseline.
const view = shallowRef(historicalChart())
declare const __PORTFOLIO_DEV_PREVIEW__: boolean
const demonstration = shallowRef<ReturnType<typeof historicalChart> | null>(null)

onMounted(async () => {
  view.value = await chart()
  if (!__PORTFOLIO_DEV_PREVIEW__) return

  const { default: snapshot } = await import('../../../../portfolio-progress/v2/fixtures/snapshot.json')
  const preview = await chart({
    snapshot,
    // Pin the verified fixture independently of the downloaded manifest.
    acceptance: {
      status: 'ACCEPTED',
      kind: 'SYNTHETIC',
      input: 'd63c0c4ab9917b2ef364369f8cc69ceddfea6e394e11a5524695e35ea78c52d6',
      output: '4f3dfcb529914ccf326b6f3a4e5f3f017781231eb84bc34c0b034f9ba83e044e'
    }
  })
  if (preview.version === 'Synthetic v2' && preview.nuclei.length === 17) {
    demonstration.value = preview
  }
})
const nuclei = computed(() => view.value.nuclei)
const label = computed(() => view.value.version === 'v1' ? 'Historical v1' : view.value.version)
const selectedName = ref(nuclei.value[0].name)
const selected = computed(() => nuclei.value.find((nucleus) => nucleus.name === selectedName.value) ?? nuclei.value[0])
const programFilter = ref('')
const visibleLimit = ref(6)
const milestones = [...milestoneLedger.milestones].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
const filterOptions = [...new Set([...nuclei.value.map(({ name }) => name), ...milestones.map(({ program }) => program)])].sort()
const filteredMilestones = computed(() => milestones.filter(({ program }) => !programFilter.value || program === programFilter.value))
const formatDate = (date: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
</script>

<template>
  <section class="portfolio-progress" aria-labelledby="portfolio-progress-title">
    <div class="portfolio-progress-heading">
      <div>
        <p class="ux-section-index">01 / Development evidence</p>
        <h2 id="portfolio-progress-title">Portfolio development progress</h2>
      </div>
      <p>
        The chart shows the {{ label }} baseline for {{ nuclei.length }} programs.
        Milestones below continue to be updated independently.
      </p>
    </div>

    <section v-if="demonstration" class="portfolio-demo" aria-labelledby="portfolio-demo-title">
      <h3 id="portfolio-demo-title">DEV demonstration — synthetic data, not an Axodus assessment</h3>
      <p>V2 · {{ demonstration.nuclei.length }} programs · <span class="portfolio-percent">{{ formatPercent(demonstration.average, demonstration.averageExact) }}</span> synthetic average</p>
      <ul class="portfolio-progress-grid">
        <li v-for="program in demonstration.nuclei" :key="program.name" class="portfolio-progress-row">
          <span class="portfolio-progress-name">{{ program.name }}</span>
          <span class="portfolio-progress-track" aria-hidden="true">
            <span class="portfolio-progress-fill" :style="{ width: `${program.score}%` }"></span>
          </span>
          <span class="portfolio-progress-value">{{ formatPercent(program.internalScore, program.exact) }}</span>
        </li>
      </ul>
    </section>

    <div class="portfolio-progress-summary">
      <div>
        <span>{{ label }} baseline</span>
        <strong class="portfolio-percent">{{ formatPercent(view.average, view.averageExact) }}</strong>
      </div>
      <p>
        Methodology: <code>axodus-portfolio-development-progress/{{ view.version }}</code>.
        Last documented assessment: <time :datetime="view.date">{{ formatDate(view.date) }}</time>.
        <span v-if="view.version === 'v1'">Reassessment is blocked because the canonical source is currently unavailable.</span>
      </p>
      <p>{{ nuclei.length }} programs, equal exact weight <code>1/{{ nuclei.length }}</code>; Institutional is included.</p>
    </div>

    <div class="portfolio-progress-grid" :aria-label="view.version + ' score by program'">
      <button
        v-for="nucleus in nuclei"
        :key="nucleus.name"
        class="portfolio-progress-row"
        :class="{ 'is-selected': nucleus.name === selectedName }"
        type="button"
        :aria-pressed="nucleus.name === selectedName"
        :aria-label="`${nucleus.name}: ${formatPercent(nucleus.score, nucleus.exact)} ${view.version} score. Select for details.`"
        @click="selectedName = nucleus.name"
      >
        <span class="portfolio-progress-name">{{ nucleus.name }}</span>
        <span class="portfolio-progress-track" aria-hidden="true">
          <span class="portfolio-progress-fill" :style="{ width: `${nucleus.score}%` }"></span>
        </span>
        <span class="portfolio-progress-value">{{ formatPercent(nucleus.score, nucleus.exact) }}</span>
      </button>
    </div>

    <div class="portfolio-progress-detail" aria-live="polite">
      <p><strong>{{ selected.name }}</strong> · <span class="portfolio-percent">{{ formatPercent(selected.internalScore, selected.exact) }}</span> {{ view.version }} score</p>
      <dl v-if="view.version === 'v1'">
        <div><dt>Readiness at assessment</dt><dd>{{ selected.readiness }}</dd></div>
        <div><dt>Authority boundary at assessment</dt><dd>{{ selected.boundary }}</dd></div>
      </dl>
    </div>

    <p class="portfolio-progress-note">
      <a href="/overview/portfolio-development-progress">Read the historical v1 methodology and review record</a>.
    </p>

    <section class="portfolio-milestones" aria-labelledby="portfolio-milestones-title">
      <div class="portfolio-milestones-header">
        <div>
          <h3 id="portfolio-milestones-title">Development milestones</h3>
          <p>Evidence reviewed through <time :datetime="milestoneLedger.reviewedThrough">{{ formatDate(milestoneLedger.reviewedThrough) }}</time>.</p>
        </div>
        <label>
          Show milestones for
          <select v-model="programFilter" @change="visibleLimit = 6">
            <option value="">All programs</option>
            <option v-for="program in filterOptions" :key="program">{{ program }}</option>
          </select>
        </label>
      </div>
      <ol v-if="filteredMilestones.length" class="portfolio-milestones-list">
        <li v-for="milestone in filteredMilestones.slice(0, visibleLimit)" :key="milestone.id">
          <p class="portfolio-milestone-meta">
            {{ milestone.program }} · {{ milestone.stage }} ·
            <time :datetime="milestone.date">{{ formatDate(milestone.date) }}</time>
          </p>
          <h4>{{ milestone.title }}</h4>
          <p>{{ milestone.outcome }}</p>
          <p><strong>Next step.</strong> {{ milestone.next }}</p>
          <a :href="milestone.source" :aria-label="`Evidence for ${milestone.title}`">View evidence</a>
        </li>
      </ol>
      <p v-else role="status">No public milestones recorded for this program in the ledger.</p>
      <button v-if="filteredMilestones.length > visibleLimit" class="portfolio-milestones-more" type="button" @click="visibleLimit += 6">Show older milestones</button>
      <p class="portfolio-progress-note"><a href="/overview/portfolio-development-progress#how-development-milestones-are-tracked">How milestones are tracked</a></p>
    </section>
  </section>
</template>

<style scoped>
.portfolio-percent,
.portfolio-progress-value {
  white-space: nowrap;
}

.portfolio-demo {
  margin: 28px 0;
  padding: 20px;
  border: 2px solid var(--vp-c-brand-1);
  border-radius: 12px;
}

.portfolio-demo h3 {
  font-size: 1.2rem;
  font-weight: 700;
}

.portfolio-demo ul {
  padding: 0;
  list-style: none;
}

.portfolio-demo .portfolio-progress-row {
  grid-template-columns: minmax(105px, 0.5fr) minmax(0, 1fr) 80px;
  cursor: default;
}

#portfolio-progress-title,
#portfolio-milestones-title {
  scroll-margin-top: calc(var(--vp-nav-height) + 1rem);
}

.portfolio-milestones {
  margin-top: 36px;
  color: var(--vp-c-text-1);
}

.portfolio-milestones-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 12px 20px;
  margin-bottom: 12px;
}

.portfolio-milestones-header h3,
.portfolio-milestones-list h4 {
  margin: 0;
  font-weight: 700;
}

.portfolio-milestones-header label,
.portfolio-milestones-header p,
.portfolio-milestone-meta {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}

.portfolio-milestones-header select,
.portfolio-milestones-more {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.portfolio-milestones-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 12px;
  padding: 0;
  list-style: none;
}

.portfolio-milestones-list li {
  display: grid;
  align-content: start;
  gap: 6px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.portfolio-milestones-list p {
  margin: 0;
}

.portfolio-milestones-more {
  margin-top: 12px;
  cursor: pointer;
}
</style>
