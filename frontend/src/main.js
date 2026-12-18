import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './http-client.js'

const app = createApp(App)

app.use(router)

app.mount('#app')
