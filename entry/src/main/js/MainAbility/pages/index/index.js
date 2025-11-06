// pages/index/index.js
import router from '@system.router'
import state from '../common/state'

let _timer = null

function pad(n){ return n < 10 ? '0' + n : '' + n }
function formatHMS(ms){
    if (ms < 0) ms = 0
    const t = Math.floor(ms / 1000)
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60
    return `${pad(h)}:${pad(m)}:${pad(s)}`
}

function stopTicker(){ if (_timer){ clearInterval(_timer); _timer = null } }

/* Drive home UI entirely from globals so it survives navigation */
function startTicker(ctx){
    stopTicker()

    const now = Date.now()
    const running = !!globalThis.__isRunning
    const endAt   = Number(globalThis.__endAt) || 0

    if (!running || endAt <= now){
        // not running
        ctx.isRunning     = false
        ctx.runningHours  = 0
        ctx.showRemain    = false
        ctx.showSubtitle  = true
        ctx.remainingText = ''

        // water snapshot (keep goal if set, default to 8 cups)
        ctx.waterGoalCups = Number(globalThis.__waterGoalCups || state.waterGoalCups || ctx.waterGoalCups || 8)
        ctx.waterCups     = Number(globalThis.__waterCups     || state.waterCups     || ctx.waterCups     || 0)
        return
    }

    // running
    ctx.isRunning     = true
    ctx.runningHours  = Number(globalThis.__runningHours || state.runningHours || 0) || 0
    ctx.showSubtitle  = false
    ctx.showRemain    = true
    ctx.remainingText = formatHMS(endAt - now)

    // water (cups)
    ctx.waterGoalCups = Number(globalThis.__waterGoalCups || state.waterGoalCups || ctx.waterGoalCups || 8)
    ctx.waterCups     = Number(globalThis.__waterCups     || state.waterCups     || ctx.waterCups     || 0)

    _timer = setInterval(() => {
        const e = Number(globalThis.__endAt) || 0
        const r = !!globalThis.__isRunning
        const left = e - Date.now()

        if (!r || left <= 0){
            ctx.isRunning     = false
            ctx.runningHours  = 0
            ctx.showRemain    = false
            ctx.showSubtitle  = true
            ctx.remainingText = ''
            stopTicker()
            return
        }

        ctx.runningHours  = Number(globalThis.__runningHours || state.runningHours || 0) || 0
        ctx.remainingText = formatHMS(left)

        // keep water in sync
        ctx.waterGoalCups = Number(globalThis.__waterGoalCups || state.waterGoalCups || ctx.waterGoalCups || 8)
        ctx.waterCups     = Number(globalThis.__waterCups     || state.waterCups     || ctx.waterCups     || 0)
    }, 1000)
}

export default {
    data: {
        showRemain: false,
        showSubtitle: true,
        remainingText: '',
        isRunning: false,
        runningHours: 0,

        // water (cups)
        waterGoalCups: 8,  // default daily goal in cups
        waterCups: 0       // current cups drunk
    },

    // navigate to session
    goSession(hours) {
        state.selectedHours = Number(hours) || 0
        globalThis.__selectedHours = state.selectedHours
        router.replace({
            uri: 'pages/session/session',
            params: { hours: state.selectedHours }
        })
    },

    // open stats
    openStats() {
        router.replace({ uri: 'pages/stats/stats' })
    },

    // reset running session from index (also reset cups)
    resetFromIndex() {
        const defaultGoal = 8

        // clear globals
        globalThis.__isRunning     = false
        globalThis.__endAt         = 0
        globalThis.__runningHours  = 0
        globalThis.__waterCups     = 0
        globalThis.__waterGoalCups = defaultGoal

        // clear shared state
        state.isRunning      = false
        state.endAt          = 0
        state.runningHours   = 0
        state.waterCups      = 0
        state.waterGoalCups  = defaultGoal

        // local UI
        this.waterCups      = 0
        this.waterGoalCups  = defaultGoal

        startTicker(this)
    },

    // add or remove cups
    addCup(delta) {
       const currentGoal = Number(globalThis.__waterGoalCups || state.waterGoalCups || this.waterGoalCups || 8 );
       let cups = Number(globalThis.__waterCups || state.waterCups || this.waterCups || 0);

       cups += Number(delta) || 0;
       if(cups < 0)
       {
           cups = 0;
       }

       let goal = currentGoal;
       if((Number(delta) || 0) > 0 && cups > currentGoal){
           goal = cups;
       }
        globalThis.__waterGoalCups = goal
        globalThis.__waterCups     = cups
        state.waterGoalCups        = goal
        state.waterCups            = cups

        this.waterGoalCups = goal
        this.waterCups     = cups
    },

    onInit()   {
        startTicker(this)
    },
    onReady()  {
        startTicker(this)
    },
    onShow()   {
        startTicker(this)
    },
    onHide()   {
        stopTicker()
    },
    onDestroy(){
        stopTicker()
    }
}
