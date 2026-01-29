<template>
  <el-dialog
    title="巡视配置"
    :visible.sync="visibleProxy"
    width="520px"
    :close-on-click-modal="false"
    @close="onClose"
  >
    <el-form label-width="140px">
      <el-form-item label="单个表计停留时间">
        <div class="row">
          <el-slider
            v-model="form.stayTime"
            :min="stayRange[0]"
            :max="stayRange[1]"
            :step="1"
            style="flex: 1"
          />
          <el-input-number v-model="form.stayTime" :min="stayRange[0]" :max="stayRange[1]" :step="1" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="form.rectEnable">全景图叠加检测框</el-checkbox>
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="form.liveOsdEnable">全景图叠加OSD</el-checkbox>
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onOk">确定</el-button>
      <el-button @click="visibleProxy = false">取消</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'PresetDetDialog',
  props: {
    visible: { type: Boolean, default: false },
    stayRange: { type: Array, default: () => [1, 60] },
    value: {
      type: Object,
      default: () => ({
        stayTime: 3,
        rectEnable: true,
        liveOsdEnable: true
      })
    }
  },
  data() {
    return {
      form: { stayTime: 3, rectEnable: true, liveOsdEnable: true }
    }
  },
  computed: {
    visibleProxy: {
      get() {
        return this.visible
      },
      set(v) {
        this.$emit('update:visible', v)
      }
    }
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler(v) {
        this.form = {
          stayTime: Number(v?.stayTime ?? 3),
          rectEnable: !!v?.rectEnable,
          liveOsdEnable: !!v?.liveOsdEnable
        }
      }
    }
  },
  methods: {
    onOk() {
      this.$emit('confirm', { ...this.form })
      this.visibleProxy = false
    },
    onClose() {
      // noop
    }
  }
}
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>

