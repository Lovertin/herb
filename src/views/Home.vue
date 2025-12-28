<template>
  <div class="base">
    <div class="home-brand-panel">
      <div class="home-info">
        <div class="home-brand">TCMFVis</div>
        <div class="home-subtitle">A visual analysis tool for TCM prescriptions</div>
        <div class="home-btn-panel">
          <el-button
            style="margin-left: 10px;"
            icon="el-icon-document"
            @click="toVisualBoard"
            round
          >Getting Started</el-button>
        </div>
      </div>
    </div>
    <footer>
      <el-row>Powered by JYC</el-row>
    </footer>
  </div>
</template>

<script>
export default {
  name: "Home",

  data() {
    return {};
  },

  methods: {
    toVisualBoard() {
      this.$router.push({ name: "visual" });
    },
  },
};
</script>

<style lang="scss" scoped>
.base {
  overflow: hidden;

  .home-brand-panel {
    margin: 0 auto;
    height: 100%;
    padding: 0 vw(30);
    position: relative;

    .home-info {
      width: 100%;
      left: 0;
      margin-left: 0;
      text-align: center;
      margin-top: vh(120);

      .home-brand {
        font-size: vw(70);
        font-weight: 800;
        color: #081642;
        line-height: vh(80);
      }

      .home-subtitle {
        font-size: vw(25);
        color: #1d2b5a;
        margin-top: 15px;
      }

      .home-btn-panel {
        margin-top: vh(55);
      }
    }
  }

  footer {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 190px;
    background-color: #202d42;
    color: #808795;
    font-size: vw(12);
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
  }
}
</style>