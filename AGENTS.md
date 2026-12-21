# Fasting App Lite

SportWatch intermittent fasting timer. Choose a 16/8, 18/6 or 20/4 plan, start a countdown on the session page, follow the remaining time and a water cup counter on the index page, and see completed fasts per plan on the stats page. Part of the [Explore-In-HMOS sample catalog](https://github.com/Explore-In-HMOS/hmos-index).

## Project

| | |
|---|---|
| Platform | SportWatch, `deviceType: ["liteWearable"]` in `entry/src/main/config.json` |
| Language | JavaScript with HML and CSS (lite JS framework, FA model). Not ArkTS: there is no `.ets` code and no `module.json5` |
| SDK | HarmonyOS 5.0.0(12), compatible; no target set (`build-profile.json5`) |
| System modules | `@ohos.router` only |
| Permissions | None |
| Tested on | SportWatch devices listed in the README: Huawei Watch GT 4/5/6, GT 4/5 Pro, Watch Fit 3/4, Watch D2, Watch Ultimate |

## Layout

| Path | Role |
|---|---|
| `entry/src/main/js/MainAbility/pages/index/index.js` | Plan choice, live remaining time, water counter, reset |
| `entry/src/main/js/MainAbility/pages/session/session.js` | Start and stop, countdown, completion counters |
| `entry/src/main/js/MainAbility/pages/stats/stats.js` | Completed counts and the current plan |
| `entry/src/main/js/MainAbility/pages/common/state.js` | Shared state object |
| `entry/src/main/config.json` | App and module config: bundle name, device type, page list |

## State and timers

- State is kept twice: in the `state.js` module and in `globalThis.__*` fields (`__endAt`, `__isRunning`, `__runningHours`, `__selectedHours`, `__waterCups`, `__waterGoalCups`, `__completed16/18/20`). Update both.
- Nothing is saved to storage: closing the app loses the running fast and the counters.
- Time left is always `endAt - Date.now()`, so it stays right across pages.
- Completion is counted only by the ticker in `session.js`, which stops when that page is left.
- For a quick check set `QUICK_TEST` to `true` in `session.js` (2 second fast), and set it back before committing.

## Build and run

1. Open the repository root in DevEco Studio 6.0 or later (`modelVersion` in `hvigor/hvigor-config.json5`) and let it sync.
2. Signing: `signingConfigs` in `build-profile.json5` is empty on purpose. Use File > Project Structure > Signing Configs, or a manual profile with the watch UDID.
3. Build: Build > Build Hap(s), or `hvigorw assembleHap --mode module -p product=default` with the DevEco command line tools.
4. Run on the SportWatch emulator or a physical watch: [Run on a SportWatch](https://github.com/Explore-In-HMOS/hmos-index/blob/main/docs/GETTING_STARTED.md#6-run-on-a-sportwatch).

## Conventions

- Lite JS only: no `@kit.*` imports and no ArkUI components. The only import is `@ohos.router`.
- Every page must be listed in `module.js[].pages` of `config.json`; the route is that exact string, including case.
- Clear the page interval in `onHide` and `onDestroy`, as the existing pages do.
- Write "SportWatch" in this repo, not "Lite Wearable". Keep `liteWearable` in `config.json` and `lite_wearable` in the bundle name: they are identifiers.
- Write "HarmonyOS", never "HarmonyOS NEXT" or "Harmony OS".
- The first line of `README.md` is the catalog index note; keep it first.
- Never commit signing material (`*.p12`, `*.cer`, `*.p7b`).
- License: MIT, `Copyright (c) <year> Explore-In-HMOS`.
