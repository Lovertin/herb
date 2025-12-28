<template>
  <div
    id="bar-chart"
    ref="barList"
  >
    <!-- <draggable
      v-model="data"
      @start="dragstart"
      @end="dragend"
      :sort="false"
      group="bar-list"
      :disabled="false"
    > -->
      <div
        v-for="ele in list"
        :data-id="ele.herbId"
        :key="ele.herbId"
        draggable="true"
        @dragstart="dragstart($event, ele)"
        @dragend="dragend"
        class="list-item"
      >
        <div
          class="list-item-label"
          :class="{'active': activeItems.includes(ele.herbId)}"
          @mousemove="showTip"
          @mouseleave="hideTip"
        >{{ele.pinyinName}}</div>
        <div class="list-item-content">
        </div>
      </div>
    <!-- </draggable> -->
    <div
      class="tip"
      :style="tipStyle"
    >{{tipContent}}</div>
  </div>
</template>
<script>
import * as d3 from "d3";
// import debounce from "lodash";

export default {
  data() {
    return {
      margin: {
        top: 5,
        right: 30,
        left: 5,
        bottom: 5,
      },
      tipStyle: {
        visibility: "hidden",
      },
      tipContent: "",
    };
  },

  props: {
    list: {
      type: Array,
      required: true,
    },

    activeItems: {
      type: Array,
      default: () => [],
    }
  },

  watch: {
    list: {
      handler() {
        this.renderBar(this.list);
      },
    },
  },

  methods: {
    dragstart(e, data) {
      // console.log(data);
      e.dataTransfer.setData('herbId', data.herbId);
      // console.log(e);
    },

    dragend(e) {
      e.dataTransfer.clearData();
      // console.log(e);
    },

    showTip(e) {
      this.tipContent = e.target.innerHTML;
      this.tipStyle = {
        visibility: "visible",
        top: e.pageY - 35 + "px",
        left: e.pageX + "px",
      };
    },

    hideTip() {
      this.tipStyle = {
        visibility: "hidden",
        top: 0,
        left: 0,
      };
    },

    renderBar(data) {
      d3.selectAll(".list-item-content > .bar").remove();
      d3.selectAll(".list-item-content > .bar-text").remove();
      this.$nextTick(() => {
        let width =
          this.$el.offsetWidth * 0.7 -
          this.margin.left -
          this.margin.right;
        let height = 24 - this.margin.top - this.margin.bottom;
        let xScale = d3
          .scaleLinear()
          .domain([0, d3.max(data, (d) => d.standard)])
          .range([0, width]);
        d3.selectAll(".list-item-content")
          .data(data)
          .append("div")
          .attr("class", "bar")
          .style("width", (d) => xScale(d.standard) + "px")
          .style("height", height + "px")
          .style("margin-left", this.margin.left + "px")
          .style("background-color", "#dcdcdc");

        d3.selectAll(".list-item-content")
          .append("div")
          .attr("class", "bar-text")
          .style("width", this.margin.right + "px")
          .style("text-align", "center")
          .html((d) => d.standard);

        d3.selectAll(".list-item-content > .bar")
          .append("div")
          .attr("class", "inner-bar")
          .style("width", (d) => xScale(d.main) + "px")
          .style("height", "100%")
          .style("background-color", "gray");
      });
    },
  },

  components: {
    // draggable,
  },

  mounted() {
    window.addEventListener("resize", () => {
      this.renderBar(this.list);
    });
  },
};
</script>
<style lang="scss">
#bar-chart {
  height: 100%;
}
.tip {
  position: absolute;
  display: inline-block;
  background-color: white;
  border: 1px solid black;
  padding: 0 5px;
  line-height: 20px;
}

.list-item {
  display: flex;
  height: 24px;
  cursor: pointer;

  &-label {
    width: 30%;
    text-align: center;
    line-height: 24px;
    border: 1px solid gray;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  & > .active {
    background-color: orange;
  }

  &-content {
    flex: 1;
    display: flex;
    align-items: center;
  }
}


</style>