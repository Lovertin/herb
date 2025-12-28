<template>
  <div style="display: flex; justify-content: center">
    <div class="warning">
      <el-icon class="el-icon-warning-outline"></el-icon>
      The page is not found!
    </div>
  </div>
</template>

<script>
export default {
  name: "NotFound",

}
</script>

<style scoped>
  .warning {
    margin-top: 5vh;
    width: 50vw;
    text-align: center;
    color: #000000;
    font-size: 36px;
  }
</style>