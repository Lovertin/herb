<template>
  <div class="query-radio-container">
    <p>{{setInfo.setName}}</p>
    <div class="radio-container">
      <input
        type="radio"
        :value="AND"
        v-model="radioVal"
      />
      <input
        type="radio"
        :value="OR"
        v-model="radioVal"
      />
      <input
        type="radio"
        :value="NOT"
        v-model="radioVal"
      />
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      radioVal: 2,
      AND: 1,
      NOT: 0,
      OR: 2,
    };
  },

  watch: {
    radioVal: {
      handler() {
        this.$emit("query-set-update", {
          index: this.setInfo.index,
          value: this.radioVal,
        });
      },
      immediate: true,
    },
  },

  props: {
    setInfo: {
      type: Object,
      required: true,
    },
  },

  methods: {
    resetRadioVal() {
      this.radioVal = this.OR;
    }
  }
};
</script>
<style lang="scss" scoped>
.query-radio-container {
  display: flex;
  padding: 0 5px;
  justify-content: space-between;
  align-items: center;
  height: 15px;
}

.radio-container {
  & > input {
    margin-right: 7px;

    &:last-child {
      margin-right: 0;
    }
  }
}
</style>