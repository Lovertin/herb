<template>
  <div class="tooltip" :style="{backgroundColor: color}">
    {{content}}
  </div>
</template>
<script>
  export default {
    data() {
      return {
        content: "",
        color: "white"
      }
    },

    beforeMount() {
      this.content = this.params.value;
    }
  }
</script>
<style lang="scss" scoped>
  .tooltip {
    padding: 5px;
    border: 1px solid black;
    z-index: 90;
    display: inline-block;
    text-align: justify;
  }
</style>