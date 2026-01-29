<template>
  <el-drawer
    :title="title"
    :visible.sync="visibleProxy"
    size="520px"
    :with-header="true"
    :wrapper-closable="false"
    @close="onClose"
  >
    <div class="drawer-body">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="请在左侧调整云台至画面合适位置后，绘制检测框标注设备"
        class="mb12"
      />

      <el-button icon="el-icon-edit-outline" @click="$emit('draw')">绘制设备</el-button>

      <el-divider />

      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="设备名称" prop="presetName">
          <el-tooltip
            effect="dark"
            content="请输入长度为1~96个字符的名称(1个汉字占3个字符)"
            placement="top"
          >
            <el-input v-model.trim="form.presetName" placeholder="请输入" />
          </el-tooltip>
          <div class="hint">当前长度：{{ nameLen }}/96</div>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
            <el-option v-for="it in typeOptions" :key="it.value" :label="it.label" :value="it.value" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="isEdit && snapshotUrl" label="图片">
          <div class="shot">
            <img :src="snapshotUrl" alt="snapshot" />
          </div>
        </el-form-item>
      </el-form>
    </div>

    <div class="drawer-footer">
      <el-button type="primary" @click="onSave">确定</el-button>
      <el-button @click="visibleProxy = false">取消</el-button>
    </div>
  </el-drawer>
</template>

<script>
import { calcNameLen } from '@/utils/text'

export default {
  name: 'PresetDetDrawer',
  props: {
    visible: { type: Boolean, default: false },
    mode: { type: String, default: 'add' }, // add | edit
    value: {
      type: Object,
      default: () => ({ presetID: null, presetName: '', type: null, snapshotUrl: '' })
    },
    typeOptions: { type: Array, default: () => [] }
  },
  data() {
    const nameValidator = (rule, value, cb) => {
      const len = calcNameLen(value)
      if (!value || !String(value).trim()) return cb(new Error('请输入设备名称'))
      if (len < 1 || len > 96) return cb(new Error('请输入长度为1~96个字符的名称(1个汉字占3个字符)'))
      cb()
    }
    return {
      form: { presetID: null, presetName: '', type: null, snapshotUrl: '' },
      rules: {
        presetName: [{ validator: nameValidator, trigger: 'blur' }],
        type: [{ required: true, message: '请选择类型', trigger: 'change' }]
      }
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
    },
    isEdit() {
      return this.mode === 'edit'
    },
    title() {
      return this.isEdit ? '编辑设备' : '添加设备位置'
    },
    snapshotUrl() {
      return this.form.snapshotUrl || this.value?.snapshotUrl || ''
    },
    nameLen() {
      return calcNameLen(this.form.presetName)
    }
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler(v) {
        this.form = {
          presetID: v?.presetID ?? null,
          presetName: v?.presetName ?? '',
          type: v?.type ?? null,
          snapshotUrl: v?.snapshotUrl ?? ''
        }
        this.$nextTick(() => this.$refs.formRef && this.$refs.formRef.clearValidate())
      }
    }
  },
  methods: {
    onClose() {
      // noop
    },
    onSave() {
      this.$refs.formRef.validate((ok) => {
        if (!ok) return
        this.$emit('save', { ...this.form })
        this.visibleProxy = false
      })
    }
  }
}
</script>

<style scoped>
.drawer-body {
  padding: 14px;
}
.drawer-footer {
  position: sticky;
  bottom: 0;
  background: #fff;
  border-top: 1px solid #eef2f7;
  padding: 10px 14px;
  display: flex;
  justify-content: flex-start;
  gap: 10px;
}
.mb12 {
  margin-bottom: 12px;
}
.hint {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7a90;
}
.shot {
  width: 280px;
  height: 160px;
  border: 1px solid #e8eef5;
  border-radius: 4px;
  overflow: hidden;
  background: #0f172a;
}
.shot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>

