<template>
  <div id="grid-set-container">
    <div
      id="grid-set"
      ref="gridSet"
    ></div>
  </div>
</template>
<script>
import * as d3 from "d3";
// import { extractCombinations } from "@upsetjs/vue";
import _ from "lodash";
import { TreeNode, Point } from "@/utils/dataStructure";
import { roundPathCorners } from "@/utils/rounding";
import Shape from "@doodle3d/clipper-js";

export default {
  data() {
    return {
      renderSets: [],
      subGroupInfo: [],
      subGroupLinks: [],
      currentZoomLevel: 1, 
      currentSVGTranslateX: null,
      currentSVGTranslateY: null,

      color20: d3.scaleOrdinal(d3.schemePaired),
      MARGIN: {
        TOP: 0,
        LEFT: 0,
        BOTTOM: 0,
        RIGHT: 0,
      },
      GAP: 4,
      PADDING: 2,
      BOARDER_SIZE: 1,
      ELEMENT_WIDTH: 10,
      SET_BOARDER_WIDTH: 1,
      // Subset render settings
      SUBGROUP_STROKE: "black",
      SUBGROUP_STROKE_WIDTH: "0.7px", //(borderPadding/4) + "px";
      SMALLER_SUBGROUP_STROKE_WIDTH: "1px", //(borderPadding/4) + "px";
      SUBGROUP_STROKE_OPACITY: "1",
      SUBGROUP_FILL: "white",
      SUBGROUP_FILL_OPACITY: "0.5",
      TOP_BOARDER_EXTENT: 0,

      // Set render settings
      SET_FILL: "white",
      SET_FILL_OPACITY: "1",
      SET_STROKE: "black",
      USER_SET_STROKE: "blue",
      SET_STROKE_OPACITY: "1",
      SET_STROKE_WIDTH: "0.8px",
      // Element
      ELEMENT_STROKE_COLOR: "gray",
      ELEMENT_STROKE_WIDTH: "0.7px",
      ELEMENT_STROKE_OPACITY: 0.5,
      ELEMENT_DEFAULT_FILL: "gray",
      ELEMENT_FILL_OPACITY: 0.7,
      INACTIVE_FILL_OPACITY: 0.05,
      // UNKNOWN_FILL_OPACITY: 0.2,

      // ACTIVE: 1,
      // INACTIVE: 0,
      // UNKNOWN: 2,

      HIGHLIGHTED_ELEMENT_STROKE_WIDTH: "1px",
      HIGHLIGHTED_ELEMENT_STROKE_COLOR: "red",

      FIXED_ELEMENT_STROKE_COLOR: "blue",
      FIXED_ELEMENT_BY_CONNET_STROKE_COLOR: "green",

      linkThicknessFactor: 1,

      // activePixels: [],
      activeElements: [],

      elementHoverTimer: null,
    };
  },

  watch: {
    elements: {
      handler() {
        try {
          this.clearSVGContainer();
          this.subGroupLinks = [];
          // this.activeSubGroups = [];
          // this.activePixels = [];
          // this.activeElements = [];
          // this.subGroupInfo = [];
          // if (this.elements.length > 0) {
          this.$nextTick(function () {
            this.parseData();
            this.renderSets.forEach((s, i) => {
              this.generateTree(s, i);
              this.gridTreeMap(s);
              this.processRenderData(s);
            });
            this.renderGridSet(this.renderSets);
          });
        } catch (e) {
          console.log(e);
        }
        // }
      },
      immediate: true,
      deep: true,
    },

    filterConditions: {
      handler() {
        let degreeRange = this.filterConditions.degreeFilter;
        let filterSets = this.filterConditions.setFilter;
        let isClear = true;

        for (let val of filterSets) {
          if (val === 1 || val === 0) {
            isClear = false;
            break;
          }
        }
        if (
          degreeRange[0] === 1 &&
          degreeRange[1] === this.maxDegree &&
          isClear
        ) {
          this.updateSubGroupBorders();
          this.updateSubGroupLinks();
          return;
        }

        let [minDegree, maxDegree] = degreeRange;
        d3.selectAll(".subGroupBorder").each((d) => {
          let flag = true;
          let degree = d.degree;
          let combinedSets = d.binary;
          if (degree >= minDegree && degree <= maxDegree) {
            for (let i = 0; i < combinedSets.length; i++) {
              if (filterSets[i] === 0 || filterSets[i] === 1) {
                if (combinedSets[i] !== filterSets[i]) {
                  flag = false;
                  break;
                }
              }
            }

            if (flag) {
              let nameIndex = this.activeSubGroups.indexOf(d.subsetName);
              if (nameIndex < 0) {
                this.$emit("update-active-subgroups", {
                  type: "add",
                  value: d.subsetName,
                });
              }
            }
          }
        });
        this.updateSubGroupBorders();
        this.updateSubGroupLinks();
      },
      deep: true,
    },

    filterAttrs: {
      handler() {
        d3.selectAll(".element").style("fill-opacity", (d) => {
          let flag = true;
          for (let attr of this.filterAttrs) {
            if (attr.type === "number") {
              let key = attr.field;
              let [minVal, maxVal] = attr.val;
              if (d[key] === null) {
                flag = true;
              } else {
                if (d[key] >= minVal && d[key] <= maxVal) {
                  flag = true;
                } else {
                  flag = false;
                  break;
                }
              }
            }
          }
          if (flag) {
            d.isActive = true;
            return this.ELEMENT_FILL_OPACITY;
          } else {
            d.isActive = false;
            return this.INACTIVE_FILL_OPACITY;
          }
        });
      },
      deep: true,
    },
  },

  computed: {},

  props: {
    elements: {
      type: Array,
      required: true,
    },

    sets: {
      type: Array,
      required: true,
    },

    combinations: {
      type: Array,
      required: true,
    },

    setLocationInfo: {
      type: Object,
      required: true,
    },

    activePixels: {
      type: Array,
      required: true,
    },

    activeItemsByConnet: {
      type: Map,
      required: true,
    },

    activeSubGroups: {
      type: Array,
      required: true,
    },

    filterConditions: {
      type: Object,
      default: () => ({
        degreeFilter: [1, Number.MAX_VALUE],
        setFilter: [],
      }),
    },

    filterAttrs: {
      type: Array,
      default: () => [],
    },

    maxDegree: {
      type: Number,
      default: Number.MAX_VALUE,
    },
  },

  methods: {
    run() {},

    parseData() {
      this.renderSets = _.cloneDeep(this.sets);
      // console.log(this.combinations);
      this.combinations.forEach((c) => {
        c.binary.forEach((d, i) => {
          if (d === 1) {
            let currentSet = this.renderSets[i];
            let subset = _.cloneDeep(c);
            currentSet.subsets = currentSet.subsets
              ? [...currentSet.subsets, subset]
              : [subset];
          }
        });
      });
    },

    generateTree(set, setIndex) {
      set.subsets.sort((s1, s2) => {
        let bit1 = s1.binary.join("");
        let bit2 = s2.binary.join("");
        return bit1.localeCompare(bit2);
      });

      set.subTree = generateSubTree(set.subsets, 0, setIndex);

      function generateSubTree(subsets, i, setIndex) {
        const len = subsets.length;
        if (len === 0) return null;
        if (i === setIndex) {
          let node = generateSubTree(subsets, i + 1, setIndex);
          return node;
        } else {
          if (subsets.length === 1)
            return new TreeNode(
              subsets[0],
              TreeNode.LEAF,
              subsets[0].cardinality
            );
          let node = new TreeNode(null, TreeNode.ROOT);
          let split = 0;
          while (split < len && subsets[split].binary[i] === 0) {
            split++;
          }
          node.lChild = generateSubTree(
            subsets.slice(0, split),
            i + 1,
            setIndex
          );
          node.rChild = generateSubTree(
            subsets.slice(split, len),
            i + 1,
            setIndex
          );
          node.size = subsets.reduce((sum, s) => sum + s.cardinality, 0);
          return node;
        }
      }
    },

    gridTreeMap(set) {
      const tree = set.subTree;
      const size = tree.size;
      const n = Math.floor(Math.sqrt(size));
      const m = Math.floor(size / n) + (size % n ? 1 : 0);
      const grid = new Array(m).fill(0).map(() => new Array(n).fill("#"));
      set["nRow"] = m;
      set["nCol"] = n;

      const RIGHT = true;
      // const LEFT = false;

      const DOWN = true;
      // const UP = false;

      const VERTICAL = true;
      const HORIZONTAL = false;

      fillGrid(tree, 0, "#", "0");

      function fillGrid(node, depth, parent, id) {
        let layout = depth % 2 === 0 ? HORIZONTAL : VERTICAL;
        let startPoint = findStartPoint(parent, layout);
        if (node.type === TreeNode.LEAF) {
          let pts = fill(startPoint, parent, id, node.size, layout);
          node.val.coordinate = pts;
        } else {
          fill(startPoint, parent, id, node.size, layout);
          if (node.lChild) fillGrid(node.lChild, depth + 1, parent + id, "0");
          if (node.rChild) fillGrid(node.rChild, depth + 1, parent + id, "1");
        }
      }

      function fill(startPoint, parent, id, size, layout) {
        let pts = new Array(size);
        let direction = startPoint.direction;
        if (layout) {
          for (let j = startPoint.x; j < n; j++) {
            if (direction === DOWN) {
              for (let i = startPoint.y; i < m; i++) {
                if (grid[i][j] === parent) {
                  grid[i][j] = parent + id;
                  size--;
                  pts[size] = new Point(j, i);
                  if (size === 0) return pts;
                }
              }
              startPoint.y = m - 1;
            } else {
              for (let i = startPoint.y; i >= 0; i--) {
                if (grid[i][j] === parent) {
                  grid[i][j] = parent + id;
                  size--;
                  pts[size] = new Point(j, i);
                  if (size === 0) return pts;
                }
              }
              startPoint.y = 0;
            }
            direction = !direction;
          }
        } else {
          for (let i = startPoint.y; i < m; i++) {
            if (direction === RIGHT) {
              for (let j = startPoint.x; j < n; j++) {
                if (grid[i][j] === parent) {
                  grid[i][j] = parent + id;
                  size--;
                  pts[size] = new Point(j, i);
                  if (size === 0) return pts;
                }
              }
              startPoint.x = n - 1;
            } else {
              for (let j = startPoint.x; j >= 0; j--) {
                if (grid[i][j] === parent) {
                  grid[i][j] = parent + id;
                  size--;
                  pts[size] = new Point(j, i);
                  if (size === 0) return pts;
                }
              }
              startPoint.x = 0;
            }
            direction = !direction;
          }
        }
      }

      function findStartPoint(parent, layout) {
        let direction = layout ? DOWN : RIGHT;
        let startPoint = null;
        if (layout) {
          for (let j = 0; j < n; j++) {
            if (direction === DOWN) {
              for (let i = 0; i < m; i++) {
                if (grid[i][j] === parent) {
                  startPoint = new Point(j, i, direction);
                  return startPoint;
                }
              }
            } else {
              for (let i = m - 1; i >= 0; i--) {
                if (grid[i][j] === parent) {
                  startPoint = new Point(j, i, direction);
                  return startPoint;
                }
              }
            }
            direction = !direction;
          }
        } else {
          for (let i = 0; i < m; i++) {
            if (direction === RIGHT) {
              for (let j = 0; j < n; j++) {
                if (grid[i][j] === parent) {
                  startPoint = new Point(j, i, direction);
                  return startPoint;
                }
              }
            } else {
              for (let j = n - 1; j >= 0; j--) {
                if (grid[i][j] === parent) {
                  startPoint = new Point(j, i, direction);
                  return startPoint;
                }
              }
            }
            direction = !direction;
          }
        }
      }
    },

    clearSVGContainer() {
      // this.subGroupLinks = [];
      // this.subGroupInfo = [];
      d3.select("#grid-set").select("svg").remove();
    },

    // querySubGroupsBySets() {},

    processRenderData(set) {
      let { nRow, nCol } = set;
      set.groupBoundaries = [];
      // 初始化集合位移
      set.xTranslate = 0;
      set.yTranslate = 0;

      // console.log(set);
      // console.log(this.setLocationInfo);
      if (set.name in this.setLocationInfo) {
        // console.log('k');
        set.fx = this.setLocationInfo[set.name].x;
        set.fy = this.setLocationInfo[set.name].y;
      }

      // The points in the last row of ths set
      let lastRowCoordinate = [];

      // calculate the borders of subsets
      let subsets = set.subsets;
      subsets.forEach((s) => {
        let coordinate = s.coordinate;
        coordinate.sort((p1, p2) => {
          if (p1.y === p2.y) return p1.x - p2.x;
          return p1.y - p2.y;
        });

        s.xTranslate = set.xTranslate;
        s.yTranslate = set.yTranslate;
        s.setId = set.id;
        s.elems.forEach((e, i) => {
          let coo = s.coordinate[i];
          e.isActive = true;
          e.x = coo.x;
          e.y = coo.y;
          e.degree = s.degree;
        });

        let rows = [];
        let index = -1;
        let preRow = -1;
        coordinate.forEach((coo) => {
          let y = coo.y;
          if (preRow === y) {
            rows[index].push(coo);
          } else {
            preRow = y;
            index++;
            rows.push([coo]);
          }

          if (coo.y === nRow - 1) lastRowCoordinate.push(coo);
        });

        let borderPoints = [];
        rows.forEach((row) => {
          let point = row[row.length - 1];
          borderPoints.push({
            x: point.x,
            y: point.y,
            position: "right",
          });
        });
        for (let i = rows.length - 1; i >= 0; i--) {
          let point = rows[i][0];
          borderPoints.push({
            x: point.x,
            y: point.y,
            position: "left",
          });
        }
        // console.log(borderPoints);
        s.borderPoints = this.getBorderPointPosition(borderPoints);
        s.viewBoxBorder = [];

        // calculate the location information of each subset
        let boundaries = this.computeBoundaries(coordinate);
        s.boundaries = boundaries;
        set.groupBoundaries.push(boundaries);

        let midPoint = {
          x: (boundaries.x1 + boundaries.x2) / 2,
          y: (boundaries.y1 + boundaries.y2) / 2,
        };
        s.midPoint = midPoint;

        let viewBoxMidPoint = {
          x: midPoint.x + s.xTranslate,
          y: midPoint.y + s.yTranslate,
        };
        s.viewBoxMid = viewBoxMidPoint;

        let subGroupWidth = boundaries.x2 - boundaries.x1;
        let subGroupHeight = boundaries.y2 - boundaries.y1;

        // collect related info for render group links
        this.subGroupInfo.push({
          size: s.cardinality,
          minSide: Math.min(subGroupHeight, subGroupWidth),
        });

        s.borderPath = this.generateBorderPath(s.borderPoints);
        this.appendSubGroupLink(s);
      });
      // calculate the set borders
      lastRowCoordinate.sort((c1, c2) => c1.x - c2.x);

      let setBorderPoints = [];
      let topLeft = {
        x: -this.SET_BOARDER_WIDTH,
        y: -(this.SET_BOARDER_WIDTH + this.TOP_BOARDER_EXTENT),
        position: "left",
      };
      setBorderPoints.push(topLeft);

      let topRight = {
        x: nCol - 1 + this.SET_BOARDER_WIDTH,
        y: -(this.SET_BOARDER_WIDTH + this.TOP_BOARDER_EXTENT),
        position: "right",
      };
      setBorderPoints.push(topRight);

      let bottomRight2 = {
        x: nCol - 1 + this.SET_BOARDER_WIDTH,
        y: nRow - 2 + (this.SET_BOARDER_WIDTH + this.TOP_BOARDER_EXTENT),
        position: "right",
      };
      setBorderPoints.push(bottomRight2);

      let bottomRight = {
        x:
          lastRowCoordinate[lastRowCoordinate.length - 1].x +
          this.SET_BOARDER_WIDTH,
        y:
          lastRowCoordinate[lastRowCoordinate.length - 1].y +
          this.SET_BOARDER_WIDTH,
        position: "right",
      };
      setBorderPoints.push(bottomRight);

      let bottomLeft = {
        x: lastRowCoordinate[0].x - this.SET_BOARDER_WIDTH,
        y: lastRowCoordinate[0].y + this.SET_BOARDER_WIDTH,
        position: "left",
      };
      setBorderPoints.push(bottomLeft);

      let bottomLeft2 = {
        x: -this.SET_BOARDER_WIDTH,
        y: nRow - 2 + this.SET_BOARDER_WIDTH,
        position: "left",
      };
      setBorderPoints.push(bottomLeft2);

      let setBorder = this.getBorderPointPosition(setBorderPoints);
      let setBorderPath = this.generateBorderPath(setBorder);
      let roundedBorderPath = roundPathCorners(setBorderPath, 5, false);
      set.borderPath = roundedBorderPath;

      // calculate the location information of the set
      let outerBoundaries = this.computeSetBoundaries(set.groupBoundaries);
      set.boundaries = outerBoundaries;

      let width = outerBoundaries.x2 - outerBoundaries.x1;
      let height = outerBoundaries.y2 - outerBoundaries.y1;
      set.width = width;
      set.height = height;

      set.setCenter = {
        x: (outerBoundaries.x1 + outerBoundaries.x2) / 2,
        y: (outerBoundaries.y1 + outerBoundaries.y2) / 2,
      };

      let viewBoxBoundaries = {
        x1: outerBoundaries.x1 + set.xTranslate,
        x2: outerBoundaries.x2 + set.xTranslate,
        y1: outerBoundaries.y1 + set.yTranslate,
        y2: outerBoundaries.y2 + set.yTranslate,
      };
      set.viewBoxBoundaries = viewBoxBoundaries;
      set.viewBoxCenter = {
        x: (viewBoxBoundaries.x1 + viewBoxBoundaries.x2) / 2,
        y: (viewBoxBoundaries.y1 + viewBoxBoundaries.y2) / 2,
      };

      let rank;
      this.subGroupInfo.sort((s1, s2) => s1.minSide - s2.minSide);
      this.subGroupInfo.forEach((_, i) => {
        if (i === 0) {
          this.subGroupInfo[i].sideRank = 1;
          rank = 1;
        } else {
          if (
            this.subGroupInfo[i].minSide === this.subGroupInfo[i - 1].minSide
          ) {
            this.subGroupInfo[i].sideRank = rank;
          } else {
            this.subGroupInfo[i].sideRank = rank + 1;
            rank++;
          }
        }
      });

      this.subGroupInfo.sort((s1, s2) => s2.size - s1.size);
      this.subGroupInfo.forEach((_, i) => {
        if (i === 0) {
          this.subGroupInfo[i].sizeRank = 1;
          rank = 1;
        } else {
          if (this.subGroupInfo[i].size === this.subGroupInfo[i - 1].size) {
            this.subGroupInfo[i].sizeRank = rank;
          } else {
            this.subGroupInfo[i].sizeRank = rank + 1;
            rank++;
          }
        }
        this.subGroupInfo[i].combinedRank =
          this.subGroupInfo[i].sideRank * this.subGroupInfo[i].sizeRank;
      });

      this.subGroupInfo.sort((s1, s2) => s1.combinedRank - s2.combinedRank);
      if (this.subGroupInfo[0])
        this.linkThicknessFactor =
          this.subGroupInfo[0].minSide / this.subGroupInfo[0].size;
      this.fixThicknessFactor(0.99);
    },

    renderGridSet(data) {
      d3.selection.prototype.moveToFront = function () {
        return this.each(function () {
          this.parentNode.appendChild(this);
        });
      };
      d3.selection.prototype.moveToBack = function () {
        return this.each(function () {
          let firstChild = this.parentNode.firstChild;
          if (firstChild) {
            this.parentNode.insertBefore(this, firstChild);
          }
        });
      };

      const svgWidth = this.$refs.gridSet.offsetWidth;
      const svgHeight = this.$refs.gridSet.offsetHeight;
      let width = svgWidth - this.MARGIN.LEFT - this.MARGIN.RIGHT;
      let height = svgHeight - this.MARGIN.TOP - this.MARGIN.BOTTOM;

      const viewZoom = d3.zoom().scaleExtent([0.3, 7]).on("zoom", zoom);
      const self = this;

      function zoom() {
        const transform = d3.zoomTransform(this);

        transform.scale(self.currentZoomLevel);
        transform.applyX(self.currentSVGTranslateX);
        transform.applyY(self.currentSVGTranslateY);

        self.currentSVGTranslateX = transform.x;
        self.currentSVGTranslateY = transform.y;
        self.currentZoomLevel = transform.k;

        d3.selectAll(".baseG").attr("transform", transform);
      }

      if (this.currentSVGTranslateX === null)
        this.currentSVGTranslateX = this.MARGIN.LEFT;
      if (this.currentSVGTranslateY === null)
        this.currentSVGTranslateY = this.MARGIN.TOP;

      const t = d3.zoomIdentity
        .translate(this.currentSVGTranslateX, this.currentSVGTranslateY)
        .scale(this.currentZoomLevel);
      // Drag
      let xDiff = 0,
        yDiff = 0;

      const setDrag = d3
        .drag()
        .on("start", dragstart)
        .on("drag", dragged)
        .on("end", dragend);

      function dragstart(e, d) {
        d3.select(this).moveToFront();
        d3.select(".subGroupLinkGroups").moveToFront();

        if (d.fx === null) {
          // console.log(e);
          d3.selectAll(".setGroup").each((d) => {
            d.fx = d.x;
            d.fy = d.y;
          });
        }

        let mouseX = e.x;
        let mouseY = e.y;
        let originalLeft = d.xTranslate;
        let originalTop = d.yTranslate;

        xDiff = mouseX - originalLeft;
        yDiff = mouseY - originalTop;

        d.startFx = d.fx;
        d.startFy = d.fy;
      }

      function dragged(e, d) {
        let mouseX = e.x;
        let mouseY = e.y;

        d.xTranslate = mouseX - xDiff;
        d.yTranslate = mouseY - yDiff;

        d.x = d.xTranslate + d.width / 2;
        d.y = d.yTranslate + d.height / 2;

        d.fx = d.x;
        d.fy = d.y;

        d3.select(this).attr("transform", (d) => {
          self.updateSet(d);
          return `translate(${d.xTranslate}, ${d.yTranslate})`;
        });

        if (d3.selectAll(".subGroupLinkGroups_set_" + d.id).size() > 0) {
          updateFixedLinksBySet(d.id);
        }
      }

      function dragend(_, d) {
        let location = {
          x: d.x,
          y: d.y,
        };
        self.$emit("update-setLocation", { setId: d.name, location });
      }

      const svg = d3
        .select("#grid-set")
        .append("svg")
        .attr("class", "main-svg")
        .attr("width", width + this.MARGIN.LEFT + this.MARGIN.RIGHT)
        .attr("height", height + this.MARGIN.TOP + this.MARGIN.BOTTOM)
        .call(viewZoom)
        .call(viewZoom.transform, t)
        .on("dblclick.zoom", null)
        .append("g")
        .attr("class", "baseG")
        .attr("transform", t);

      d3.selectAll(".main-svg")
        .append("text")
        .attr("x", 5)
        .attr("y", 5)
        .attr("dy", 10)
        .style("user-select", "none")
        .style("font-weight", "bolder")
        .text("Ingredient View");

      const setGroupG = svg.append("g").attr("class", "setGroupG");

      const setGridGroup = setGroupG
        .selectAll(".setGroup")
        .data(data)
        .enter()
        .append("g")
        .attr("class", (d) => `setGroup ${d.id}`)
        .attr("id", (d) => d.id)
        .style("opacity", "1")
        .call(setDrag);
      // Set border

      const simulation = d3
        .forceSimulation(data)
        .force(
          "collide",
          d3.forceCollide(function (d) {
            let width =
              d.width +
              (self.SET_BOARDER_WIDTH + 1) *
                (self.ELEMENT_WIDTH + self.GAP + self.PADDING);
            let height =
              d.height +
              (self.SET_BOARDER_WIDTH + 1) *
                (self.ELEMENT_WIDTH + self.GAP + self.PADDING);

            d["collideForce"] = Math.sqrt(width * width + height * height) / 2;
            return Math.sqrt(width * width + height * height) / 2;
          })
        )
        .force("center", d3.forceCenter(width / 3, height / 3))
        .stop();

      simulation.on("tick", tick).on("end", tickEnd);

      for (let i = 0; i < 120; i++) simulation.tick();
      tick();
      tickEnd();

      d3.selectAll(".setGroup")
        .append("path")
        .attr("class", (d) => `setBorder setBorder_${d.id}`)
        .attr("d", (d) => d.borderPath)
        .style("fill", this.SET_FILL)
        .style("fill-opacity", this.SET_FILL_OPACITY)
        .style("stroke", this.SET_STROKE)
        .style("stroke-opacity", this.SET_STROKE_OPACITY)
        .style("stroke-width", this.SET_STROKE_WIDTH)
        .on("mouseover", function () {
          d3.select(this).style("stroke", "red");
        })
        .on("mouseout", function () {
          deHighlightAllSets();
        });

      d3.selectAll(".setGroup")
        .append("foreignObject")
        .attr("x", (d) => {
          return (self.ELEMENT_WIDTH + self.GAP) * d.nCol - self.PADDING;
        })
        .attr("y", -(self.ELEMENT_WIDTH + self.ELEMENT_WIDTH - self.GAP))
        .attr("width", self.ELEMENT_WIDTH + 5)
        .attr("height", self.ELEMENT_WIDTH + 5)
        .style("cursor", "pointer")
        .append("xhtml:div")
        .on("mousedown", function (e) {
          e.stopPropagation();
        })
        .on("click", function (e, d) {
          // console.log(d.herbId);
          if (e.defaultPrevented) return;
          self.$emit("remove-usedHerbs", d.name);
        })
        .append("i")
        .attr("class", "el-icon-close")
      // console.log(setGridGroup);
      // Set label
      const newSetLabel = d3
        .selectAll(".setGroup")
        .append("foreignObject")
        .attr("x", -this.GAP)
        .attr(
          "y",
          -(this.ELEMENT_WIDTH + this.ELEMENT_WIDTH - this.GAP + (this.GAP - 1))
        )
        .attr("width", (d) => (self.ELEMENT_WIDTH + self.GAP) * d.nCol)
        .attr("height", this.ELEMENT_WIDTH + 5)
        .attr("class", "newSetLabelFO")
        .append("xhtml:div")
        .style("height", "100%")
        .style("width", "100%");

      newSetLabel.each(function (d) {
        d3.select(this)
          .append("div")
          .attr("class", "textLabelSpan pull-left disable-select")
          .style("width", d.nCol * (self.ELEMENT_WIDTH + self.GAP) + "px")
          .html(d.pinyinName);
      });

      d3.selectAll(".newSetLabelFO")
        .append("svg:title")
        .html((d) => d.pinyinName);
      // Subset border
      setGridGroup
        .selectAll(".groupBorder")
        .data((d) => d.subsets)
        .enter()
        .append("path")
        .attr(
          "class",
          (d) => `subGroupBorder setSubGroup_${d.subsetName.hashCode()}`
        )
        .attr("d", (d) => d.borderPath)
        .style("fill", this.SUBGROUP_FILL)
        .style("fill-opacity", this.SUBGROUP_FILL_OPACITY)
        .style("stroke", this.SUBGROUP_STROKE)
        .style("stroke-opacity", this.SUBGROUP_STROKE_OPACITY)
        .style("stroke-width", function (d) {
          if (d.cardinality < 10) {
            return this.SMALLER_SUBGROUP_STROKE_WIDTH;
          } else {
            return this.SUBGROUP_STROKE_WIDTH;
          }
        })
        .on("mouseover", (_, d) => {
          drawTempSubGroupLink(d.subsetName);
          highlightSetByGroupName(d.subsetName);
        })
        .on("mouseout", (_, d) => {
          deHighlightAllSets();
          removeTempSubGroupLink(d.subsetName);
        })
        .on("mousedown", (e) => {
          e.stopPropagation();
        })
        .on("dblclick", (_, d) => {
          let subGroupName = d.subsetName;
          let index = self.activeSubGroups.indexOf(subGroupName);
          // console.log("l");
          if (index < 0) {
            this.$emit("update-active-subgroups", {
              type: "add",
              value: subGroupName,
            });
          } else
            this.$emit("update-active-subgroups", {
              type: "remove",
              value: index,
            });
          this.updateSubGroupBorders();
          this.updateSubGroupLinks();
        });

      const subGroups = setGridGroup
        .selectAll("g")
        .data((d) => d.subsets)
        .enter()
        .append("g")
        .attr("class", (d) => `subSetGroup ${d.subsetName}`);

      const elementPixels = subGroups
        .selectAll("g")
        .data((d) => d.elems)
        .enter()
        .append("g")
        .attr("class", (d) => `element element_${d.id}`)
        .attr(
          "transform",
          (d) =>
            `translate(${(this.ELEMENT_WIDTH + this.GAP) * d.x},${
              (this.ELEMENT_WIDTH + this.GAP) * d.y
            })`
        );

      renderPixels();
      renderELementCharts();
      renderShapeSize();
      renderShapeColor();
      renderSubGroupColor();
      this.updateSubGroupBorders();

      function renderPixels() {
        let timer = null;
        elementPixels
          .append("path")
          .attr("class", (d) => `pathElement pathElement_${d.id}`);

        const elementChartG = elementPixels
          .append("g")
          .attr("class", (d) => `elementChart elementChart_${d.id}`);

        elementChartG
          .append("mask")
          .attr("x", 0)
          .attr("y", 0)
          .attr("id", (d) => `chartMask_${d.id}`)
          .attr("class", (d) => `elementChart elementChart_${d.id}`);

        elementChartG
          .append("path")
          .attr("class", (d) => `chartPathElement chartPath_${d.id}`);

        elementChartG
          .append("path")
          .attr("class", (d) => `chartFillPath chartFillPath_${d.id}`);

        d3.selectAll(".element")
          .style("stroke", (d) => {
            if (self.activePixels.indexOf(d.id) > -1)
              return self.FIXED_ELEMENT_STROKE_COLOR;
            return self.ELEMENT_STROKE_COLOR;
          })
          .style("stroke-opacity", self.ELEMENT_STROKE_OPACITY)
          .style("cursor", "pointer")
          .on("mouseover", function (_, d) {
            self.elementHoverTimer = setTimeout(() => {
              d3.selectAll(".setGroup").each(function () {
                let elementGroup = d3
                  .select(this)
                  .selectAll(".element_" + d.id);
                if (!elementGroup.empty()) {
                  let setId = d3.select(this).datum().id;
                  d3.selectAll(".setBorder_" + setId).style("stroke", "red");
                  elementGroup
                    .style(
                      "stroke-width",
                      self.HIGHLIGHTED_ELEMENT_STROKE_WIDTH
                    )
                    .style("stroke", self.HIGHLIGHTED_ELEMENT_STROKE_COLOR);
                }
              });
              self.$bus.$emit("highlight-row", ["ingredient", d.id]);
              drawTempSubGroupLink(d.subGroupName);
            }, 500);
          })
          .on("mouseout", function (_, d) {
            clearTimeout(self.elementHoverTimer);
            deHighlightAllSets();
            // console.log(d);
            removeTempSubGroupLink(d.subGroupName);
            let activeItemIdsByConnet = [...self.activeItemsByConnet.keys()];
            if (activeItemIdsByConnet.includes(d.id)) {
              d3.selectAll(".element_" + d.id).style(
                "stroke",
                self.FIXED_ELEMENT_BY_CONNET_STROKE_COLOR
              );
            } else {
              if (self.activePixels.indexOf(d.id) < 0) {
                d3.selectAll(".element_" + d.id)
                  .style("stroke", self.ELEMENT_STROKE_COLOR)
                  .style("stroke-width", self.ELEMENT_STROKE_WIDTH);
              } else {
                d3.selectAll(".element_" + d.id).style(
                  "stroke",
                  self.FIXED_ELEMENT_STROKE_COLOR
                );
              }
            }
            self.$bus.$emit("recover-row", ["ingredient", d.id]);
          })
          .on("mousedown", (e) => {
            e.stopPropagation();
          })
          .on("click", function (e, d) {
            if (e.ctrlKey) {
              let activeItem = [];
              let indices = [];
              let flag = true;
              d3.select(this.parentNode)
                .selectAll(".element")
                .each((d) => {
                  let idIndex = self.activePixels.indexOf(d.id);
                  if (idIndex < 0) {
                    if (d.isActive) {
                      activeItem.push(d.id);
                      flag = false;
                    }
                  } else {
                    indices.push(idIndex);
                  }
                });
              if (flag)
                self.$emit("update-active-pixels", {
                  type: "remove",
                  value: indices,
                });
              else
                self.$emit("update-active-pixels", {
                  type: "add",
                  value: activeItem,
                });
              updateActiveElement();
            } else {
              clearTimeout(timer);
              timer = setTimeout(() => {
                let id = d.id;
                let idIndex = self.activePixels.indexOf(id);
                if (idIndex < 0) {
                  self.$emit("update-active-pixels", {
                    type: "add",
                    value: id,
                  });
                  self.activeElements.push(d);
                } else {
                  self.$emit("update-active-pixels", {
                    type: "remove",
                    value: idIndex,
                  });
                  self.activeElements.splice(idIndex, 1);
                }
                updateActiveElement();
              }, 300);
            }
          })
          .on("dblclick", function (_, d) {
            clearTimeout(timer);
            let subGroupName = d.subGroupName;
            let nameIndex = self.activeSubGroups.indexOf(subGroupName);

            if (nameIndex < 0) {
              self.$emit("update-active-subgroups", {
                type: "add",
                value: subGroupName,
              });
            } else {
              self.$emit("update-active-subgroups", {
                type: "remove",
                value: nameIndex,
              });
            }

            self.updateSubGroupBorders();
            self.updateSubGroupLinks();
            d3.select(".element_" + d.id).moveToFront();
          });
      }

      function renderELementCharts() {
        d3.selectAll(".elementChart").attr("visibility", "hidden");
        d3.selectAll(".pathElement").attr("visibility", "visible");
      }

      function renderShapeSize() {
        const sym = d3.symbol();
        let type = d3.symbolSquare;
        sym.type(type);
        sym.size(self.ELEMENT_WIDTH * self.ELEMENT_WIDTH);
        d3.selectAll(".pathElement").attr("d", sym());

        d3.selectAll(".pathElement").attr(
          "transform",
          `translate(${self.ELEMENT_WIDTH / 2}, ${
            self.ELEMENT_WIDTH / 2
          }) rotate(0)`
        );
      }

      function renderShapeColor() {
        d3.selectAll(".element")
          .attr("fill", self.ELEMENT_DEFAULT_FILL)
          .attr("fill-opacity", (d) => {
            if (d.isActive) {
              return self.ELEMENT_FILL_OPACITY;
            } else {
              return self.INACTIVE_FILL_OPACITY;
            }
          });
      }

      function renderSubGroupColor() {
        d3.selectAll(".subGroupBorder").style("fill", self.SUBGROUP_FILL);
      }

      function drawTempSubGroupLink(subGroupName) {
        let hashName = subGroupName.hashCode();
        if (self.activeSubGroups.indexOf(subGroupName) < 0) {
          svg.selectAll(".subGroupLinkGroupsTemp").remove();
          let tempLinks = self.getSubGroupByName(subGroupName);
          if (tempLinks.subGroups.length > 1) {
            d3.selectAll(`.setSubGroup_${hashName}`)
              .style("stroke", "none")
              .style("stroke-opacity", 0)
              .style("stroke-width", 0)
              .style("fill", self.color20(hashName));
          }
          tempLinks.subGroups.sort(
            (s1, s2) => s1.viewBoxMid.x - s2.viewBoxMid.x
          );
          let processedSubGroupLinks = self.constructLinks(tempLinks);
          drawTempLink(processedSubGroupLinks);
        } else {
          // console.log(hashName);
          d3.selectAll(`.setSubGroup_${hashName}`).style("fill-opacity", 0.8);
          d3.selectAll(`.subGroupLink${hashName}`)
            .style("stroke-opacity", 0.8)
            .style("opacity", 0.8);
        }
      }

      function drawTempLink(processedSubGroupLinks) {
        const subGroupLinkGroups = svg
          .selectAll(".subGroupLinkGroupsTemp")
          .data(processedSubGroupLinks)
          .enter()
          .append("g")
          .attr(
            "class",
            (d, i) =>
              `subGroupLinkGroupsTemp subGroupLinkGroupsTemp_${d.subGroupName.hashCode()}_${i}`
          );

        let subGroupDefs = subGroupLinkGroups
          .append("defs")
          .attr(
            "class",
            (d, i) =>
              `subGroupDefsTemp subGroupDefsTemp_${d.subGroupName.hashCode()}_${i}`
          );

        subGroupDefs
          .append("clipPath")
          .attr("id", (d, i) => {
            // console.log(d);
            return (
              "subGroupLinkClipPathTemp_" +
              d.subGroups[0].subsetName.hashCode() +
              "_" +
              d.subGroups[1].subsetName.hashCode() +
              "_" +
              i
            );
          })
          .append("path")
          .attr("d", function (d) {
            return self.computeSingleClipPath(d);
          });

        subGroupLinkGroups
          .append("path")
          .attr(
            "class",
            (d, i) =>
              `subGroupLinkTemp subGroupLinkTemp_${d.subGroupName.hashCode()}_${i}`
          )
          .attr("d", function (d) {
            return self.drawSubGroupLink(d);
          })
          .attr("stroke-width", (d) => {
            if (d.size > 5) {
              return d.size * self.linkThicknessFactor;
            } else {
              return 5 * self.linkThicknessFactor;
            }
          })
          .attr("stroke-linecap", "butt")
          .attr("fill", "none")
          .attr("clip-path", function (d, i) {
            return (
              "url(#subGroupLinkClipPathTemp_" +
              d.subGroups[0].subsetName.hashCode() +
              "_" +
              d.subGroups[1].subsetName.hashCode() +
              "_" +
              i +
              ")"
            );
          })
          .style("stroke", function (d) {
            return self.color20(d.subGroupName.hashCode());
          })
          .style("stroke-opacity", function (d) {
            if (d.size > 4) {
              return self.SUBGROUP_FILL_OPACITY;
            } else {
              return "0.8";
            }
          })
          .style("opacity", function (d) {
            if (d.size > 4) {
              return self.SUBGROUP_FILL_OPACITY;
            } else {
              return "0.8";
            }
          });
      }

      function highlightSetByGroupName(subGroupName) {
        d3.selectAll(".setGroup").each(function (d) {
          if (subGroupName.split("_").indexOf(d.name) != -1) {
            let id = d.id;
            d3.select(".setBorder_" + id).style("stroke", "red");
          }
        });
      }

      function updateActiveElement() {
        d3.selectAll(".element")
          .style("stroke", (d) => {
            if (self.activePixels.indexOf(d.id) > -1)
              return self.FIXED_ELEMENT_STROKE_COLOR;
            return self.ELEMENT_STROKE_COLOR;
          })
          .style("stroke-width", (d) => {
            if (self.activePixels.indexOf(d.id) > -1)
              return self.HIGHLIGHTED_ELEMENT_STROKE_WIDTH;
            return self.ELEMENT_STROKE_WIDTH;
          });
      }

      function deHighlightAllSets() {
        d3.selectAll(".setBorder").style("stroke", self.SET_STROKE);
      }

      function removeTempSubGroupLink(subGroupName) {
        svg.selectAll(".subGroupLinkGroupsTemp").remove();
        let hashName = subGroupName.hashCode();
        if (self.activeSubGroups.indexOf(subGroupName) == -1) {
          d3.selectAll(`.setSubGroup_${hashName}`)
            .style("stroke", self.SUBGROUP_STROKE)
            .style("stroke-opacity", self.SUBGROUP_STROKE_OPACITY)
            .style("stroke-width", function (d) {
              if (d.cardinality < 10) {
                return self.SMALLER_SUBGROUP_STROKE_WIDTH;
              }
              return self.SUBGROUP_STROKE_WIDTH;
            })
            .style("fill", self.SUBGROUP_FILL)
            .style("fill-opacity", self.SUBGROUP_FILL_OPACITY);
        } else {
          d3.selectAll(`.setSubGroup_${hashName}`).style(
            "fill-opacity",
            self.SUBGROUP_FILL_OPACITY
          );

          d3.selectAll(`.subGroupLink${hashName}`)
            .style("stroke-opacity", function (d) {
              if (d.size > 4) {
                return self.SUBGROUP_FILL_OPACITY;
              } else {
                return "0.8";
              }
            })
            .style("opacity", function (d) {
              if (d.size > 4) {
                return self.SUBGROUP_FILL_OPACITY;
              } else {
                return "0.8";
              }
            });
        }
      }

      function tick() {
        setGridGroup.attr("transform", (d) => {
          // console.log(d);
          d.xTranslate = d.x - d.width / 2;
          d.yTranslate = d.y - d.height / 2;
          self.updateSet(d);
          return `translate(${d.xTranslate}, ${d.yTranslate})`;
        });
        self.updateSubGroupLinks();
      }

      function tickEnd() {
        d3.selectAll(".setGroup").each((d) => {
          let location = {
            x: d.x,
            y: d.y,
          };
          // console.log(location);
          self.$emit("update-setLocation", { setId: d.name, location });
          d.fx = d.x;
          d.fy = d.y;
        });
      }

      function updateFixedLinksBySet(setID) {
        d3.selectAll(".subGroupLinkClipPathPath_" + setID).attr(
          "d",
          function (d) {
            return self.computeSingleClipPath(d);
          }
        );

        d3.selectAll(".subGroupLink_" + setID)
          .attr("d", function (d) {
            return self.drawSubGroupLink(d);
          })
          .attr("clip-path", function (d) {
            return (
              "url(#subGroupLinkClipPath_" +
              d.name.hashCode() +
              "_" +
              d.index +
              ")"
            );
          });
      }
    },

    updateSubGroupBorders() {
      d3.selectAll(".subGroupBorder")
        .style("stroke", this.SUBGROUP_STROKE)
        .style("stroke-opacity", this.SUBGROUP_STROKE_OPACITY)
        .style("stroke-width", (d) => {
          if (d.cardinality < 10) return this.SMALLER_SUBGROUP_STROKE_WIDTH;
          else return this.SUBGROUP_STROKE_WIDTH;
        })
        .style("fill", this.SUBGROUP_FILL);

      for (let subGroupName of this.activeSubGroups) {
        d3.selectAll(`.setSubGroup_${subGroupName.hashCode()}`)
          .style("stroke", "none")
          .style("stroke-opacity", 0)
          .style("stroke-width", 0)
          .style("fill", (d) => this.color20(d.subsetName.hashCode()));
      }
    },

    updateSubGroupLinks() {
      let filteredLinks = this.subGroupLinks.filter(
        (s) =>
          this.activeSubGroups.includes(s.subGroupName) &&
          s.subGroups.length > 1
      );
      for (let link of filteredLinks) {
        link.subGroups.sort((s1, s2) => s1.viewBoxMid.x - s2.viewBoxMid.x);
      }
      let processedLinks = this.processSubGroupLinks(filteredLinks);
      this.drawPersistedLinks(processedLinks);
    },

    drawPersistedLinks(processedSubGroupLinks) {
      d3.selectAll(".subGroupLinkGroups").remove();
      const subGroupLinkGroups = d3
        .selectAll(".baseG")
        .selectAll(".subGroupLinkGroups")
        .data(processedSubGroupLinks)
        .enter()
        .append("g")
        .attr("class", function (d) {
          return (
            "subGroupLinkGroups subGroupLinkGroups_set_" +
            d.source +
            " subGroupLinkGroups_set_" +
            d.target +
            " subGroupLinkGroups_" +
            d.name.hashCode() +
            "_" +
            d.index
          );
        });

      var subGroupDefs = subGroupLinkGroups
        .append("defs")
        .attr("class", function (d) {
          return (
            "subGroupDefs subGroupDefs_" + d.name.hashCode() + "_" + d.index
          );
        });

      subGroupDefs
        .append("clipPath")
        .attr("id", function (d) {
          return "subGroupLinkClipPath_" + d.name.hashCode() + "_" + d.index;
        })
        .append("path")
        .attr("class", function (d) {
          return (
            "subGroupLinkClipPathPath subGroupLinkClipPathPath_" +
            d.source +
            " subGroupLinkClipPathPath_" +
            d.target +
            " subGroupLinkClipPathPath_" +
            d.name.hashCode() +
            "_" +
            d.index
          );
        })
        .attr("d", (d) => {
          return this.computeSingleClipPath(d);
        });

      subGroupLinkGroups
        .append("path")
        .attr("class", function (d) {
          return (
            "subGroupLink subGroupLink_" +
            d.source +
            " subGroupLink_" +
            d.target +
            " subGroupLink" +
            d.name.hashCode() +
            " subGroupLink" +
            d.name.hashCode() +
            "_" +
            d.index
          );
        })
        .attr("d", (d) => {
          return this.drawSubGroupLink(d);
        })
        .attr("stroke-width", (d) => {
          if (d.size > 5) {
            return d.size * this.linkThicknessFactor;
          } else {
            return 5 * this.linkThicknessFactor;
          }
        })
        .attr("stroke-linecap", "butt")
        .attr("fill", "none")
        .attr("clip-path", function (d) {
          return (
            "url(#subGroupLinkClipPath_" +
            d.name.hashCode() +
            "_" +
            d.index +
            ")"
          );
        })
        .style("stroke", (d) => {
          return this.color20(d.name.hashCode());
        })
        .style("stroke-opacity", (d) => {
          if (d.size > 4) {
            return this.SUBGROUP_FILL_OPACITY;
          } else {
            return "0.8";
          }
        })
        .style("opacity", (d) => {
          if (d.size > 4) {
            return this.SUBGROUP_FILL_OPACITY;
          } else {
            return "0.8";
          }
        })
        .on("mouseover", function () {
          //todo:
        })
        .on("mouseout", function () {
          //todo:
        })
        .on("dblclick", function () {
          //todo:
        });
    },

    getBorderPointPosition(borderPoints) {
      let processedBorderPoints = [];
      let p1, p2;
      let x, y;

      for (let point of borderPoints) {
        if (point.position === "right") {
          x =
            point.x * (this.ELEMENT_WIDTH + this.GAP) +
            (this.ELEMENT_WIDTH + this.PADDING);
          y = point.y * (this.ELEMENT_WIDTH + this.GAP) - this.PADDING;
          p1 = { x, y };

          y =
            point.y * (this.ELEMENT_WIDTH + this.GAP) +
            (this.ELEMENT_WIDTH + this.PADDING);
          p2 = { x, y };
        } else if (point.position === "left") {
          x = point.x * (this.ELEMENT_WIDTH + this.GAP) - this.PADDING;
          y =
            point.y * (this.ELEMENT_WIDTH + this.GAP) +
            (this.ELEMENT_WIDTH + this.PADDING);
          p1 = { x, y };

          y = point.y * (this.ELEMENT_WIDTH + this.GAP) - this.PADDING;
          p2 = { x, y };
        }
        processedBorderPoints.push(p1, p2);
      }
      return processedBorderPoints;
    },

    generateBorderPath(borderPoints) {
      let svgPath = "";
      borderPoints.forEach((p, i) => {
        if (i === 0) svgPath += "M ";
        else svgPath += " L ";
        svgPath += `${p.x} ${p.y}`;
      });
      svgPath += " Z";
      if (svgPath === "") svgPath = "M 0 0";
      return svgPath;
    },

    computeBoundaries(coordinate) {
      let x1 = d3.min(coordinate, (d) => (this.ELEMENT_WIDTH + this.GAP) * d.x),
        x2 = d3.max(coordinate, (d) => (this.ELEMENT_WIDTH + this.GAP) * d.x),
        y1 = d3.min(coordinate, (d) => (this.ELEMENT_WIDTH + this.GAP) * d.y),
        y2 = d3.max(coordinate, (d) => (this.ELEMENT_WIDTH + this.GAP) * d.y);

      let boundaries = {};
      boundaries.x1 = x1;
      boundaries.x2 = x2 + this.ELEMENT_WIDTH;
      boundaries.y1 = y1;
      boundaries.y2 = y2 + this.ELEMENT_WIDTH;

      return boundaries;
    },

    computeSetBoundaries(groupBoundaries) {
      let x1 = d3.min(groupBoundaries, (d) => d.x1);
      let x2 = d3.max(groupBoundaries, (d) => d.x2);
      let y1 = d3.min(groupBoundaries, (d) => d.y1);
      let y2 = d3.max(groupBoundaries, (d) => d.y2);

      let boundaries = {};
      boundaries.x1 =
        x1 - this.SET_BOARDER_WIDTH * (this.ELEMENT_WIDTH + this.GAP);
      boundaries.x2 =
        x2 + this.SET_BOARDER_WIDTH * (this.ELEMENT_WIDTH + this.GAP);
      boundaries.y1 =
        y1 - this.SET_BOARDER_WIDTH * (this.ELEMENT_WIDTH + this.GAP);
      boundaries.y2 =
        y2 + this.SET_BOARDER_WIDTH * (this.ELEMENT_WIDTH + this.GAP);

      return boundaries;
    },

    updateSet(set) {
      let subGroups = set.subsets;

      subGroups.forEach(function (s) {
        s["xTranslate"] = set.xTranslate;
        s["yTranslate"] = set.yTranslate;
        s.viewBoxBorder = [];
        for (let k = 0; k < s.borderPoints.length; k++) {
          let newX = s.borderPoints[k].x + s.xTranslate;
          let newY = s.borderPoints[k].y + s.yTranslate;
          s.viewBoxBorder.push({
            x: newX,
            y: newY,
          });
        }

        s.viewBoxMid["x"] = s.midPoint.x + s.xTranslate;
        s.viewBoxMid["y"] = s.midPoint.y + s.yTranslate;
      });

      let outerBoundaries = this.computeSetBoundaries(set.groupBoundaries);
      set["boundaries"] = outerBoundaries;

      set.viewBoxBoundaries.x1 = set.boundaries.x1 + set.xTranslate;
      set.viewBoxBoundaries.x2 = set.boundaries.x2 + set.xTranslate;
      set.viewBoxBoundaries.y1 = set.boundaries.y1 + set.yTranslate;
      set.viewBoxBoundaries.y2 = set.boundaries.y2 + set.yTranslate;

      set.viewBoxCenter.x =
        (set.viewBoxBoundaries.x1 + set.viewBoxBoundaries.x2) / 2;
      set.viewBoxCenter.y =
        (set.viewBoxBoundaries.y1 + set.viewBoxBoundaries.y2) / 2;
    },

    fixThicknessFactor(multiplier) {
      for (let i = 0; i < this.subGroupInfo.length; i++) {
        if (
          this.subGroupInfo[i].size * this.linkThicknessFactor >=
          this.subGroupInfo[i].minSide
        ) {
          this.linkThicknessFactor = this.linkThicknessFactor * multiplier;
          this.fixThicknessFactor(multiplier - 0.025);
          break;
        }
      }
    },

    appendSubGroupLink(subGroup) {
      let subGroupId = subGroup.id;
      let subGroupSize = subGroup.cardinality;
      let subGroupName = subGroup.subsetName;
      let subGroupLink = {};
      subGroupLink.subGroups = [];

      let flag = false;
      for (let link of this.subGroupLinks) {
        if (link.id === subGroupId) {
          link.subGroups.push(subGroup);
          flag = true;
          break;
        }
      }
      if (!flag) {
        subGroupLink.id = subGroupId;
        subGroupLink.size = subGroupSize;
        subGroupLink.subGroupName = subGroupName;
        subGroupLink.subGroups.push(subGroup);
        this.subGroupLinks.push(subGroupLink);
      }
    },

    getSubGroupByName(name) {
      for (let link of this.subGroupLinks) {
        if (link.subGroupName === name) return link;
      }
    },

    constructLinks(subGroupLinks) {
      let links = [];
      let subGroups = subGroupLinks.subGroups;
      for (let i = 1; i < subGroups.length; i++) {
        links.push({
          ...subGroupLinks,
          subGroups: [subGroups[i - 1], subGroups[i]],
        });
      }
      return links;
    },

    computeSingleClipPath(link) {
      let clip_paths = [];
      let subj_paths = [];

      subj_paths.push(this.getSingleLinkBoxPoints(link.subGroups, link.size));
      link.subGroups.forEach((g) => {
        clip_paths.push(this.getSubsetBorderPoints(g.viewBoxBorder));
      });
      let scale = 1;
      let clip = new Shape(clip_paths, true);
      let subject = new Shape(subj_paths, true);

      clip.scaleUp(scale);
      subject.scaleUp(scale);

      let result = subject.difference(clip);
      return this.clippath2String(result.paths);
    },

    drawSubGroupLink(subGroup) {
      subGroup.subGroups.sort((s1, s2) => s1.viewBoxMid.x - s2.viewBoxMid.x);
      let svgPath = "";

      let curvature = 0.5;
      let x0, y0, u0, v0, xi, xj, xk;

      for (let i = 1; i < subGroup.subGroups.length; i++) {
        x0 = subGroup.subGroups[i - 1].viewBoxMid.x;
        y0 = subGroup.subGroups[i - 1].viewBoxMid.y;

        u0 = subGroup.subGroups[i].viewBoxMid.x;
        v0 = subGroup.subGroups[i].viewBoxMid.y;

        xi = d3.interpolateNumber(x0, u0);
        xj = xi(curvature);
        xk = xi(1 - curvature);

        svgPath =
          svgPath +
          "M" +
          x0 +
          "," +
          y0 +
          "C" +
          xj +
          "," +
          y0 +
          " " +
          xk +
          "," +
          v0 +
          " " +
          u0 +
          "," +
          v0;
      }
      // console.log(svgPath);
      return svgPath;
    },

    clippath2String(paths, scale) {
      let svgPath = "";
      if (!scale) scale = 1;
      for (let i = 0; i < paths.length; i++) {
        for (let j = 0; j < paths[i].length; j++) {
          if (!j) svgPath += "M ";
          else svgPath += " L ";
          svgPath += paths[i][j].X / scale + ", " + paths[i][j].Y / scale;
        }
        svgPath += " Z";
      }
      if (svgPath === "") svgPath = "M 0, 0";
      return svgPath;
    },

    processSubGroupLinks(subGroupsLinks) {
      let processedSubGroupLinks = [];
      for (let i = 0; i < subGroupsLinks.length; i++) {
        let subGroupId = subGroupsLinks[i].id;
        let size = subGroupsLinks[i].size;
        let name = subGroupsLinks[i].subGroupName;
        let subGroups = subGroupsLinks[i].subGroups;

        if (subGroups.length > 1) {
          for (let j = 1; j < subGroups.length; j++) {
            let subGroupLink = {};
            subGroupLink["id"] = subGroupId;
            subGroupLink["index"] = j - 1;
            subGroupLink["size"] = size;
            subGroupLink["name"] = name;
            subGroupLink["source"] = subGroups[j - 1].setId;
            subGroupLink["target"] = subGroups[j].setId;
            subGroupLink["subGroups"] = [subGroups[j - 1], subGroups[j]];
            processedSubGroupLinks.push(subGroupLink);
          }
        }
      }
      return processedSubGroupLinks;
    },

    bigPoint(x, y) {
      let pt = {
        X: x,
        Y: y,
      };
      return pt;
    },

    getSubsetBorderPoints(borderPoints) {
      return borderPoints.map((p) => this.bigPoint(p.x, p.y));
    },

    getSingleLinkBoxPoints(subGroups, setSize) {
      let points = [];
      let leftMost, rightMost, topMost, bottomMost;
      let x1 = subGroups[0].viewBoxMid.x - setSize * this.linkThicknessFactor;
      let y1 = subGroups[0].viewBoxMid.y - setSize * this.linkThicknessFactor;
      let x2 = subGroups[0].viewBoxMid.x + setSize * this.linkThicknessFactor;
      let y2 = subGroups[0].viewBoxMid.y + setSize * this.linkThicknessFactor;
      let x3 = subGroups[1].viewBoxMid.x - setSize * this.linkThicknessFactor;
      let y3 = subGroups[1].viewBoxMid.y - setSize * this.linkThicknessFactor;
      let x4 = subGroups[1].viewBoxMid.x + setSize * this.linkThicknessFactor;
      let y4 = subGroups[1].viewBoxMid.y + setSize * this.linkThicknessFactor;

      leftMost = Math.min(x1, x2, x3, x4);
      rightMost = Math.max(x1, x2, x3, x4);
      topMost = Math.min(y1, y2, y3, y4);
      bottomMost = Math.max(y1, y2, y3, y4);

      points.push(this.bigPoint(leftMost, topMost));
      points.push(this.bigPoint(rightMost, topMost));
      points.push(this.bigPoint(rightMost, bottomMost));
      points.push(this.bigPoint(leftMost, bottomMost));

      // console.log(points);
      return points;
    },

    // pushToSubGroups(subGroup) {},
  },

  mounted() {
    window.addEventListener(
      "resize",
      _.debounce(() => {
        if (this.$refs.gridSet) {
          this.clearSVGContainer();
          this.renderGridSet(this.renderSets);
        }
      }, 300)
    );
  },
};
</script>
<style lang="scss">
#grid-set-container {
  height: 100%;
  display: flex;
}

#grid-set {
  width: 100%;
  flex: 1;
}

.textLabelSpan {
  overflow: hidden;
  text-overflow: ellipsis;
  box-sizing: border-box;
  white-space: nowrap;
  font-size: 13px;
  padding-top: 1.5px;
  padding-left: 2px;
  text-align: center;
}

.disable-select {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

.pull-left {
  float: left !important;
}
</style>