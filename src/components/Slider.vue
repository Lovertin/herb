<template>
  <el-row class="attr-slider vertical-center">
    <el-col
      :span="5"
      class="vertical-center"
      style="padding-left: 5px;"
    >
      <el-tooltip
        effect="dark"
        :content="detail"
        placement="top-start"
      >
        <div class="slider-label">{{label}}</div>
      </el-tooltip>
    </el-col>
    <el-col
      class="slider-container vertical-center"
      :span="19"
    >
      <el-slider
        :value="value"
        range
        :min="range[0]"
        :max="range[1]"
        :disabled="disabled"
        @input="valueChange"
      >
      </el-slider>
    </el-col>
  </el-row>
</template>
<script>
export default {
  props: {
    label: {
      type: String,
      default: "attribute",
    },
    detail: {
      type: String,
      default: "This is an attribute",
    },
    range: {
      type: Array,
      default: () => [0, 100],
    },
    value: {
      type: Array,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },

  methods: {
    valueChange(e) {
      this.$emit("input", { val: e });
    },
  },
};
</script>
<style lang="scss">
</style>