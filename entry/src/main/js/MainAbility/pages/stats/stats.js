// pages/stats/stats.js
import router from '@ohos.router'
import state from '../common/state'

function pad(n) {
    return n < 10 ? `0${n}` : `${n}`;
}
function formatHMS(ms){
    if (ms < 0) {
        ms = 0
    }
    const t = Math.floor(ms / 1000)
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60
    return `${pad(h)}:${pad(m)}:${pad(s)}`
}

export default {
    data: {
        completed16: 0,
        completed18: 0,
        completed20: 0,

        // running snapshot
        isRunning: false,
        runningHours: 0,
        remaining: '00:00:00'
    },

    onInit() {
        // per-plan counters
        this.completed16 = Number(state.completed16 || globalThis.__completed16 || 0)
        this.completed18 = Number(state.completed18 || globalThis.__completed18 || 0)
        this.completed20 = Number(state.completed20 || globalThis.__completed20 || 0)

        // running snapshot (no live ticker yet)
        const endAt = Number(globalThis.__endAt) || 0
        this.isRunning   = !!globalThis.__isRunning && endAt > Date.now()
        this.runningHours = Number(state.runningHours || globalThis.__runningHours || 0) || 0
        this.remaining    = this.isRunning ? formatHMS(endAt - Date.now()) : '00:00:00'
    },

    goBack() {
        router.replace({ uri: 'pages/index/index' })
    }
}
