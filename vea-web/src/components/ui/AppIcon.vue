<script lang="ts">
import { defineComponent, h } from 'vue'
import { ICONS } from './icons'

/**
 * 图标组件：输出与原型完全一致的 <svg> 结构（宽高、描边、class、aria-hidden）。
 * 图标集仅保留实际使用的 24 个，见 ./icons.ts。
 */
export default defineComponent({
  name: 'AppIcon',
  props: {
    name: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const definition = ICONS[props.name]
      if (!definition) return null
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        width: 17,
        height: 17,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 1.7,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        class: definition.className,
        'aria-hidden': 'true',
        innerHTML: definition.inner,
      })
    }
  },
})
</script>
