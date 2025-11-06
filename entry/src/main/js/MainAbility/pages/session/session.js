// pages/session/session.js
import router from '@system.router'
import state from '../common/state'

let _timer = null

// Quick Test
const QUICK_TEST = false
const TEST_DURATION_MS = 2000

function pad(n){ return n < 10 ? '0' + n : '' + n }
function formatHMS(ms){
    if (ms < 0) ms = 0
    const t = Math.floor(ms / 1000)
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60
    return `${pad(h)}:${pad(m)}:${pad(s)}`
}

// Returns planned duration in ms respecting QUICK_TEST
function planDurationMs(hours){
    return QUICK_TEST ? TEST_DURATION_MS : (hours * 3600 * 1000)
}

function startSessionTicker(ctx) {
    if (_timer) { clearInterval(_timer); _timer = null }
    if (!ctx.endAt || !ctx.selectedHours) return

    ctx.remainingText = formatHMS(ctx.endAt - Date.now())
    ctx.isRunning = true

    _timer = setInterval(() => {
        const left = ctx.endAt - Date.now()
        if (left <= 0) {
            // Count this completed fast per plan
            switch (Number(ctx.selectedHours)) {
                case 16:
                    state.completed16 = (state.completed16 || 0) + 1
                    globalThis.__completed16 = state.completed16
                    break
                case 18:
                    state.completed18 = (state.completed18 || 0) + 1
                    globalThis.__completed18 = state.completed18
                    break
                case 20:
                    state.completed20 = (state.completed20 || 0) + 1
                    globalThis.__completed20 = state.completed20
                    break
                default:
                    break
            }

            ctx.remainingText = '00:00:00'
            ctx.isRunning = false

            // Clear global running flags
            state.isRunning = false
            state.endAt = 0
            state.runningHours = 0
            globalThis.__isRunning = false
            globalThis.__endAt = 0
            globalThis.__runningHours = 0

            clearInterval(_timer); _timer = null
            return
        }
        ctx.remainingText = formatHMS(left)
    }, 1000)
}

export default {
    data: {
        selectedHours: 0,
        endAt: 0,
        remainingText: '00:00:00',
        isRunning: false
    },

    onInit(options) {
        // Resolve selected plan hours from multiple sources
        const fromParams = Number(options && options.params && options.params.hours)
        const fromGlobal = Number(globalThis.__selectedHours)
        const fromState  = Number(state && state.selectedHours)
        const hrs = [fromParams, fromGlobal, fromState].find(v => Number.isFinite(v) && v > 0 && v <= 24) || 0
        this.selectedHours = hrs

        const now = Date.now()

        // Read any running session info (endAt + which plan is running)
        const gRunning = !!globalThis.__isRunning && Number(globalThis.__endAt) > now
        const gEndAt   = Number(globalThis.__endAt) || 0
        const gHours   = Number(globalThis.__runningHours) || 0

        const sRunning = !!state.isRunning && state.endAt > now
        const sEndAt   = sRunning ? state.endAt : 0
        const sHours   = Number(state.runningHours) || 0

        const runningEndAt = gRunning ? gEndAt : sEndAt
        const runningHours = gRunning ? gHours  : sHours

        // Attach only if the opened plan matches the currently running plan
        if (runningEndAt && runningHours === this.selectedHours) {
            this.endAt = runningEndAt
            startSessionTicker(this)
            return
        }

        // Show planned duration (uses QUICK_TEST when true)
        this.remainingText = hrs ? formatHMS(planDurationMs(hrs)) : '00:00:00'
        this.isRunning = false
        this.endAt = 0

        if (_timer) { clearInterval(_timer); _timer = null }
    },

    start() {
        if (this.isRunning || !this.selectedHours) return

        const now = Date.now()
        // Use 2 seconds when QUICK_TEST is true
        this.endAt = now + planDurationMs(this.selectedHours)

        // Persist globally and in shared state
        state.endAt = this.endAt
        state.isRunning = true
        state.selectedHours = this.selectedHours
        state.runningHours = this.selectedHours

        globalThis.__selectedHours = this.selectedHours
        globalThis.__endAt = this.endAt
        globalThis.__isRunning = true
        globalThis.__runningHours = this.selectedHours

        startSessionTicker(this)
    },

    stop() {
        if (_timer) { clearInterval(_timer); _timer = null }
        this.isRunning = false
        this.endAt = 0

        state.isRunning = false
        state.endAt = 0
        state.runningHours = 0

        globalThis.__isRunning = false
        globalThis.__endAt = 0
        globalThis.__runningHours = 0

        // Reset display to planned duration (2s if QUICK_TEST)
        this.remainingText = this.selectedHours
            ? formatHMS(planDurationMs(this.selectedHours))
            : '00:00:00'
    },

    goBack() {
        if (_timer) { clearInterval(_timer); _timer = null }
        this.isRunning = false
        router.replace({ uri: 'pages/index/index' })
    },

    onHide()   {
        if (_timer) {
        clearInterval(_timer);
        _timer = null
        }
    },
    onDestroy(){
        if (_timer) {
            clearInterval(_timer);
            _timer = null
        }
    }
}
