<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import milestoneLedger from '../portfolio-milestones.json'

import { chart, historicalChart } from '../portfolio-chart.mjs'

// SSR and the initial browser render use the same historical baseline.
const view = shallowRef(historicalChart())
onMounted(async () => { view.value = await chart() })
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

    <div class="portfolio-progress-summary">
      <div>
        <span>{{ label }} baseline</span>
        <strong>{{ view.average }}%</strong>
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
        :aria-label="`${nucleus.name}: ${nucleus.score}% ${view.version} score. Select for details.`"
        @click="selectedName = nucleus.name"
      >
        <span class="portfolio-progress-name">{{ nucleus.name }}</span>
        <span class="portfolio-progress-track" aria-hidden="true">
          <span class="portfolio-progress-fill" :style="{ width: `${nucleus.score}%` }"></span>
        </span>
        <span class="portfolio-progress-value">{{ nucleus.score }}%</span>
      </button>
    </div>

    <div class="portfolio-progress-detail" aria-live="polite">
      <p><strong>{{ selected.name }}</strong> · {{ selected.internalScore }} {{ view.version }} score</p>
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
