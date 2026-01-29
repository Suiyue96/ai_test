export function calcNameLen(str) {
  if (!str) return 0
  let n = 0
  for (const ch of String(str)) {
    const code = ch.charCodeAt(0)
    // 按需求：1个汉字占3个字符；这里用“非 ASCII”近似为汉字/全角
    n += code > 255 ? 3 : 1
  }
  return n
}

export function joinTypeLabels(labels) {
  return (labels || []).filter(Boolean).join('、')
}

