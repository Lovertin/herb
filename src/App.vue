<template>
  <el-container id="app">
    <el-header class="navbar">
      <img
        class="brand"
        style="width: 80px; height: 45px;"
        src="./assets/logo.png"
        alt="logo"
      />
      <el-menu
        :default-active="activeMenu"
        class="el-menu-demo"
        mode="horizontal"
        @select="handleNavSelect"
      >
        <el-menu-item index="/">Home</el-menu-item>
        <el-menu-item index="/visual">Visualization</el-menu-item>
      </el-menu>
      <!-- <div class="lang" @click="changeLanguage">{{language}}</div> -->
      <search-bar v-show="this.$route.name === 'visual'"></search-bar>
    </el-header>
    <el-main
      style="padding: 0;"
      class="page-main"
    >
      <router-view />
    </el-main>
  </el-container>
</template>

<script>
import SearchBar from "@/components/SearchBar";
// import { CHINESE } from './store/constant';
import { mapMutations, mapState } from "vuex";

export default {
  name: "App",
  data() {
    return {};
  },

  computed: {
    ...mapState(["activeMenu"]),

    // language() {
    //   if (this.lang === CHINESE) {
    //     return 'English';
    //   } else {
    //     return '中文';
    //   }
    // }
  },

  methods: {
    ...mapMutations({
      updateLang: "UPDATE_LANG",
    }),

    handleNavSelect(index) {
      if (this.$route.path === index) return;
      switch (index) {
        case "/":
          this.$store.commit("UPDATE_ACTIVE_MENU", "/");
          this.$router.push({ name: "home" });
          break;
        case "/visual":
          this.$store.commit("UPDATE_ACTIVE_MENU", "/visual");
          this.$router.push({ name: "visual" });
          break;
        default:
          break;
      }
    },

    changeLanguage() {
      this.updateLang();
    },
  },

  components: {
    SearchBar,
  },
};
</script>

<style lang="scss">
body {
  margin: 0;
}

#app {
  height: 100vh;

  .navbar {
    background-color:#fff;
    color: #333;
    display: flex;
    align-items: center;
    padding: 0;
    box-shadow: 0 0 20px rgb(0 0 0 / 20%);
    position: fixed;
    right: 0;
    left: 0;
    z-index: 1000;

    .el-menu-demo {
      font-weight: 800;
    }

    .brand {
      object-fit: contain;
    }

    // .lang {
    //   font-size: 12px;
    //   color: blue;
    //   text-decoration: underline;
    //   cursor: pointer;
    //   user-select: ;
    // }
  }

  .page-main {
    position: absolute;
    top: 60px;
    left: 0;
    bottom: 0;
    right: 0;
    overflow: auto;
  }
}

[draggable="true"] {
  transform: translate(0, 0);
  z-index: 0;
}
</style>
