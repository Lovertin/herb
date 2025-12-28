<template>
  <div class="btn" :style="btnStyle" @click="dispatchEvent" :class="{'btnActive': active}">
    <span style="display: inline-block">
      <i class="iconfont" :class="[btnIcon]"></i>
    </span>
  </div>
</template>
<script>
  export default {
    props: {
      btnIcon: {
        type: String
      },

      width: {
        type: String,
        default: "28px",
      },

      height: {
        type: String,
        default: "28px",
      },

      color: {
        type: String,
        default: '#DCDFE6'
      },

      active: {
        type: Boolean,
        default: false,
      }
    },

    computed: {
      btnStyle() {
        return {
          width: this.width,
          height: this.height,
          // color: this.color,
          border: '1px solid ' + this.color,
        }
      },
    },

    methods: {
      dispatchEvent() {
        this.$emit("btn-click");
      }
    }
  }
</script>
<style scoped>
  .btn {
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
  }

  .btnActive {
    border: 1px solid black !important;
  }

  .btn:hover {
    background-color: rgba(241, 237, 237, 0.3);
  }

  .btn:active {
    transform: scale(0.9);
  }
  
</style>