import axios from 'axios'

export const http = axios.create({
  baseURL: '/',
  timeout: 15000
})

http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      '请求失败'
    // eslint-disable-next-line no-console
    console.error('[http error]', msg, err)
    return Promise.reject(err)
  }
)

