export default {
    selectedHours: 0,  // last chosen plan hours
    endAt: 0,          // epoch ms target time
    isRunning: false,  // global running flag
    runningHours: 0,    // hours of the currently running session
    startedAt: 0,

    // totals
    completedFasts: 0,
    totalFastingMs: 0,

    // per-plan counters
    completed16: 0,
    completed18: 0,
    completed20:0
}