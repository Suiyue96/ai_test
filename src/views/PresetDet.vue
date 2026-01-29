<template>
  <div class="page">
    <div class="left-stage">
      <div class="video-placeholder">
        视频播放区域（本 demo 用占位区模拟 OCX/插件播放器）
      </div>

      <div class="bottom-tools">
        <div class="tools-inner">
          <div class="kpi-chip">模式：{{ scanModeLabel }}</div>
          <div class="kpi-chip">扫描倍率：{{ record.zoomRatio.toFixed(1) }}</div>
          <el-checkbox v-model="displayDetBox">显示检测框</el-checkbox>
          <el-button size="mini" :disabled="scanMode !== 0" @click="markLimit('leftUp')">左上限位</el-button>
          <el-button size="mini" :disabled="scanMode !== 0" @click="markLimit('rightDown')">右下限位</el-button>
          <el-button size="mini" @click="openDrawer('add')">添加设备</el-button>
        </div>
      </div>
    </div>

    <div class="right-panel">
      <div class="panel-section">
        <div class="section-title">
          <span>扫描参数</span>
          <span class="muted">室内智能巡视</span>
        </div>
        <el-form label-width="92px" size="small">
          <el-form-item label="检测场景">
            <el-radio-group v-model="record.scene" disabled>
              <el-radio :label="0">室内场景</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="检测设备类型">
            <el-select v-model="record.meterType" multiple collapse-tags style="width: 100%" placeholder="请选择">
              <el-option v-for="it in supportedTypeOptions" :key="it.value" :label="it.label" :value="it.value" />
            </el-select>
            <div class="muted tiny">
              已选 {{ record.meterType.length }} 项：{{ selectedTypeText }}
            </div>
          </el-form-item>

          <el-form-item label="扫描自动聚焦">
            <el-checkbox v-model="afEnabled">扫描自动聚焦</el-checkbox>
            <el-tooltip
              effect="dark"
              placement="top"
              content="扫描过程中聚焦会延长扫描时间，且小概率出现虚焦，降低检出率，建议物距4米以内时不触发聚焦"
            >
              <i class="el-icon-question muted" style="margin-left: 6px"></i>
            </el-tooltip>
          </el-form-item>

          <el-form-item label="扫描倍率">
            <div class="row">
              <el-slider v-model="record.zoomRatio" :min="1" :max="5" :step="0.1" style="flex: 1" />
              <el-input-number v-model="record.zoomRatio" :min="1" :max="5" :step="0.1" :precision="1" />
              <el-button size="mini" @click="onPreviewZoom">预览</el-button>
            </div>
            <div class="muted tiny">表计在合适的倍率下会被识别，请点击“预览”查看效果</div>
          </el-form-item>

          <el-form-item label="扫描方式">
            <el-radio-group v-model="scanMode">
              <el-radio :label="1">自动识别</el-radio>
              <el-radio :label="0">限定角度</el-radio>
              <el-radio :label="2">限定区域</el-radio>
            </el-radio-group>
            <div class="muted tiny">
              1.自动识别：对全部角度存在的设备进行识别检测，耗时较长 2.限定角度：对限定角度内的设备进行识别检测
              3.限定区域：对区域识别，设备在不同区域时将不会重复上报
            </div>
          </el-form-item>
        </el-form>
      </div>

      <div class="panel-section">
        <div class="section-title">
          <span>扫描操作</span>
          <span class="muted">{{ scanEnable ? '扫描中' : '空闲' }}</span>
        </div>
        <div class="row">
          <el-button
            :type="scanEnable ? 'default' : 'primary'"
            :disabled="cruiseEnable"
            @click="toggleScan"
          >
            {{ scanEnable ? '停止扫描' : '开始扫描' }}
          </el-button>
          <div v-if="scanEnable || recordProgress > 0" style="flex: 1">
            <el-progress :percentage="recordProgress" :status="recordProgress >= 100 ? 'success' : undefined" />
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-title">
          <span>图片复检</span>
        </div>
        <div class="row">
          <el-button :disabled="false" @click="exportImages">图片复检</el-button>
          <el-tooltip effect="dark" placement="top" content="导出扫描到的表计设备抓拍图, 您可以对表计设备的扫描结果进行复核">
            <i class="el-icon-question muted"></i>
          </el-tooltip>
        </div>
      </div>

      <div class="panel-section" style="flex: 1; overflow: auto">
        <div class="section-title">
          <span>设备位置列表</span>
          <div class="row">
            <el-button icon="el-icon-plus" size="mini" @click="openDrawer('add')">添加</el-button>
            <el-button size="mini" @click="openCruiseConfig">巡视配置</el-button>
          </div>
        </div>

        <el-table
          :data="tableData"
          size="mini"
          border
          style="width: 100%"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="44" />
          <el-table-column label="编号" width="60">
            <template slot-scope="{ $index }">
              {{ $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="presetName" label="设备名称" min-width="120" />
          <el-table-column prop="typeLabel" label="类型" min-width="140" />
          <el-table-column label="操作" width="140" fixed="right">
            <template slot-scope="{ row }">
              <el-button type="text" size="mini" :disabled="cruiseEnable" @click="onFocus(row)">聚焦</el-button>
              <el-button type="text" size="mini" :disabled="cruiseEnable" @click="onEdit(row)">编辑</el-button>
              <el-button type="text" size="mini" :disabled="cruiseEnable" @click="onDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="section-title" style="margin-top: 12px">
          <span>巡视操作</span>
          <span class="muted">{{ cruiseEnable ? '巡视中' : '空闲' }}</span>
        </div>
        <div class="row">
          <el-button
            :type="cruiseEnable ? 'default' : 'primary'"
            :disabled="scanEnable"
            @click="toggleCruise"
          >
            {{ cruiseEnable ? '停止巡视' : '巡视' }}
          </el-button>
          <div v-if="cruiseEnable || cruiseProgress > 0" style="flex: 1">
            <el-progress :percentage="cruiseProgress" :status="cruiseProgress >= 100 ? 'success' : undefined" />
          </div>
        </div>
      </div>
    </div>

    <preset-det-drawer
      :visible.sync="drawerVisible"
      :mode="drawerMode"
      :value="drawerValue"
      :type-options="supportedTypeOptions"
      @save="savePreset"
      @draw="fakeDraw"
    />

    <preset-det-dialog
      :visible.sync="dialogVisible"
      :stay-range="stayRange"
      :value="cruiseForm"
      @confirm="confirmCruiseConfig"
    />
  </div>
</template>

<script>
import PresetDetDrawer from '@/components/PresetDetDrawer.vue'
import PresetDetDialog from '@/components/PresetDetDialog.vue'
import { joinTypeLabels } from '@/utils/text'
import { METER_TYPE_OPTIONS, getMeterTypeLabel } from '@/constants/meterTypes'

export default {
  name: 'PresetDetView',
  components: { PresetDetDrawer, PresetDetDialog },
  data() {
    return {
      capability: null,
      stayRange: [1, 60],
      supportedTypeOptions: [],

      record: {
        scene: 0,
        mode: 1,
        meterType: [],
        scanEnable: 0,
        afMode: 0,
        zoomRatio: 1.0
      },
      cruiseForm: {
        stayTime: 3,
        rectEnable: true,
        liveOsdEnable: true
      },
      displayDetBox: true,

      tableData: [],
      selectedIds: [],

      recordProgress: 0,
      cruiseProgress: 0,
      pollTimer: null,

      cruiseEnableFlag: false,

      drawerVisible: false,
      drawerMode: 'add',
      drawerValue: { presetID: null, presetName: '', type: null, snapshotUrl: '' },

      dialogVisible: false
    }
  },
  computed: {
    scanEnable() {
      return this.record.scanEnable === 1
    },
    cruiseEnable() {
      return this.cruiseEnableFlag === true
    },
    afEnabled: {
      get() {
        return this.record.afMode === 1
      },
      set(v) {
        this.record.afMode = v ? 1 : 0
      }
    },
    scanMode: {
      get() {
        // 文档：mode(0:限位扫描 1:全景扫描 2:限定区域)；界面：自动识别/限定角度/限定区域
        return this.record.mode
      },
      set(v) {
        this.record.mode = v
      }
    },
    scanModeLabel() {
      return this.scanMode === 0 ? '限定角度' : this.scanMode === 2 ? '限定区域' : '自动识别'
    },
    selectedTypeText() {
      const labels = this.record.meterType.map((v) => getMeterTypeLabel(v))
      return joinTypeLabels(labels)
    }
  },
  created() {
    this.cruiseEnableFlag = false
    this.init()
  },
  beforeDestroy() {
    this.stopPolling()
  },
  methods: {
    async init() {
      await this.loadCapability()
      await this.loadConfig()
      this.startPolling()
    },
    async loadCapability() {
      const res = await this.$http.get('/mock/itgt/capability')
      if (res.code !== 0) return this.$message.error(res.message || '能力获取失败')
      this.capability = res.data
      const meterTypeStr = res.data?.presetDet?.meterType || '0,1,2,3,4,5,6,7,8'
      const allow = meterTypeStr
        .split(',')
        .map((x) => Number(x))
        .filter((x) => !Number.isNaN(x))
      this.supportedTypeOptions = METER_TYPE_OPTIONS.filter((x) => allow.includes(x.value))
      this.stayRange = res.data?.presetDet?.stayTime || [1, 60]
    },
    async loadConfig() {
      const res = await this.$http.get('/mock/preset-det/config')
      if (res.code !== 0) return this.$message.error(res.message || '配置获取失败')
      const data = res.data || {}
      this.record = { ...this.record, ...(data.presetRecord || {}) }
      const cruise = data.presetCruise || {}
      this.cruiseEnableFlag = cruise.cruiseEnable === 1
      this.cruiseForm = {
        stayTime: Number(cruise.stayTime ?? 3),
        rectEnable: (cruise.rectEnable ?? 1) === 1,
        liveOsdEnable: (cruise.liveOsdEnable ?? 1) === 1
      }
      this.tableData = data?.presetModify?.presetInfo || []
    },
    startPolling() {
      this.stopPolling()
      this.pollTimer = setInterval(this.pollProgress, 3000)
      this.pollProgress()
    },
    stopPolling() {
      if (this.pollTimer) clearInterval(this.pollTimer)
      this.pollTimer = null
    },
    async pollProgress() {
      const res = await this.$http.get('/mock/preset-det/progress')
      if (res.code !== 0) return
      this.recordProgress = Number(res.data?.recordProgress || 0)
      this.cruiseProgress = Number(res.data?.cruiseProgress || 0)
      // 扫描完成后刷新列表
      if (this.recordProgress >= 100 && this.scanEnable === false) {
        await this.loadConfig()
      }
      // 巡视完成后刷新状态
      if (this.cruiseProgress >= 100 && this.cruiseEnableFlag === true) {
        await this.loadConfig()
      }
    },
    onSelectionChange(rows) {
      this.selectedIds = (rows || []).map((r) => r.presetID)
    },
    openDrawer(mode) {
      this.drawerMode = mode
      if (mode === 'add') {
        this.drawerValue = { presetID: null, presetName: '', type: null, snapshotUrl: '' }
      }
      this.drawerVisible = true
    },
    openCruiseConfig() {
      this.dialogVisible = true
    },
    async confirmCruiseConfig(cfg) {
      this.cruiseForm = { ...cfg }
      if (this.cruiseEnableFlag) return
      // 仅保存配置，不自动开始；开始由“巡视”按钮触发
      this.$message.success('巡视配置已保存（demo）')
    },
    async savePreset(p) {
      const res = await this.$http.post('/mock/preset-det/preset/upsert', p)
      if (res.code !== 0) return this.$message.error(res.message || '保存失败')
      this.$message.success('保存成功')
      await this.loadConfig()
    },
    async onDelete(row) {
      this.$confirm(`确认删除“${row.presetName}”？`, '提示', { type: 'warning' })
        .then(async () => {
          const res = await this.$http.post('/mock/preset-det/preset/delete', { presetID: row.presetID })
          if (res.code !== 0) return this.$message.error(res.message || '删除失败')
          this.$message.success('删除成功')
          await this.loadConfig()
        })
        .catch(() => {})
    },
    async onFocus(row) {
      const res = await this.$http.post('/mock/preset-det/preset/move', { presetID: row.presetID })
      if (res.code !== 0) return this.$message.error(res.message || '跳转失败')
      const hit = this.tableData.find((x) => x.presetID === row.presetID)
      if (hit) hit.snapshotUrl = res.data?.snapshotUrl || ''
      this.$message.success('已聚焦到该设备（demo）')
    },
    async onEdit(row) {
      await this.onFocus(row)
      this.drawerMode = 'edit'
      this.drawerValue = {
        presetID: row.presetID,
        presetName: row.presetName,
        type: row.type,
        snapshotUrl: row.snapshotUrl || ''
      }
      this.drawerVisible = true
    },
    async toggleScan() {
      if (this.scanEnable) {
        await this.$http.post('/mock/preset-det/scan/stop')
        await this.loadConfig()
        return
      }
      const res = await this.$http.post('/mock/preset-det/scan/start', {
        mode: this.record.mode,
        meterType: this.record.meterType,
        afMode: this.record.afMode,
        zoomRatio: this.record.zoomRatio
      })
      if (res.code !== 0) return this.$message.error(res.message || '启动扫描失败')
      this.$message.success('开始扫描（demo）')
      await this.loadConfig()
    },
    async toggleCruise() {
      if (this.cruiseEnableFlag) {
        await this.$http.post('/mock/preset-det/cruise/stop')
        await this.loadConfig()
        return
      }
      // 如果没选设备，按文档提示
      if (!this.selectedIds.length) return this.$message.warning('请先勾选需要巡视的设备')
      const payload = {
        cruisePresetID: this.selectedIds,
        stayTime: Number(this.cruiseForm.stayTime || 3),
        rectEnable: this.cruiseForm.rectEnable ? 1 : 0,
        liveOsdEnable: this.cruiseForm.liveOsdEnable ? 1 : 0
      }
      const res = await this.$http.post('/mock/preset-det/cruise/start', payload)
      if (res.code !== 0) return this.$message.error(res.message || '启动巡视失败')
      this.$message.success('开始巡视（demo）')
      await this.loadConfig()
    },
    async onPreviewZoom() {
      const res = await this.$http.post('/mock/preset-det/preview', {
        zoomRatio: this.record.zoomRatio,
        displayDetBox: this.displayDetBox ? 1 : 0
      })
      if (res.code !== 0) return this.$message.error(res.message || '预览失败')
      this.$message.success('已预览倍率（demo）')
    },
    exportImages() {
      this.$message.info('已模拟导出 presetPics.tar（demo，不生成文件）')
    },
    markLimit(which) {
      this.$message.info(which === 'leftUp' ? '已记录左上限位（demo）' : '已记录右下限位（demo）')
    },
    fakeDraw() {
      this.$message.info('已进入绘制模式（demo：未实现视频叠加绘制）')
    }
  }
}
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tiny {
  margin-top: 6px;
  font-size: 12px;
}
</style>

