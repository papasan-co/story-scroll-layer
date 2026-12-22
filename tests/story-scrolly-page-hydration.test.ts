/**
 * Edge renders story pages on the server, where there is no window width, then hydrates them in the
 * browser. A scene's responsiveCardMode must still reach #scrolly's data-au-card-mode (the CSS keys
 * the phone layout on it) after hydration: Vue does not correct attribute mismatches when it
 * hydrates, so the browser's first render has to match the server's and the width arrives on mount.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import StoryScrollyPage from '../app/components/storytime/StoryScrollyPage.vue'
import type { StoryScene } from '../app/types/storytime/scenes'

const scenes: StoryScene[] = ['one', 'two'].map((name, index) => ({
  id: `${index}aaaaaaa-1111-1111-1111-111111111111`,
  key: `scene-${name}`,
  layout: 'split',
  cardMode: 'side-by-side',
  responsiveCardMode: 'viewport-stack',
  responsiveBreakpoint: 1023,
  visual: { podSlug: 'hero', props: {} },
  articles: [{ align: 'left', blocks: [{ type: 'copy', props: { paragraphs: [`Scene ${name}`] } }] }],
})) as StoryScene[]

const setWidth = (value: number) => Object.defineProperty(window, 'innerWidth', { configurable: true, value })
afterEach(() => { setWidth(1440); document.body.innerHTML = '' })

describe('StoryScrollyPage hydration', () => {
  it('applies a responsive card mode after hydrating server HTML on a phone', async () => {
    setWidth(0) // the server has no window width
    const html = await renderToString(createSSRApp(StoryScrollyPage, { scenes, controls: false }))
    expect(html).toContain('data-au-card-mode="side-by-side"')

    setWidth(390)
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    createSSRApp(StoryScrollyPage, { scenes, controls: false }).mount(host)
    await nextTick(); await nextTick()

    const scrolly = host.querySelector('#scrolly')
    expect(scrolly?.getAttribute('data-au-card-mode')).toBe('viewport-stack')
    expect(scrolly?.getAttribute('data-au-force-viewport-card-stack')).toBe('true')
  })
})
