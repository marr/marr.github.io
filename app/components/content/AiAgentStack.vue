<template>
  <section aria-labelledby="ai-agent-stack" class="pb-6 pt-2">
    <header class="mb-6 max-w-prose border-l-2 border-primary/40 pl-4">
      <p class="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        Stack
      </p>
      <h2
        id="ai-agent-stack"
        class="mt-2 text-2xl font-bold tracking-tight text-default"
      >
        Orca, Pi, and Grok Build
      </h2>
      <p class="mt-3 text-sm leading-relaxed text-muted text-pretty">
        {{ introText }}
      </p>
    </header>

    <ul class="grid gap-4 md:grid-cols-3">
      <li
        v-for="item in items"
        :key="item.title"
        class="rounded-lg border border-default bg-elevated/30 p-5"
      >
        <div class="flex items-start gap-3">
          <div
            v-if="item.image || item.icon"
            class="flex shrink-0 items-center justify-center rounded-lg bg-elevated/80 p-2.5 ring-1 ring-inset ring-default/30"
          >
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.title"
              :class="[
                'size-5 object-contain',
                item.imageInvert ? 'invert dark:invert-0' : '',
              ]"
            />
            <UIcon
              v-else
              :name="item.icon"
              class="size-5 text-default"
            />
          </div>
          <div class="min-w-0">
            <ULink
              :to="item.url"
              target="_blank"
              class="font-semibold text-default hover:text-primary transition-colors"
            >
              {{ item.title }}
            </ULink>
            <p class="mt-2 text-sm leading-relaxed text-muted text-pretty">
              {{ item.description }}
            </p>
          </div>
        </div>
      </li>
    </ul>

    <div v-for="group in groups" :key="group.title" class="mt-8">
      <h3 class="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        <span
          class="flex size-7 items-center justify-center rounded-md bg-elevated/80 text-default ring-1 ring-inset ring-default/30"
        >
          <UIcon :name="group.icon" class="size-4" />
        </span>
        {{ group.title }}
      </h3>
      <ul class="mt-3 grid gap-3 sm:grid-cols-2">
        <li v-for="item in group.items" :key="item.title">
          <ULink
            :to="item.url"
            target="_blank"
            class="flex items-start gap-3 rounded-lg border border-default bg-elevated/20 px-4 py-3 outline-none transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              :class="[
                'flex shrink-0 items-center justify-center rounded-lg bg-elevated/80 ring-1 ring-inset ring-default/30',
                item.imageDark ? 'h-9 px-2' : 'size-9',
              ]"
            >
              <template v-if="item.image && item.imageDark">
                <img
                  :src="item.image"
                  alt=""
                  class="h-4 w-auto dark:hidden"
                />
                <img
                  :src="item.imageDark"
                  alt=""
                  class="hidden h-4 w-auto dark:block"
                />
              </template>
              <img
                v-else-if="item.image"
                :src="item.image"
                alt=""
                :class="[
                  'size-5 object-contain',
                  item.imageInvert ? 'invert dark:invert-0' : '',
                ]"
              />
              <UIcon
                v-else-if="item.icon"
                :name="item.icon"
                class="size-5 text-default"
              />
            </span>
            <span class="min-w-0">
              <span class="block font-semibold text-default">{{ item.title }}</span>
              <span class="mt-1 block text-sm leading-relaxed text-muted text-pretty">
                {{ item.description }}
              </span>
            </span>
          </ULink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  agentStackGroups,
  agentStackIntro,
  agentStackItems,
  type AgentStackGroup,
  type AgentStackItem,
} from "~/utils/aiPageContent";

interface Props {
  intro?: string;
  items?: AgentStackItem[];
  groups?: AgentStackGroup[];
}

const props = defineProps<Props>();

const introText = computed(() => props.intro ?? agentStackIntro);
const items = computed(() => props.items ?? agentStackItems);
const groups = computed(() => props.groups ?? agentStackGroups);
</script>