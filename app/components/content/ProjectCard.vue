<template>
  <UCard
    :ui="{
      root: 'group ring-1 ring-inset ring-default/40 transition-[transform,box-shadow,ring-color] duration-200 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-safe:hover:-translate-y-0.5 hover:ring-primary/50 hover:shadow-md hover:shadow-primary/5',
    }"
  >
    <div class="flex items-start gap-4">
      <!-- Icon or custom image (e.g. project logo from public/) -->
      <div
        v-if="image || icon"
        class="flex items-center justify-center rounded-lg bg-elevated/80 p-2.5 ring-1 ring-inset ring-default/30 group-hover:bg-primary/10 group-hover:ring-primary/25 transition-[background-color,ring-color,opacity] duration-200 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] shrink-0"
      >
        <img
          v-if="image"
          :src="image"
          :alt="title"
          :class="[
            'size-5 object-contain transition-[opacity,filter] duration-200 group-hover:opacity-90',
            imageInvert
              ? 'invert dark:invert-0'
              : 'grayscale group-hover:grayscale-0',
          ]"
        />
        <UIcon
          v-else
          :name="icon"
          class="size-5 group-hover:text-primary transition-colors"
        />
      </div>
      <div class="flex flex-col gap-1">
        <ULink
          :to="url"
          target="_blank"
          class="font-semibold text-default hover:text-primary transition-colors"
        >
          {{ title }}
        </ULink>
        <p v-if="description" class="text-sm text-muted">
          {{ description }}
        </p>
        <div v-if="tags?.length" class="flex flex-wrap gap-2 mt-2">
          <UBadge
            v-for="tag in tags"
            :key="tag"
            color="neutral"
            variant="subtle"
            size="xs"
          >
            {{ tag }}
          </UBadge>
        </div>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
interface Props {
  title: string
  url: string
  /** Nuxt Icon collection name (e.g. i-simple-icons-github) */
  icon?: string
  /** Path under public/ or absolute URL for project logo */
  image?: string
  /** Invert logo in light mode (for monochrome white SVGs). When false, logo is grayscale until card hover. */
  imageInvert?: boolean
  description?: string
  tags?: string[]
}

const {
  title,
  url,
  icon = '',
  image = '',
  imageInvert = true,
  description = '',
  tags = [],
} = defineProps<Props>()
</script>
