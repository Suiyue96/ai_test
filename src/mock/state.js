import { getMeterTypeLabel, METER_TYPE_OPTIONS } from '@/constants/meterTypes'

function nowId() {
  return Date.now() + Math.floor(Math.random() * 1000)
}

export const mockState = {
  capability: {
    presetDet: {
      meterType: '0,1,2,3,4,5,6,7,8',
      stayTime: [1, 60],
      maxAreaNum: 4
    }
  },
  config: {
    presetRecord: {
      scene: 0,
      mode: 1,
      meterType: [0, 1, 2],
      scanEnable: 0,
      afMode: 0,
      zoomRatio: 1.0
    },
    presetCruise: {
      cruiseEnable: 0,
      cruisePresetID: [],
      liveOsdEnable: 1,
      rectEnable: 1,
      stayTime: 3
    }
  },
  presets: [
    { presetID: 1, presetName: '设备1', type: 2, x: 4200, y: 3800, width: 900, height: 1200 },
    { presetID: 2, presetName: '设备2', type: 2, x: 5200, y: 3300, width: 860, height: 1100 },
    { presetID: 3, presetName: '设备3', type: 2, x: 6100, y: 3000, width: 840, height: 1000 }
  ],
  progress: {
    recordProgress: 0,
    cruiseProgress: 0
  },
  tasks: {
    scanTimer: null,
    cruiseTimer: null
  }
}

export function listPresets() {
  return mockState.presets.map((p) => ({
    ...p,
    typeLabel: getMeterTypeLabel(p.type),
    snapshotUrl: p.snapshotUrl || ''
  }))
}

export function startScan() {
  stopScan()
  mockState.config.presetRecord.scanEnable = 1
  mockState.progress.recordProgress = 0
  mockState.tasks.scanTimer = setInterval(() => {
    mockState.progress.recordProgress = Math.min(100, mockState.progress.recordProgress + 12)
    if (mockState.progress.recordProgress >= 100) {
      stopScan()
      // 扫描完成：模拟新增若干设备
      const base = mockState.presets.length
      for (let i = 0; i < 5; i++) {
        const id = base + i + 1
        const type = METER_TYPE_OPTIONS[(id - 1) % METER_TYPE_OPTIONS.length].value
        mockState.presets.push({
          presetID: id,
          presetName: `设备${id}`,
          type,
          x: 3000 + id * 70,
          y: 2600 + id * 55,
          width: 800,
          height: 1100,
          snapshotUrl: ''
        })
      }
    }
  }, 800)
}

export function stopScan() {
  mockState.config.presetRecord.scanEnable = 0
  if (mockState.tasks.scanTimer) clearInterval(mockState.tasks.scanTimer)
  mockState.tasks.scanTimer = null
}

export function startCruise(presetIds) {
  stopCruise()
  mockState.config.presetCruise.cruiseEnable = 1
  mockState.config.presetCruise.cruisePresetID = presetIds || []
  mockState.progress.cruiseProgress = 0
  mockState.tasks.cruiseTimer = setInterval(() => {
    mockState.progress.cruiseProgress = Math.min(100, mockState.progress.cruiseProgress + 10)
    if (mockState.progress.cruiseProgress >= 100) stopCruise()
  }, 900)
}

export function stopCruise() {
  mockState.config.presetCruise.cruiseEnable = 0
  if (mockState.tasks.cruiseTimer) clearInterval(mockState.tasks.cruiseTimer)
  mockState.tasks.cruiseTimer = null
}

export function upsertPreset(info) {
  const isEdit = !!info.presetID
  if (isEdit) {
    const idx = mockState.presets.findIndex((x) => x.presetID === info.presetID)
    if (idx >= 0) mockState.presets.splice(idx, 1, { ...mockState.presets[idx], ...info })
    return
  }
  const presetID = Math.max(0, ...mockState.presets.map((x) => x.presetID)) + 1
  mockState.presets.push({
    presetID,
    presetName: info.presetName,
    type: info.type,
    x: 5000,
    y: 5000,
    width: 900,
    height: 1200,
    snapshotUrl: ''
  })
}

export function removePreset(presetID) {
  mockState.presets = mockState.presets.filter((x) => x.presetID !== presetID)
}

export function fakeMoveToPreset(presetID) {
  const p = mockState.presets.find((x) => x.presetID === presetID)
  if (!p) return null
  // 模拟“聚焦后有抓拍图”
  p.snapshotUrl =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="160">
        <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#10b981"/>
        </linearGradient></defs>
        <rect width="100%" height="100%" fill="url(#g)"/>
        <text x="16" y="36" font-size="18" fill="#fff">抓拍图</text>
        <text x="16" y="66" font-size="14" fill="#fff">${p.presetName}</text>
        <text x="16" y="94" font-size="12" fill="#eaffff">${getMeterTypeLabel(p.type)}</text>
      </svg>`
    )
  return p
}

