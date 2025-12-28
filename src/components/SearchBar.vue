<template>
  <div
    class="search-bar"
    height="45px"
  >
    <span>Dataset:&nbsp;&nbsp;</span>
    <template v-if="!test">
      <el-select
        v-model="keyword"
        filterable
        remote
        placeholder="Please choose a function"
        :remote-method="querySearchAsync"
        :loading="queryLoading"
        clearable
        size="mini"
        loading-text="Loading..."
        no-data-text="No Data"
        @clear="queryOptions = []"
      >
        <el-option
          v-for="  option in queryOptions"
          :key="option.keyword"
          :label="option.keyword"
          :value="option.keyword"
        >
        </el-option>
      </el-select>
    </template>
    <template v-else>
      <el-select
        v-model="keyword"
        placeholder="Please choose a function"
        size="mini"
      >
        <el-option
          v-for="option in testOptions"
          :key="option.key"
          :label="option.label"
          :value="option.value"
        >
        </el-option>
      </el-select>
    </template>

    <el-popconfirm
      title="Current page will lose. Please check your operation."
      confirm-button-text="OK"
      cancel-button-text="Cancel"
      @confirm="updateCondition"
    >
      <el-button
        slot="reference"
        size="mini"
        style="margin-left: 5px"
      >Search</el-button>
    </el-popconfirm>
  </div>
</template>
<script>
import { mapState } from "vuex";
import { showMessage } from "@/utils/common";
import { getKeywordSuggestion } from "@/api/keyword";

export default {
  data() {
    return {
      keyword: "",
      queryOptions: [],
      queryTimer: null,
      queryLoading: false,
      testOptions: [
        {
          key: "Huoxue",
          label: "Huoxue",
          value: "活血",
        },
        {
          key: "Anshen",
          label: "Anshen",
          value: "安神",
        },
      ],
      test: true
    };
  },

  computed: {
    ...mapState(["condition"]),
  },

  methods: {
    updateCondition() {
      if (this.keyword !== "") {
        if (this.condition !== this.keyword) {
          this.$store.commit("UPDATE_CONDITION", this.keyword);
        } else {
          showMessage("warning", "Duplicated condition", this);
        }
      }
    },

    /**
     * 获取搜索框建议选项
     * @param {string} query
     */
    querySearchAsync(query) {
      if (query === "") this.queryOptions = [];
      else {
        this.queryLoading = true;

        clearTimeout(this.queryTimer);
        this.queryTimer = setTimeout(() => {
          getKeywordSuggestion(query).then((res) => {
            this.queryLoading = false;
            this.queryOptions = res.data;
          });
        }, 300);
      }
    },
  },

  created() {
    this.$bus.$on("clear-keyword", () => {
      this.keyword = "";
    });
  },
};
</script>
<style lang="scss" scoped>
.search-bar {
  // background-color: #000;
  position: absolute;
  right: 20px;
  padding: 6px 0;
  display: flex;
  align-items: center;
  font-size: 12px;
}
</style>