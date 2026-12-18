<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { basicSetup } from 'codemirror'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'

const props = defineProps({
  modelValue: { type: String, default: '' },
  filename: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const host = ref(null)
const language = new Compartment()
let view = null

function languageFor(filename) {
  const name = String(filename || '').toLowerCase()
  if (name.endsWith('.js') || name.endsWith('.mjs') || name.endsWith('.cjs')) return javascript()
  if (name.endsWith('.css')) return css()
  if (name.endsWith('.md')) return []
  return html()
}

onMounted(() => {
  view = new EditorView({
    parent: host.value,
    state: EditorState.create({
      doc: props.modelValue,
      extensions: [
        basicSetup,
        language.of(languageFor(props.filename)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) emit('update:modelValue', update.state.doc.toString())
        }),
        EditorView.theme({
          '&': { height: '100%', fontSize: '13px', backgroundColor: '#ffffff' },
          '.cm-scroller': {
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
            lineHeight: '1.6',
          },
          '.cm-gutters': {
            backgroundColor: '#ffffff',
            borderRight: '1px solid #f0f0f0',
            color: '#999999',
          },
        }),
      ],
    }),
  })
})

watch(
  () => props.modelValue,
  (value) => {
    if (!view || value === view.state.doc.toString()) return
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
  },
)

watch(
  () => props.filename,
  (value) => {
    if (!view) return
    view.dispatch({ effects: language.reconfigure(languageFor(value)) })
  },
)

onBeforeUnmount(() => {
  view?.destroy()
  view = null
})
</script>

<template>
  <div ref="host" class="code-editor"></div>
</template>
