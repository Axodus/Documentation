<script setup lang="ts">
import { computed, ref } from 'vue'
import milestoneLedger from '../portfolio-milestones.json'

type Nucleus = {
  name: string
  score: number
  internalScore: string
  readiness: string
  boundary: string
}

const nuclei: Nucleus[] = [
  { name: 'Core', score: 72.3, internalScore: '72.2500%', readiness: 'PRE_RC_NON_PRODUCTION', boundary: 'Non-production / execution gated' },
  { name: 'Governance', score: 72.3, internalScore: '72.2500%', readiness: 'HOLD_NO_MUTATION_AUTHORITY', boundary: 'Execution gated / no mutation authority' },
  { name: 'Documentation', score: 79.3, internalScore: '79.2500%', readiness: 'ACTIVE_PLATFORM_RELEASE_GATED', boundary: 'Publication and release gated' },
  { name: 'Dex', score: 74.8, internalScore: '74.7500%', readiness: 'READ_ONLY_PROVIDER_RELIABILITY_READY', boundary: 'Read-only / execution gated' },
  { name: 'Defi', score: 67.5, internalScore: '67.5000%', readiness: 'CONSOLIDATED_NON_PRODUCTION_GATED', boundary: 'Financial gates closed' },
  { name: 'AxodusAPP', score: 79.3, internalScore: '79.2500%', readiness: 'PORTFOLIO_INTELLIGENCE_HUB_NON_PRODUCTION', boundary: 'Non-production / execution gated' },
  { name: 'Business', score: 74.8, internalScore: '74.7500%', readiness: 'CONSOLIDATED_NON_EXECUTIVE', boundary: 'Non-executive' },
  { name: 'Marketplace', score: 68.8, internalScore: '68.7500%', readiness: 'CONSOLIDATED_WITH_VALIDATION_REGRESSION', boundary: 'Non-production / settlement gated' },
  { name: 'Academy', score: 62.8, internalScore: '62.7500%', readiness: 'INSTITUTIONAL_SITE_NON_PRODUCTION', boundary: 'Non-production / integration gated' },
  { name: 'Mining', score: 79.3, internalScore: '79.2500%', readiness: 'COMPLETE_NON_PRODUCTION', boundary: 'No production authority / payout gated' },
  { name: 'ACS', score: 61.8, internalScore: '61.8000%', readiness: 'PAUSED_NO_MUTATION_AUTHORITY', boundary: 'No mutation authority / execution gated' },
  { name: 'Trading', score: 70.9, internalScore: '70.9000%', readiness: 'CORE_COMPLETE_REAL_CAPITAL_BLOCKED', boundary: 'Non-production / real-capital blocked' },
  { name: 'BBA-Agency', score: 67.5, internalScore: '67.5000%', readiness: 'MOCK_LOCAL_PREPARATION', boundary: 'Non-production' },
  { name: 'Lottery', score: 67.5, internalScore: '67.5000%', readiness: 'MOCK_LOCAL_RECOVERY', boundary: 'High risk / non-production' },
  { name: 'Institutional', score: 75.0, internalScore: '75.0000%', readiness: 'EDITORIAL_FOUNDATION_EXTERNAL_RELEASE_BLOCKED', boundary: 'External publication blocked' }
]

const selectedName = ref(nuclei[0].name)
const average = '71.6'
const selected = computed(() => nuclei.find((nucleus) => nucleus.name === selectedName.value) ?? nuclei[0])
const programFilter = ref('')
const visibleLimit = ref(6)
const milestones = [...milestoneLedger.milestones].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
const filterOptions = [...new Set([...nuclei.map(({ name }) => name), ...milestones.map(({ program }) => program)])].sort()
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
        The chart shows the historical v1 baseline for 15 programs.
        Milestones below continue to be updated independently.
      </p>
    </div>

    <div class="portfolio-progress-summary">
      <div>
        <span>Historical v1 baseline</span>
        <strong>{{ average }}%</strong>
      </div>
      <p>
        Methodology: <code>axodus-portfolio-development-progress/v1</code>.
        Last documented assessment: <time datetime="2026-11-20">20 November 2026</time>.
        Reassessment is blocked because the canonical source is currently unavailable.
      </p>
      <p>15 programs, equal exact weight <code>1/15</code>; Institutional is included.</p>
    </div>

    <div class="portfolio-progress-grid" aria-label="Historical v1 score by program">
      <button
        v-for="nucleus in nuclei"
        :key="nucleus.name"
        class="portfolio-progress-row"
        :class="{ 'is-selected': nucleus.name === selectedName }"
        type="button"
        :aria-pressed="nucleus.name === selectedName"
        :aria-label="`${nucleus.name}: ${nucleus.score}% historical v1 score. Select for details.`"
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
      <p><strong>{{ selected.name }}</strong> · {{ selected.internalScore }} historical v1 score</p>
      <dl>
        <div><dt>Readiness at assessment</dt><dd>{{ selected.readiness }}</dd></div>
        <div><dt>Authority boundary at assessment</dt><dd>{{ selected.boundary }}</dd></div>
      </dl>
    </div>

    <p class="portfolio-progress-note">
      <a href="/overview/portfolio-development-progress">Read the v1 methodology and review record</a>.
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
