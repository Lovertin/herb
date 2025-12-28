<template>
  <div id="treemap-container">
    <div class="ab-inline chart-title">Disease/Symptom View</div>
    <div class="ab-inline treemap-toggle">
      <i
        class="iconfont icon-fullscreen-shrink"
        @click="shrinkTreemap"
      ></i>
    </div>
  </div>
</template>
<script>
import * as d3 from "d3";
import { StripTreemap } from "@/utils/stripTreemap";
import _ from "lodash";

export default {
  data() {
    return {
      margin: {
        top: 20,
        bottom: 100,
        left: 10,
        right: 10,
      },

      innerMargin: {
        top: 25,
        left: 10,
        right: 10,
        bottom: 10,
      },

      renderData: [],

      legendColor: ["#28C76F", "#C9F2C9"],
      subLegendColor: ["#32CCBC", "#90F7EC"],

      xScale: null,
      yScale: null,
      
      activeGene:null,
      activeRect: null,
      eventTimer: null,
      RECT_PADDING: 5,

      LEGEND_HEIGHT: 30,
      LEGEND_WIDTH: 200,
      LEGEND_MARGIN_TOP: 5,

      STROKE_COLOR: "white",
      STROKE_WIDTH: "2px",

      HIGHLIGHTED_STROKE_COLOR: "orange",
      HIGHLIGHTED_STROKE_WIDTH: "2.5px",

      ACTIVE_STROKE_COLOR: "RGB(204,137,204)",
      ACTIVE_STROKE_WIDTH: "2.5px",

      POINT_FILL_COLOR: "rgb(150, 150, 255)",
      POINT_STROKE_COLOR: "white",
      POINT_WIDTH: "3px",

      HIGHLIGHT_POINT_FILL_COLOR: "orange",
      HIGHLIGHT_POINT_STROKE_COLOR: "orange",
      HIGHLIGHT_POINT_WIDTH: "1px",

      ACTIVE_POINT_FILL_COLOR: "#28C76F",
      ACTIVE_POINT_STROKE_COLOR: "#28C76F",
      ACTIVE_POINT_WIDTH: "1px",

      ACTIVE_POINT_DISEASE_FILL_COLOR: "RGB(204,137,204)",
      ACTIVE_POINT_DISEASE_STROKE_COLOR: "RGB(204,137,204)",
    };
  },

  watch: {
    data: {
      handler() {
        try {
          this.clearLayout();
          this.clearSVGContainer();
          this.activeRect = null;
          this.$bus.$emit("detail-box-change", {
            name: "",
            definition: "",
          });
          this.renderData = [];
          this.renderData = _.cloneDeep(this.data);
          this.renderData.forEach((d) => {
            d.isActive = false;
          });
          this.renderData.sort((a, b) => b.size - a.size);
          this.renderTreemap();
        } catch (e) {
          console.log("Container is not big enough for the charts");
        }
      },
      deep: true,
      immediate: true,
    },
  },

  props: {
    data: {
      type: Array,
      default: () => [],
    },

    meta: {
      type: Object,
      required: true,
    },

    activeTargets: {
      type: Array,
      required: true,
    },

    activeDisease: {
      type: String,
      required: true,
    },

    activeTargetsByDisease: {
      type: Array,
      required: true,
    },
  },

  computed: {
    sizeAverage() {
      let sizeAverage = 0;
      this.renderData.forEach((d) => {
        sizeAverage += d.size;
      });
      sizeAverage /= this.renderData.length;
      return sizeAverage;
    },
  },

  methods: {
    renderTreemap() {
      // const self = this;
      this.$nextTick(() => {
        let width = this.$el.offsetWidth - this.margin.left - this.margin.right;
        let height =
          this.$el.offsetHeight - this.margin.top - this.margin.bottom;
        if (height < 0) return;
        let bounds = {
          x: 0,
          y: 0,
          width: width,
          height: height,
        };
        // const viewZoom = d3.zoom().scaleExtent([0.3, 7]).on("zoom", zoom);
        if (!this.xScale)
          this.xScale = d3.scaleLinear().domain([0, width]).range([0, width]);
        if (!this.yxScale)
          this.yScale = d3.scaleLinear().domain([0, height]).range([0, height]);
        // function zoom() {
        //   const transform = d3.zoomTransform(this);
        //   d3.select(this).selectAll(".main-group").attr("transform", transform);
        // }

        const mainGroup = d3
          .select("#treemap-container")
          .append("svg")
          .attr("class", "treemap-svg")
          .attr("width", width + this.margin.left + this.margin.right)
          .attr("height", height + this.margin.top + this.margin.bottom)
          // .call(viewZoom)
          // .on("dblclick.zoom", null)
          .append("g")
          .attr("class", "main-group")
          .attr(
            "transform",
            `translate(${this.margin.left}, ${this.margin.top})`
          );

        const dropShadowFilter = d3
          .select(".treemap-svg")
          .append("filter")
          .attr("id", "dropShadow");
        dropShadowFilter
          .append("feGaussianBlur")
          .attr("in", "SourceAlpha")
          .attr("stdDeviation", 8);
        dropShadowFilter
          .append("feOffset")
          .attr("dx", 0)
          .attr("dy", 0)
          .attr("result", "offsetblur");

        const feComponentTransfer = dropShadowFilter.append(
          "feComponentTransfer"
        );
        feComponentTransfer
          .append("feFuncA")
          .attr("slope", 0.5)
          .attr("type", "linear");

        const feMerge = dropShadowFilter.append("feMerge");
        feMerge.append("feMergeNode");
        feMerge.append("feMergeNode").attr("in", "SourceGraphic");

        let colorCompute;
        let sizeLinear;
        let legend;
        if (this.renderData.length > 0) {
          let treemapLayout = new StripTreemap(this.renderData, bounds, true);
          treemapLayout.layout();

          let colorTop = d3.color(this.legendColor[0]);
          let colorBottom = d3.color(this.legendColor[1]);
          colorCompute = d3.interpolate(colorBottom, colorTop);

          sizeLinear = d3
            .scaleLinear()
            .domain([
              this.renderData[this.renderData.length - 1].size,
              this.renderData[0].size,
            ])
            .range([0, 1]);

          const colorDefs = d3.selectAll(".treemap-svg").append("defs");

          const linearGradient = colorDefs
            .append("linearGradient")
            .attr("id", "linearIndicator")
            .attr("x1", "0%")
            .attr("y1", "0%")
            .attr("x2", "100%")
            .attr("y2", "0%");

          linearGradient
            .append("stop")
            .attr("id", "color-start")
            .attr("offset", "0%")
            .style("stop-color", this.legendColor[0]);

          linearGradient
            .append("stop")
            .attr("id", "color-end")
            .attr("offset", "100%")
            .style("stop-color", this.legendColor[1]);

          legend = mainGroup
            .append("g")
            .attr("class", "legend")
            .style("z-index", "100");

          legend
            .append("rect")
            .attr("class", "indicator")
            .attr("y", height + this.margin.top + this.LEGEND_MARGIN_TOP)
            .attr(
              "x",
              (width + this.margin.left + this.margin.right) / 2 -
                this.LEGEND_WIDTH / 2
            )
            .attr("width", this.LEGEND_WIDTH)
            .attr("height", this.LEGEND_HEIGHT)
            .style("fill", `url(#${linearGradient.attr("id")})`);

          legend
            .append("text")
            .attr("class", "legend-label")
            .attr("id", "legend-label-left")
            .attr(
              "x",
              (width + this.margin.left + this.margin.right) / 2 -
                this.LEGEND_WIDTH / 2 -
                10
            )
            .attr(
              "y",
              height +
                this.margin.top +
                this.LEGEND_MARGIN_TOP +
                this.LEGEND_HEIGHT / 2
            )
            .attr("dy", 3)
            .attr("text-anchor", "end")
            .text(this.renderData[0].size);

          legend
            .append("text")
            .attr("class", "legend-label")
            .attr("id", "legend-label-right")
            .attr(
              "x",
              (width + this.margin.left + this.margin.right) / 2 +
                this.LEGEND_WIDTH / 2 +
                10
            )
            .attr(
              "y",
              height +
                this.margin.top +
                this.LEGEND_MARGIN_TOP +
                this.LEGEND_HEIGHT / 2
            )
            .attr("dy", 3)
            .attr("text-anchor", "middle")
            .text(this.renderData[this.renderData.length - 1].size);
        }

        const rectGroup = mainGroup
          .selectAll(".rectGroup")
          .data(this.renderData)
          .enter()
          .append("g")
          .attr("class", (d) => `rectGroup rectGroup_${d.geneId}`)
          .style("cursor", "pointer")
          .on("mouseover", (_, d) => {
            this.highlightRect(d, this.meta.id, false);
            // this.$bus.$emit("highlight-row", ["disease", d[this.meta.id]]);
          })
          .on("mouseout", (_, d) => {
            this.deHighlightRect(d, this.meta.id, false);
            // this.$bus.$emit("recover-row", ["disease", d[this.meta.id]]);
          })
          .on("mousedown", (e) => {
            e.preventDefault();
          })
          .on("click", (_, d) => {
            clearTimeout(this.eventTimer);
            this.eventTimer = setTimeout(() => {
              this.activeRectElement(d, this.meta.id, false);
            }, 300);
          })
          .on("dblclick", (_, d) => {
            clearTimeout(this.eventTimer);
            if (d.isActive === true) return;
            d3.selectAll(".rectGroup").each((d) => {
              d.isActive = false;
            });
            d.isActive = true;
            this.clearSubTreemap();
            this.xScale.domain([d.bounds.x, d.bounds.x + d.bounds.w]);
            this.yScale.domain([d.bounds.y, d.bounds.y + d.bounds.h]);
            this.updateTreemap(true).then(() => {
              this.addSubTreemap(d, { w: width, h: height });
            });
            // activeRect(d);
          });

        rectGroup
          .append("rect")
          .attr("class", (d) => `rect rect_${d[this.meta.id]}`)
          .style("fill", (d) => colorCompute(sizeLinear(d.size)))
          .style("stroke", (d) =>
            this.activeDisease === d[this.meta.id]
              ? this.ACTIVE_STROKE_COLOR
              : this.STROKE_COLOR
          )
          .style("stroke-width", (d) =>
            this.activeDisease === d[this.meta.id]
              ? this.ACTIVE_STROKE_WIDTH
              : this.STROKE_WIDTH
          )
          .attr("x", (d) => this.xScale(d.bounds.x))
          .attr("y", (d) => this.yScale(d.bounds.y))
          .attr(
            "width",
            (d) =>
              this.xScale(d.bounds.x + d.bounds.w) - this.xScale(d.bounds.x)
          )
          .attr(
            "height",
            (d) =>
              this.yScale(d.bounds.y + d.bounds.h) - this.yScale(d.bounds.y)
          )
          .append("title")
          .text((d) => {
            return d[this.meta.name] + "\n" + d.size;
          });

        rectGroup
          .append("clipPath")
          .attr("id", (d, i) => `${d[this.meta.id]}_clip_${i}`)
          .append("rect")
          .attr("x", (d) => this.xScale(d.bounds.x))
          .attr("y", (d) => this.yScale(d.bounds.y))
          .attr(
            "width",
            (d) =>
              this.xScale(d.bounds.x + d.bounds.w - this.RECT_PADDING) -
              this.xScale(d.bounds.x)
          )
          .attr(
            "height",
            (d) =>
              this.yScale(d.bounds.y + d.bounds.h) - this.yScale(d.bounds.y)
          );

        rectGroup
          .append("text")
          .attr("class", (d) => `treemap-label treemaplabel_${d[this.meta.id]}`)
          .attr(
            "clip-path",
            (d, i) =>
              `url(${new URL(`#${d[this.meta.id]}_clip_${i}`, location)})`
          )
          .attr("x", (d) => this.xScale(d.bounds.x + this.RECT_PADDING))
          .attr("y", (d) => this.yScale(d.bounds.y + d.bounds.h / 2))
          .style("user-select", "none")
          .style("fill", function (d) {
            let c = colorCompute(sizeLinear(d.size));
            let hsl = d3.color(c).formatHsl();
            let light = hsl.split(",")[2].slice(0, -2);
            return light > 60 ? "black" : "white";
          })
          .text((d) => (d.size < this.sizeAverage ? "" : d[this.meta.name]))
          .append("title")
          .text((d) => {
            return d[this.meta.name] + "\n" + d.size;
          });
      });
    },
    
    activeRectElement(d, key, sub) {
      let id = d[key];
      let classPrefix = sub ? ".subRect" : ".rect";
      if (this.activeRect) {
        let prefix = this.activeRect.sub ? ".subRect" : ".rect";
        d3.selectAll(`${prefix}_${this.activeRect.id}`).style("filter", "none");
        if (this.activeRect.id === id) {
          this.activeRect = null;
          this.$bus.$emit("detail-box-change", {
            name: "",
            definition: "",
          });
        } else {
          this.activeRect = {
            sub: sub,
            id: id,
          };
          d3.selectAll(`${classPrefix}Group_${id}`).raise();
          d3.selectAll(`${classPrefix}_${id}`).style(
            "filter",
            "url(#dropShadow)"
          );
          this.$bus.$emit("detail-box-change", {
            name: sub ? d[this.meta.subMeta.name] : d[this.meta.name],
            definition: sub
              ? d[this.meta.subMeta.definition]
              : d[this.meta.definition],
          });
        }
      } else {
        this.activeRect = {
          sub: sub,
          id: id,
        };
        d3.selectAll(`${classPrefix}Group_${id}`).raise();
        d3.selectAll(`${classPrefix}_${id}`).style(
          "filter",
          "url(#dropShadow)"
        );
        this.$bus.$emit("detail-box-change", {
          name: sub ? d[this.meta.subMeta.name] : d[this.meta.name],
          definition: sub
            ? d[this.meta.subMeta.definition]
            : d[this.meta.definition],
        });
      }
    },
    highlightGene(geneId) {
      d3.selectAll('.rectGroup') // 移除旧高亮
    .classed('gene-highlight', false)
  
  // 应用新高亮
      d3.selectAll(`.rectGroup_${geneId}`)
    .classed('gene-highlight', true)
    .raise()
    },
    // 新增动态加载数据
    async reloadTreemapData(geneId) {
      try {
        const rawData = await this.$api.getDiseaseData(geneId)
    
    // 关键! 数据有效性校验
        if (!rawData?.length) throw new Error('无有效数据')
    
    // 标准化数据结构
        this.renderData = rawData.map(d => ({
          ...d,
          // 保证元ID字段与geneId对应
          [this.meta.id]: d.geneId, 
          [this.meta.name]: d.geneName || '未知',
          size: +d.size // 确保数值类型
        }))
    
        await this.$nextTick()
        this.clearSVGContainer()
        this.renderTreemap() // !必须重绘
    
      } catch (error) {
        console.error('数据加载失败:', error)
        this.renderData = [] // 清空无效数据
      }
    },
    beforeDestroy() {
      this.$bus.$off('gene-selected');
    },
    highlightRect(d, key, sub) {
      let id = d[key];
      let classPrefix = sub ? ".subRect" : ".rect";
      d3.selectAll(`${classPrefix}Group_${id}`).raise();
      d3.selectAll(`${classPrefix}_${id}`).style("filter", "url(#dropShadow)");
      if (sub) {
        d[this.meta.subMeta.relationship].forEach((t) => {
          d3.selectAll(`.bars .rect_${t}`).style(
            "fill",
            this.HIGHLIGHT_POINT_FILL_COLOR
          );
        });
        if (this.activeRect === null) {
          this.$bus.$emit("detail-box-change", {
            name: d[this.meta.subMeta.name],
            definition: d[this.meta.subMeta.definition],
          });
        }
      } else {
        if (this.activeRect === null) {
          this.$bus.$emit("detail-box-change", {
            name: d[this.meta.name],
            definition: d[this.meta.definition],
          });
        }
      }
    },

    deHighlightRect(d, key, sub) {
      let activeId = this.activeRect ? this.activeRect.id : null;
      let classPrefix = sub ? ".subRect" : ".rect";
      let id = d[key];
      if (activeId !== id) {
        d3.selectAll(`${classPrefix}Group_${id}`).lower();
        d3.selectAll(`${classPrefix}_${id}`).style("filter", "none");
      }
      if (sub) {
        d[this.meta.subMeta.relationship].forEach((t) => {
          d3.selectAll(`.bars .rect_${t}`).style(
            "fill",
            this.activeTargetsByDisease.includes(t)
              ? this.ACTIVE_POINT_DISEASE_FILL_COLOR
              : this.activeTargets.includes(t)
              ? this.ACTIVE_POINT_FILL_COLOR
              : this.POINT_FILL_COLOR
          );
        });
      }
      if (this.activeRect === null) {
        this.$bus.$emit("detail-box-change", {
          name: "",
          definition: "",
        });
      }
    },

    updateLegend(startVal, endVal, startColor, endColor) {
      d3.select("#color-start").style("stop-color", startColor);
      d3.select("#color-end").style("stop-color", endColor);
      d3.select("#legend-label-left").text(startVal);
      d3.select("#legend-label-right").text(endVal);
    },

    addSubTreemap(d, parentBound) {
      const width =
        parentBound.w - this.innerMargin.left - this.innerMargin.right;
      const height =
        parentBound.h - this.innerMargin.top - this.innerMargin.bottom;
      if (height < 0) return;
      let bounds = {
        x: 0,
        y: 0,
        width: width,
        height: height,
      };
      let subData = d[this.meta.subMeta.field];
      subData.sort((d1, d2) => d2.size - d1.size);
      this.updateLegend(
        subData[0].size,
        subData[subData.length - 1].size,
        this.subLegendColor[0],
        this.subLegendColor[1]
      );
      let treemapLayout = new StripTreemap(subData, bounds, true);
      treemapLayout.layout();
      let colorCompute;
      let sizeLinear;

      let colorTop = d3.color(this.subLegendColor[0]);
      let colorBottom = d3.color(this.subLegendColor[1]);

      colorCompute = d3.interpolate(colorBottom, colorTop);

      sizeLinear = d3
        .scaleLinear()
        .domain([subData[subData.length - 1].size, subData[0].size])
        .range([0, 1]);

      const subGroup = d3
        .selectAll(`.rectGroup_${d[this.meta.id]}`)
        .append("g")
        .attr("class", "subTreemap")
        .attr(
          "transform",
          `translate(${this.innerMargin.left}, ${this.innerMargin.top})`
        );

      const subRectGroup = subGroup
        .selectAll(".subRectGroup")
        .data(subData)
        .enter()
        .append("g")
        .attr(
          "class",
          (d) => `subRectGroup subRectGroup_${d[this.meta.subMeta.id]}`
        )
        .on("mouseover", (e, d) => {
          e.stopPropagation();
          this.highlightRect(d, this.meta.subMeta.id, true);
          // this.$bus.$emit("highlight-row", ["disease", d[this.meta.id]]);
        })
        .on("mouseout", (e, d) => {
          e.stopPropagation();
          this.deHighlightRect(d, this.meta.subMeta.id, true);
          // this.$bus.$emit("recover-row", ["disease", d[this.meta.id]]);
        })
        .on("click", (e, d) => {
          e.stopPropagation();
          this.activeRectElement(d, this.meta.subMeta.id, true);
        });

      subRectGroup
        .append("rect")
        .attr("class", (d) => `subRect subRect_${d[this.meta.subMeta.id]}`)
        .style("fill", (d) => colorCompute(sizeLinear(d.size)))
        .style("stroke", (d) =>
          this.activeDisease === d[this.meta.id]
            ? this.ACTIVE_STROKE_COLOR
            : this.STROKE_COLOR
        )
        .style("stroke-width", (d) =>
          this.activeDisease === d[this.meta.id]
            ? this.ACTIVE_STROKE_WIDTH
            : this.STROKE_WIDTH
        )
        .attr("x", (d) => d.bounds.x)
        .attr("y", (d) => d.bounds.y)
        .attr("width", (d) => d.bounds.w)
        .attr("height", (d) => d.bounds.h)
        .append("title")
        .text((d) => {
          return d[this.meta.subMeta.name] + "\n" + d.size;
        });

      subRectGroup
        .append("clipPath")
        .attr("id", (d, i) => `${d[this.meta.subMeta.id]}_clip_${i}`)
        .append("rect")
        .attr("x", (d) => d.bounds.x)
        .attr("y", (d) => d.bounds.y)
        .attr("width", (d) => d.bounds.w - this.RECT_PADDING)
        .attr("height", (d) => d.bounds.h);

      subRectGroup
        .append("text")
        .attr(
          "class",
          (d) => `sub_treemaplabel sub_treemaplabel_${d[this.meta.subMeta.id]}`
        )
        .attr(
          "clip-path",
          (d, i) =>
            `url(${new URL(`#${d[this.meta.subMeta.id]}_clip_${i}`, location)})`
        )
        .attr("x", (d) => d.bounds.x + this.RECT_PADDING)
        .attr("y", (d) => d.bounds.y + d.bounds.h / 2)
        .style("user-select", "none")
        .style("fill", function (d) {
          let c = colorCompute(sizeLinear(d.size));
          let hsl = d3.color(c).formatHsl();
          let light = hsl.split(",")[2].slice(0, -2);
          // console.log(light);
          return light > 60 ? "black" : "white";
        })
        .text((d) => d[this.meta.subMeta.name])
        .append("title")
        .text((d) => {
          return d[this.meta.subMeta.name] + "\n" + d.size;
        });
    },

    clearSubTreemap() {
      d3.selectAll(".subTreemap").remove();
    },

    updateTreemap(detail) {
      const rectGroup = d3.selectAll(".rectGroup");
      const rectTransition = rectGroup
        .selectAll(".rect")
        .transition()
        .duration(1000)
        .attr("x", (d) => this.xScale(d.bounds.x))
        .attr("y", (d) => this.yScale(d.bounds.y))
        .attr(
          "width",
          (d) => this.xScale(d.bounds.x + d.bounds.w) - this.xScale(d.bounds.x)
        )
        .attr(
          "height",
          (d) => this.yScale(d.bounds.y + d.bounds.h) - this.yScale(d.bounds.y)
        );

      rectGroup
        .selectAll("clipPath")
        .selectAll("rect")
        .attr("x", (d) => this.xScale(d.bounds.x))
        .attr("y", (d) => this.yScale(d.bounds.y))
        .attr(
          "width",
          (d) =>
            this.xScale(d.bounds.x + d.bounds.w - this.RECT_PADDING) -
            this.xScale(d.bounds.x)
        )
        .attr(
          "height",
          (d) => this.yScale(d.bounds.y + d.bounds.h) - this.yScale(d.bounds.y)
        );

      const labelTransition = rectGroup
        .selectAll(".treemap-label")
        .transition()
        .duration(1000)
        .attr("dy", detail ? 15 : 0)
        .attr("dx", detail ? 5 : 0)
        .attr("x", (d) =>
          this.xScale(d.bounds.x + (detail ? 0 : this.RECT_PADDING))
        )
        .attr("y", (d) =>
          this.yScale(d.bounds.y + (detail ? 0 : d.bounds.h / 2))
        )
        .text((d) => {
          if (detail) {
            return `${d[this.meta.name]} ${d.size}`;
          } else {
            return d.size < this.sizeAverage ? "" : d[this.meta.name];
          }
        });

      d3.selectAll(".legend").raise();

      return Promise.all([rectTransition.end(), labelTransition.end()]);
    },

    shrinkTreemap() {
      let width = this.$el.offsetWidth - this.margin.left - this.margin.right;
      let height = this.$el.offsetHeight - this.margin.top - this.margin.bottom;
      let xDomain = this.xScale.domain();
      let yDomain = this.yScale.domain();
      if (
        xDomain[0] === 0 &&
        xDomain[1] === width &&
        yDomain[0] === 0 &&
        yDomain[1] === height
      )
        return;
      this.xScale.domain([0, width]);
      this.yScale.domain([0, height]);
      d3.selectAll(".rectGroup").each((d) => {
        d.isActive = false;
      });
      this.updateLegend(
        this.renderData[0].size,
        this.renderData[this.renderData.length - 1].size,
        this.legendColor[0],
        this.legendColor[1]
      );
      this.clearSubTreemap();
      this.updateTreemap(false);
    },

    clearLayout() {
      this.xScale = null;
      this.yScale = null;
    },

    clearSVGContainer() {
      d3.select("#treemap-container").select("svg").remove();
    },
    generateRandomData() {
      const randomData = [];
      const dataCount = Math.floor(Math.random() * 20) + 5; // 随机生成5到25条数据
      for (let i = 0; i < dataCount; i++) {
        randomData.push({
          geneId: `gene_${i}`,
          geneName: `Gene ${i}`,
          size: Math.floor(Math.random() * 100) + 1, // 随机生成1到100的大小
          isActive: false,
        });
      }
      return randomData;
    },
    loadRandomData() {
      this.renderData = this.generateRandomData();
      this.renderData.sort((a, b) => b.size - a.size);
      this.clearSVGContainer();
      this.renderTreemap();
    },
  },

  mounted() {
    window.addEventListener(
      "resize",
      _.debounce(() => {
        this.clearLayout();
        this.clearSVGContainer();
        try {
          this.renderTreemap();
        } catch (e) {
          console.log("Container is not big enough for the charts");
        }
      }, 300)
    );
    this.$bus.$on('gene-selected', ({ geneId }) => {
      this.activeGene = geneId
      this.$nextTick(() => {
        this.reloadTreemapData(geneId).then(() => {
        this.highlightGene(geneId);
        });
      });
    })
  },
};
</script>
<style lang="scss" scoped>
#treemap-container {
  height: 100%;
  position: relative;
}

.treemap-toggle {
  top: 5px;
  right: 5px;
  font-size: 12px;
  cursor: pointer;
}
.gene-highlight rect {
  transition: all 0.3s;
  filter: drop-shadow(0 0 8px rgba(91,143,249,0.5));
  stroke: #5B8FF9 !important;
}

.treemap-svg {
  transition: opacity 0.3s;
  &.loading {
    opacity: 0.5;
  }
}
</style>