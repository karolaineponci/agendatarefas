import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { pt } from 'vuetify/locale';

export default createVuetify({
  components,
  directives,
  locale: { locale: 'pt', fallback: 'pt', messages: { pt } },
  theme: {
    defaultTheme: 'agendatarefas',
    themes: {
      agendatarefas: {
        dark: false,
        colors: {
          primary: '#1D4ED8',
          secondary: '#0B2A6F',
          background: '#F3F6FC',
          surface: '#FFFFFF',
          error: '#C62828',
          success: '#2E7D32',
          warning: '#B45309',
          info: '#0369A1'
        }
      }
    }
  },
  defaults: {
    VBtn: { class: 'text-none', rounded: 'lg' },
    VCard: { rounded: 'lg' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable' }
  }
});
