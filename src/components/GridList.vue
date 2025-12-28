<template>
  <el-collapse-item :name="viewName">
    <template slot="title">
      <div class="collapse-title">
        <div class="collapse-title-item">{{title}}</div>
        <div class="collapse-title-item">
          <span>COUNT:</span> {{tableData.length}}
        </div>
      </div>
    </template>
    <div
      class="list-tab"
      @click="toggleListMode"
    >
      <slot
        name="extra-btn"
        :mode="mode"
      ></slot>
      <div
        class="list-tab-btn"
        :class="{'list-tab-btn-active': mode === '0'}"
        mode="0"
      >ALL</div>
      <div
        class="list-tab-btn"
        :class="{'list-tab-btn-active': mode === '1'}"
        mode="1"
      >SELECTED</div>
    </div>
    <ag-grid-vue
      style="width: 100%; height: 40vh;"
      class="ag-theme-alpine"
      :columnDefs="columnDefs"
      :rowData="tableData"
      :defaultColDef="defaultColDef"
      :headerHeight="headerHeight"
      :rowHeight="rowHeight"
      :tooltipShowDelay="0"
      :rowClassRules="rowClassRules"
      :getRowNodeId="data => data[dataKey]"
      :debounceVerticalScrollbar="true"
      :enableCellTextSelection="true"
      :ensureDomOrder="true"
      @grid-ready="onGridReady"
      @cell-mouse-over="onRowHover"
      @cell-mouse-out="onRowOut"
    >
    </ag-grid-vue>
  </el-collapse-item>
</template>
<script>
import { AgGridVue } from "ag-grid-vue";
import Tooltip from "@/components/GridListTooltip";
import * as d3 from "d3";

export default {
  data() {
    return {
      headerHeight: 25,
      rowHeight: 30,
      defaultColDef: {
        resizable: true,
        initialWidth: 100,
        cellStyle: {
          "font-size": "12px",
        },
        tooltipComponent: "Tooltip",
        filter: true,
        filterParams: {
          buttons: ["reset"],
        },
      },
      rowClassRules: null,
      gridApi: null,
      highlightRowId: "",

      mode: "0", //"0": ALL "1": SELECTED
      //GridSet set's setting
      SET_STROKE: "black",
      HIGHLIGHTED_SET_STROKE: "red",

      //GridSet element's setting
      ELEMENT_STROKE_COLOR: "gray",
      ELEMENT_STROKE_WIDTH: "0.7px",
      HIGHLIGHTED_ELEMENT_STROKE_WIDTH: "1px",
      HIGHLIGHTED_ELEMENT_STROKE_COLOR: "red",
      FIXED_ELEMENT_STROKE_COLOR: "blue",
      FIXED_ELEMENT_BY_CONNET_STROKE_COLOR: "green",

      //ConcentricNet point's setting
      POINT_FILL_COLOR: "rgb(150, 150, 255)",
      POINT_STROKE_COLOR: "white",
      POINT_WIDTH: "3px",

      HIGHLIGHT_POINT_FILL_COLOR: "orange",
      // HIGHLIGHT_POINT_STROKE_COLOR: "orange",
      // HIGHLIGHT_POINT_WIDTH: "1px",

      ACTIVE_POINT_FILL_COLOR: "#28C76F",
      // ACTIVE_POINT_STROKE_COLOR: "#28C76F",
      // ACTIVE_POINT_WIDTH: "1px",

      ACTIVE_POINT_DISEASE_FILL_COLOR: "RGB(204,137,204)",
      ACTIVE_POINT_DISEASE_STROKE_COLOR: "RGB(204,137,204)",

      //TreeMap rectangle's setting
      RECT_STROKE_COLOR: "white",
      RECT_STROKE_WIDTH: "2px",

      HIGHLIGHTED_RECT_STROKE_COLOR: "orange",
      HIGHLIGHTED_RECT_STROKE_WIDTH: "2.5px",

      ACTIVE_RECT_STROKE_COLOR: "RGB(204,137,204)",
      ACTIVE_RECT_STROKE_WIDTH: "2.5px",
    };
  },

  watch: {
    changedRows: {
      handler() {
        let updateRows = [];
        if (this.gridApi) {
          this.gridApi.forEachNode((node) => {
            let id = node.data[this.dataKey];
            if (
              this.activeRows.includes(id) ||
              this.activeRowsByOtherData.includes(id)
            ) {
              updateRows.push(node);
            }
          });
          this.gridApi.redrawRows(updateRows);
        }
      },
    },
  },

  computed: {
    viewName() {
      return this.title.toLowerCase();
    },

    changedRows() {
      return [this.activeRows, this.activeRowsByOtherData];
    },

    tableData() {
      let tableData = [];
      if (this.mode === "0") tableData = this.rawData;
      else if (this.mode === "1") {
        tableData = this.rawData.filter((d) => {
          return this.activeRows.includes(d[this.dataKey]);
        });
      }
      return tableData;
    },
  },

  props: {
    title: {
      type: String,
      required: true,
    },

    columnDefs: {
      type: Array,
      required: true,
    },

    rawData: {
      type: Array,
      required: true,
      default: () => [],
    },

    activeRows: {
      type: Array,
      default: () => [],
    },

    activeRowsByOtherData: {
      type: Array,
      default: () => [],
    },

    dataKey: {
      type: String,
      required: true,
    },
  },

  methods: {
    onGridReady(params) {
      this.gridApi = params.api;
      this.$bus.$on("highlight-row", (args) => {
        let viewName = args[0];
        if (viewName == this.viewName) {
          this.highlightRowId = args[1];
          let row = this.gridApi.getRowNode(args[1]);
          this.gridApi.redrawRows([row]);
          this.gridApi.ensureNodeVisible(row, "middle");
        }
      });

      this.$bus.$on("recover-row", (args) => {
        let viewName = args[0];
        if (viewName == this.viewName) {
          this.highlightRowId = "";
          let row = this.gridApi.getRowNode(args[1]);
          this.gridApi.redrawRows([row]);
        }
      });
    },

    onRowHover(e) {
      let id = e.node.id;
      let viewName = this.viewName;
      const self = this;

      highlightElementsInChart(id);
      //bad implement
      function highlightElementsInChart(id) {
        switch (viewName) {
          case "ingredient": {
            d3.selectAll(".setGroup").each(function () {
              let elementGroup = d3.select(this).selectAll(".element_" + id);
              if (!elementGroup.empty()) {
                let setId = d3.select(this).datum().id;
                // console.log(setId);
                d3.selectAll(".setBorder_" + setId).style("stroke", "red");
                elementGroup
                  .style("stroke-width", self.HIGHLIGHTED_ELEMENT_STROKE_WIDTH)
                  .style("stroke", self.HIGHLIGHTED_ELEMENT_STROKE_COLOR);
              }
            });
            break;
          }
          case "target": {
            d3.selectAll(`.point_${id}`).style(
              "fill",
              self.HIGHLIGHT_POINT_FILL_COLOR
            );
            break;
          }
          case "disease": {
            d3.selectAll(`.rectGroup_${id}`).raise();
            d3.select(`.rect_${id}`)
              .attr("stroke", self.HIGHLIGHTED_RECT_STROKE_COLOR)
              .attr("stroke-width", self.HIGHLIGHTED_RECT_STROKE_WIDTH);
            break;
          }
          default:
            break;
        }
      }
    },

    onRowOut(e) {
      let id = e.node.id;
      let viewName = this.viewName;
      const self = this;

      recoverElementsInChart(id);

      function recoverElementsInChart(id) {
        switch (viewName) {
          case "ingredient": {
            d3.selectAll(".setBorder").style("stroke", self.SET_STROKE);
            if (self.activeRowsByOtherData.includes(id)) {
              d3.selectAll(".element_" + id).style(
                "stroke",
                self.FIXED_ELEMENT_BY_CONNET_STROKE_COLOR
              );
            } else {
              if (self.activeRows.indexOf(id) < 0) {
                d3.selectAll(".element_" + id)
                  .style("stroke", self.ELEMENT_STROKE_COLOR)
                  .style("stroke-width", self.ELEMENT_STROKE_WIDTH);
              } else {
                d3.selectAll(".element_" + id).style(
                  "stroke",
                  self.FIXED_ELEMENT_STROKE_COLOR
                );
              }
            }
            break;
          }
          case "target": {
            d3.selectAll(`.point_${id}`).style("fill", (d) =>
              self.activeRowsByOtherData.includes(d.data.geneId)
                ? self.ACTIVE_POINT_DISEASE_FILL_COLOR
                : self.activeRows.includes(d.data.geneId)
                ? self.ACTIVE_POINT_FILL_COLOR
                : self.POINT_FILL_COLOR
            );
            break;
          }
          case "disease": {
            if (!self.activeRows.includes(id))
              d3.select(`.rectGroup_${id}`).lower();
            d3.selectAll(`.rect_${id}`)
              .attr(
                "stroke",
                self.activeRows.includes(id)
                  ? self.ACTIVE_RECT_STROKE_COLOR
                  : self.RECT_STROKE_COLOR
              )
              .attr(
                "stroke-width",
                self.activeRows.includes(id)
                  ? self.ACTIVE_RECT_STROKE_WIDTH
                  : self.RECT_STROKE_WIDTH
              );
            break;
          }
          default:
            break;
        }
      }
    },

    toggleListMode(e) {
      let tar = e.target;
      if (tar.className === "list-tab-btn") {
        let mode = tar.getAttribute("mode");
        this.mode = mode;
      }
    },
  },
  /* eslint-disable */
  components: {
    AgGridVue,
    Tooltip,
  },

  created() {
    this.rowClassRules = {
      [`active-${this.viewName}`]: (params) => {
        return this.activeRows.includes(params.data[this.dataKey]);
      },
      [`active-${this.viewName}-by-other`]: (params) => {
        return this.activeRowsByOtherData.includes(params.data[this.dataKey]);
      },
      "ag-row-hover": (params) => {
        return this.highlightRowId === params.node.id;
      },
    };
  },

  beforeDestroy() {
    this.$bus.$off("highlight-row");
    this.$bus.$off("recover-row");
  },

  /* eslint-disable */
};
</script>
<style lang="scss">
@import "~ag-grid-community/dist/styles/ag-grid.css";
@import "~ag-grid-community/dist/styles/ag-theme-alpine.css";

.list-tab {
  height: 20px;
  display: flex;
  justify-content: flex-end;
  font-size: 12px;
  position: relative;

  & > .list-tab-btn {
    height: 100%;
    width: 80px;
    text-align: center;
    line-height: 1.7;
    user-select: none;
    cursor: pointer;
    border-radius: 5px;
    color: black;

    &:hover {
      color: #409eff;
    }
  }

  & > .extra-btn {
    text-decoration: underline;

    &:hover {
      color: purple;
    }
  }

  .list-tab-btn-active {
    color: #409eff;
  }
}

.collapse-title {
  width: 100%;
  height: 100%;
  display: flex;
  flex-wrap: nowrap;
  justify-content: space-between;

  &-item {
    min-width: 60px;
    height: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &-item:last-child {
    margin-right: 5%;
  }
}

.active {
  &-herb {
    background-color: rgba(255, 0, 0, 0.1) !important;
  }

  &-ingredient {
    background-color: rgba(0, 0, 255, 0.1) !important;
  }

  &-ingredient-by-other {
    background-color: rgba(0, 128, 0, 0.1) !important;
  }

  &-target {
    background-color: rgba(0, 128, 0, 0.1) !important;
  }

  &-target-by-other {
    background-color: rgba(128, 0, 128, 0.1) !important;
  }

  &-disease {
    background-color: rgba(128, 0, 128, 0.1) !important;
  }
}

.ag-theme-alpine .ag-row-hover {
  z-index: 1;
  outline: 1px solid rgb(150, 150, 255);
}
</style>