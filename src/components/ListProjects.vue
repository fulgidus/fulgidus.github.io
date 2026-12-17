<script lang="ts" setup>
import type { ProjectStatus } from '@/types'

defineProps<{
  list: {
    text: string
    description?: string
    icon?: string
    href: string
    status?: ProjectStatus
    years?: [number, number]
  }[]
  labels: Record<ProjectStatus, string>
  /** Grey the cards out (stale and cemetery sections). */
  faded?: boolean
}>()

const statusIcon: Record<ProjectStatus, string> = {
  backburner: 'i-ri-fire-line',
  done: 'i-ri-check-double-line',
  dead: 'i-ri-skull-line',
}

function lifespan(years: [number, number]) {
  return years[0] === years[1] ? `${years[0]}` : `${years[0]} – ${years[1]}`
}
</script>

<template>
  <ul grid="~ cols-1 sm:cols-2 gap-4">
    <template v-if="!list || list.length === 0">
      <div py10 opacity-50 text-lg>
        nothing here yet.
      </div>
    </template>
    <li
      v-for="project in list"
      :key="project.text"
      container-link w-full flex items-center rd-2
      :class="faded ? 'grayscale opacity-70 hover:opacity-100 transition-opacity' : ''"
    >
      <a flex items-center target="_blank" :href="project.href" :aria-label="project.text">
        <div ml-2 mr-4 pt-2>
          <i text-4xl inline-block :class="project.icon || 'i-carbon-campsite'" />
        </div>
        <div font-normal lh-tight>
          <div flex flex-wrap items-center gap-x-2 gap-y-1>
            <span text-lg hover:text-main>{{ project.text }}</span>
            <span
              v-if="project.status"
              class="project-status"
              :class="`project-status--${project.status}`"
            >
              <i :class="statusIcon[project.status]" aria-hidden="true" />
              <span v-if="project.status === 'dead' && project.years">
                <span sr-only>{{ labels.dead }}, </span>{{ lifespan(project.years) }}
              </span>
              <span v-else>{{ labels[project.status] }}</span>
            </span>
          </div>
          <div opacity-50 text-sm mt-1>{{ project.description }}</div>
        </div>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.project-status {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  padding: 0.05em 0.55em;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.7rem;
  line-height: 1.5;
  white-space: nowrap;
  opacity: 0.65;
}

.project-status i {
  font-size: 0.9em;
}
</style>
