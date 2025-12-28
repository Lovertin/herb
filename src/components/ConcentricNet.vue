<template>
  <div id="concentric-net" ref="conNet">
    <div class="ab-inline chart-title">Target View</div>
  </div>
</template>

<script>
import * as d3 from "d3";
import { PieChart } from "@/utils/render";

export default {
  data() {
    return {
      margin: {
        top: 10,
        bottom: 10,
        left: 10,
        right: 10,
      },
      renderData: [],
      gutter: 12,

      currentSVGTranslateX: null,
      currentSVGTranslateY: null,
      currentZoomLevel: 1,

      POINT_FILL_COLOR: "rgb(150, 150, 255)",
      POINT_STROKE_COLOR: "white",
      POINT_WIDTH: "3px",

      HIGHLIGHT_POINT_FILL_COLOR: "orange",

      ACTIVE_POINT_FILL_COLOR: "#28C76F",

      ACTIVE_POINT_DISEASE_FILL_COLOR: "RGB(204,137,204)",
      ACTIVE_POINT_DISEASE_STROKE_COLOR: "RGB(204,137,204)",

      GRID_SET_ELEMENT_ACTIVE_STROKE_COLOR: "blue",
      GRID_SET_ELEMENT_HIGHLIGHT_STROKE_COLOR: "red",
      GRID_SET_ELEMENT_HIGHLIGHT_STROKE_WIDTH: "1px",
      GRID_SEL_ELEMENT_STROKE_WIDTH: "0.7px",
      GRID_SET_ELEMENT_STROKE_COLOR: "gray",
      GRID_SET_ELEMENT_TARGET_ACTIVE_STROKE_COLOR: "green",
    };
  },

  watch: {
    update: {
      async handler() {
        try {
          this.clearSVGContainer();
          this.parseData();
          this.renderConcentricNet();
        } catch (e) {
          console.log(e);
        }
      },
      deep: true,
      immediate: true,
    },
  },

  computed: {
    update() {
      return {
        data: this.data,
        threshold: this.degreeThreshold,
      };
    },
  },

  props: {
    data: {
      type: Array,
      required: true,
    },

    gridSetActiveItems: {
      type: Array,
      required: true,
    },

    activeElements: {
      type: Array,
      required: true,
      default: () => [],
    },

    activeItemsByElements: {
      type: Map,
      required: true,
    },

    activeTargetsByDisease: {
      type: Array,
      required: true,
    },

    degreeThreshold: {
      type: Array,
      required: true,
    },
  },

  methods: {
    clearSVGContainer() {
      // 安全的SVG容器清理
      const container = d3.select("#concentric-net");
      if (!container.empty()) {
        container.selectAll("svg").remove();
      }
    },

    getSliceColor(dataItem) {
      // 定义分类颜色（最多10种不同颜色）
      const CATEGORY_COLORS = d3.schemeCategory10;

      return this.activeTargetsByDisease.includes(dataItem.geneId)
          ? this.ACTIVE_POINT_DISEASE_FILL_COLOR
          : this.activeElements.includes(dataItem.geneId)
              ? this.ACTIVE_POINT_FILL_COLOR
              : CATEGORY_COLORS[dataItem.geneSymbol.length % 10]; // 按基因名长度取模确保稳定
    },

    parseData() {
      const { data } = this;
      const [degMin, degMax] = this.degreeThreshold;

      // 过滤数据
      let filteredData = data
          .map(item => ({
            ...item,
            weight: item.compounds.length, // 根据关联成分数量计算权重
          }))
          .filter(d => d.weight >= degMin && d.weight <= degMax);

      // 随机打乱数据
      const shuffledData = filteredData.sort(() => Math.random() - 0.5);

      // 限制数据量（例如最多显示9个）
      const MAX_ITEMS = 9;
      return shuffledData.slice(0, MAX_ITEMS);
    },


    renderConcentricNet() {
      const self = this;

      const clickHandler = (d) => {
        activeTarget(d);
        fixIngredients(); /* 保持原有点击逻辑 */
      };
      const mouseOverHandler = (d) => {
        highlightTarget(d);
        highlightIngredients(d);
        self.$bus.$emit("highlight-row", ["target", d.geneId]); /* 保持原有悬停逻辑 */
      };
      const mouseOutHandler = (d, data) => {
        deHighlightTargets(data);
        deHighlightIngredients();
        self.$bus.$emit("recover-row", ["target", d.geneId]); /* 保持原有移除逻辑 */
      };

      function highlightTarget(d) {
        d3.select(`.bars .rect_${d.geneId}`).attr(
            "fill",
            self.HIGHLIGHT_POINT_FILL_COLOR
        );
      }

      function deHighlightTargets(data) {
        d3.selectAll(`.bars rect`).attr("fill", (i) => {
          const { geneId } = data[i];
          return self.activeTargetsByDisease.includes(geneId)
              ? self.ACTIVE_POINT_DISEASE_FILL_COLOR
              : self.activeElements.includes(geneId)
                  ? self.ACTIVE_POINT_FILL_COLOR
                  : self.POINT_FILL_COLOR;
        });
      }

      function highlightIngredients(d) {
        const compounds = d.compounds;
        compounds.forEach((c) => {
          d3.selectAll(`.element_${c.id}`)
              .style("stroke", self.GRID_SET_ELEMENT_HIGHLIGHT_STROKE_COLOR)
              .style("stroke-width", self.GRID_SET_ELEMENT_HIGHLIGHT_STROKE_WIDTH);
        });
      }

      function deHighlightIngredients() {
        const activeItemIdsByElements = [...self.activeItemsByElements.keys()];
        d3.selectAll(".element")
            .style("stroke", (d) => {
              if (activeItemIdsByElements.includes(d.id))
                return self.GRID_SET_ELEMENT_TARGET_ACTIVE_STROKE_COLOR;
              if (self.gridSetActiveItems.includes(d.id))
                return self.GRID_SET_ELEMENT_ACTIVE_STROKE_COLOR;
              return self.GRID_SET_ELEMENT_STROKE_COLOR;
            })
            .style("stroke-width", (d) => {
              if (
                  self.gridSetActiveItems.includes(d.id) ||
                  activeItemIdsByElements.includes(d.id)
              ) {
                return self.GRID_SET_ELEMENT_HIGHLIGHT_STROKE_WIDTH;
              }
              return self.GRID_SEL_ELEMENT_STROKE_WIDTH;
            });
      }

      function activeTarget(d) {
        let id = d.geneId;
        if (!Array.isArray(self.activeElements)) {
          return;
        }
        let idIndex = self.activeElements.indexOf(id);
        let compoundIds = d.compounds.map((c) => c.id);
        self.$bus.$emit("gene-selected", {
          geneId: d.geneId,
          geneSymbol: d.geneSymbol,
        });
        if (idIndex < 0) {
          self.$emit("update-active-elements", { type: "add", value: id });
          self.$emit("update-active-items-by-elements", {
            type: "add",
            value: compoundIds,
          });
        } else {
          self.$emit("update-active-elements", {
            type: "remove",
            value: idIndex,
          });
          self.$emit("update-active-items-by-elements", {
            type: "remove",
            value: compoundIds,
          });
        }

        d3.selectAll(".bars rect").attr("fill", self.POINT_FILL_COLOR);

        self.activeElements.forEach((e) => {
          d3.selectAll(`.bars .rect_${e}`).attr(
              "fill",
              self.ACTIVE_POINT_FILL_COLOR
          );
        });
      }

      function fixIngredients() {
        const activeItemIdsByElements = [...self.activeItemsByElements.keys()];
        d3.selectAll(".element")
            .style("stroke", (d) => {
              if (activeItemIdsByElements.includes(d.id))
                return self.GRID_SET_ELEMENT_TARGET_ACTIVE_STROKE_COLOR;
              if (self.gridSetActiveItems.includes(d.id))
                return self.GRID_SET_ELEMENT_ACTIVE_STROKE_COLOR;
              return self.GRID_SET_ELEMENT_STROKE_COLOR;
            })
            .style("stroke-width", (d) => {
              if (
                  self.gridSetActiveItems.includes(d.id) ||
                  activeItemIdsByElements.includes(d.id)
              ) {
                return self.GRID_SET_ELEMENT_HIGHLIGHT_STROKE_WIDTH;
              }
              return self.GRID_SEL_ELEMENT_STROKE_WIDTH;
            });
      }

      this.$nextTick(() => {
        const renderData = this.parseData();
        if (renderData.length > 0) {
          const containerWidth = this.$el.offsetWidth;
          const containerHeight = this.$el.offsetHeight;

          const chartSVG = PieChart(renderData, {
            width: containerWidth,
            height: containerHeight,
            colors: (d) => this.getSliceColor(d),
            showLabels: renderData.length < 16, // 自动隐藏过多标签
            labelFormatter: (d) => d.geneSymbol,
            hoverConfig: {
              scale: 1.1, // 放大比例
              lighten: 0.3, // 变亮程度0-1
              glow: true,
            },
            eventListeners: {
              click: (d) => clickHandler(d),
              mouseover: mouseOverHandler,
              mouseout: (d) => mouseOutHandler(d, renderData), // 传递完整数据
            },
          });
          this.$refs.conNet.innerHTML = "";
          this.$refs.conNet.appendChild(chartSVG);
        }
      });
    },
  },
};
</script>

<style lang="scss">
#concentric-net {
  height: 400px; /* 重要! */
  min-height: 400px;
  position: relative;
  background: #f8f9fa00;
  border-radius: 8px;
  overflow: hidden;

  .concentric-pie {
    transition: transform 0.3s ease;

    &:hover {
      transform: scale(1.02);
    }
  }

  /* 在组件样式中调整描边属性 */
  .concentric-pie path {
    stroke: rgb(41, 38, 38); /* 深色描边 */
    stroke-width: 0.5px;
    opacity: 0.9; /* 适当透明 */
  }

  .concentric-pie text {
    fill: rgb(0, 0, 0); /* 标签文字颜色 */
    font-size: 12px !important;
  }

  .arc {
    transition: opacity 0.2s;

    &:hover {
      filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.1));
    }
  }
}

.random-refresh-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 5px 10px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #0056b3;
  }
}
</style>