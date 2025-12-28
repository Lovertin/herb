<template>
  <el-collapse-item :name="viewName">
    <template slot="title">
      <div class="collapse-title">
        <span>{{title}}</span>
      </div>
    </template>
    <el-descriptions
      :column="1"
      size="mini"
      style="padding: 5px;"
      :labelStyle="labelStyle"
      :contentStyle="contentStyle"
    >
      <el-descriptions-item label="Name">{{info.name}}</el-descriptions-item>
      <el-descriptions-item label="Definition">
        <div v-html="info.definition"></div>
      </el-descriptions-item>
    </el-descriptions>
  </el-collapse-item>
</template>
<script>
export default {
  data() {
    return {
      info: {
        name: "",
        definition: "",
      },

      labelStyle: {
        width: "60px",
      },

      contentStyle: {
        flex: "1",
        "text-align": "justify",
        padding: "0 8px",
        overflow: "auto",
        "max-height": "250px",
      },
    };
  },

  props: {
    title: {
      type: String,
      required: true,
    },
  },

  computed: {
    viewName() {
      return this.title.toLowerCase();
    },
  },

  created() {
    this.$bus.$on("detail-box-change", (info) => {
      this.info = info;
    });
  },
};
</script>
<style scoped>
</style>