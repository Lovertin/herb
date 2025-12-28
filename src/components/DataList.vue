<template>
  <div class="data-list">
    <p class="list-title">{{title}}</p>
    <ve-table
      :columns="columns"
      :table-data="listData"
      :sort-option="sortOption"
      :cell-style-option="cellStyleOption"
      :row-style-option="rowStyleOption"
      :virtualScrollOption="virtualScrollOption"
      :checkbox-option="checkBoxOption"
      :row-key-field-name="rowKey"
      :scroll-width="scrollWidth"
      style="word-break: normal"
      :max-height="maxHeight"
      :border-y="true"
    ></ve-table>
  </div>
</template>
<script>
export default {
  data() {
    return {
      rowStyleOption: {
        stripe: true,
        hoverHighlight: true,
      },

      virtualScrollOption: {
        enable: true,
      },

      cellStyleOption: {
        bodyCellClass: () => {
          return "cell-style";
        },
        headerCellClass: () => {
          return "cell-style";
        },
      },

      sortOption: {
        sortChange: (params) => {
          this.sortChange(params);
        },
      },

      checkBoxOption: {
        selectedRowChange: ({ row, isSelected, selectedRowKeys }) => {
          this.selectChange({ row, isSelected, selectedRowKeys });
        },

        selectedAllChange: ({ isSelected, selectedRowKeys }) => {
          this.selectChange({ isSelected, selectedRowKeys });
        },
      },
    };
  },

  props: {
    title: {
      type: String,
      required: true,
    },
    maxHeight: {
      type: Number || String,
      required: false,
      default: 300,
    },
    scrollWidth: {
      type: Number || String,
      required: false,
      default: 100,
    },
    rowKey: {
      type: String,
      required: true,
    },
    columns: {
      type: Array,
      required: true,
    },
    listData: {
      type: Array,
      required: true,
    },
  },

  methods: {
    sortChange(params) {
      this.$emit("list-sort", {
        title: this.title,
        sort: params,
      });
    },

    selectChange(params) {
      this.$emit("list-select-change", {
        title: this.title,
        select: params,
      });
    },
  },
};
</script>
<style lang="scss">
.cell-style {
  font-size: 12px !important;
  line-height: 15px !important;
}

.list-title {
  line-height: 20px;
  margin: 0;
  border-bottom: 1px solid black;
  padding-left: 5px;
  text-align: left;
}
</style>