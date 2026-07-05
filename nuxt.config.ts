// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  modules: ['motion-v/nuxt'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'cmd+k — the command surface, pre-solved',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'A headless, statechart-driven command palette. Bind your own tools. Analog, spring-morphed, light.',
        },
      ],
    },
  },
})
