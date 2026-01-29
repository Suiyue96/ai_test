import MockAdapter from 'axios-mock-adapter'
import { http } from '@/services/http'
import {
  fakeMoveToPreset,
  listPresets,
  mockState,
  removePreset,
  startCruise,
  startScan,
  stopCruise,
  stopScan,
  upsertPreset
} from './state'

const mock = new MockAdapter(http, { delayResponse: 350 })

function ok(data) {
  return [200, { code: 0, message: 'OK', data }]
}

function bad(message, code = 1) {
  return [200, { code, message, data: null }]
}

// 能力集（文档中提到 getItgtCapability）
mock.onGet('/mock/itgt/capability').reply(() => ok(mockState.capability))

// 查询配置 + 列表（对应 GET /SDCAPI/.../MeterDet）
mock.onGet('/mock/preset-det/config').reply(() => {
  const presetModify = {
    presetInfoNum: mockState.presets.length,
    presetInfo: listPresets()
  }
  return ok({
    ...mockState.config,
    presetModify,
    preview: { zoomRatio: mockState.config.presetRecord.zoomRatio, displayDetBox: 1 }
  })
})

// 开始/停止扫描（对应 PUT operateID=0）
mock.onPost('/mock/preset-det/scan/start').reply(() => {
  if (mockState.config.presetCruise.cruiseEnable) return bad('巡视中禁止开始扫描')
  startScan()
  return ok(true)
})

mock.onPost('/mock/preset-det/scan/stop').reply(() => {
  stopScan()
  return ok(true)
})

// 巡视（对应 PUT operateID=1）
mock.onPost('/mock/preset-det/cruise/start').reply((cfg) => {
  if (mockState.config.presetRecord.scanEnable) return bad('扫描中禁止开始巡视')
  const body = JSON.parse(cfg.data || '{}')
  const ids = body?.cruisePresetID || []
  if (!ids.length) return bad('请先勾选需要巡视的设备')
  mockState.config.presetCruise = {
    ...mockState.config.presetCruise,
    ...body,
    cruiseEnable: 1
  }
  startCruise(ids)
  return ok(true)
})

mock.onPost('/mock/preset-det/cruise/stop').reply(() => {
  stopCruise()
  return ok(true)
})

// 进度（对应 GET /SDCAPI/.../MeterDetProgress）
mock.onGet('/mock/preset-det/progress').reply(() => ok({ ...mockState.progress }))

// 设备列表 CRUD（对应 operateID=3 的增删改）
mock.onPost('/mock/preset-det/preset/upsert').reply((cfg) => {
  if (mockState.config.presetCruise.cruiseEnable) return bad('巡视中禁止编辑')
  const body = JSON.parse(cfg.data || '{}')
  upsertPreset(body)
  return ok(true)
})

mock.onPost('/mock/preset-det/preset/delete').reply((cfg) => {
  if (mockState.config.presetCruise.cruiseEnable) return bad('巡视中禁止删除')
  const body = JSON.parse(cfg.data || '{}')
  removePreset(body.presetID)
  return ok(true)
})

// 聚焦/跳转（对应 Move 接口）
mock.onPost('/mock/preset-det/preset/move').reply((cfg) => {
  if (mockState.config.presetCruise.cruiseEnable) return bad('巡视中禁止跳转')
  const body = JSON.parse(cfg.data || '{}')
  const p = fakeMoveToPreset(body.presetID)
  if (!p) return bad('设备不存在')
  return ok({ presetID: p.presetID, snapshotUrl: p.snapshotUrl })
})

// 预览倍率（对应 operateID=6）
mock.onPost('/mock/preset-det/preview').reply((cfg) => {
  const body = JSON.parse(cfg.data || '{}')
  const zoomRatio = Number(body.zoomRatio || 1.0)
  mockState.config.presetRecord.zoomRatio = zoomRatio
  return ok(true)
})

