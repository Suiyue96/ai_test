export const METER_TYPE_OPTIONS = [
  { value: 0, label: '方形电流表、电压表（指针表）' },
  { value: 1, label: '数字表' },
  { value: 2, label: '指示灯' },
  { value: 3, label: '把手' },
  { value: 4, label: '旋钮' },
  { value: 5, label: '空气开关' },
  { value: 6, label: '压板（闸门）' },
  { value: 7, label: '钥匙旋钮' },
  { value: 8, label: '带电显示' }
]

export function getMeterTypeLabel(v) {
  const hit = METER_TYPE_OPTIONS.find((x) => x.value === v)
  return hit ? hit.label : String(v)
}

