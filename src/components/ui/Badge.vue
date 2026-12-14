<script setup lang="ts">
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import { badgeVariants } from './badgeVariants'

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'

interface Props extends PrimitiveProps {
  variant?: BadgeVariant
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  as: 'span',
  variant: 'default',
  class: undefined,
})
</script>

<template>
  <Primitive
    data-slot="badge"
    :data-variant="variant"
    :as="as"
    :class="cn(badgeVariants({ variant }), props.class)"
    v-bind="$attrs"
  >
    <slot />
  </Primitive>
</template>
