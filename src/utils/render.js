import * as d3 from 'd3';
export const PieChart = (data, {
  hoverConfig = { // 悬停效果配置
    scale: 1.1,      // 悬停时放大比例
    lighten: 0.3,    // 悬停时亮度增加量
    offsetRatio:0.2, // 悬停时偏移比例
    glowStroke:"white" // 悬停时光晕颜色
  },
  width = 600,
  height = 400,
  colors = d3.schemeCategory10,
  labelFormatter = d => d.label,
  showLabels = true,
  eventListeners = {}
} = {}) => {
  // 计算半径
  const radius = Math.min(width, height) / 2 * 0.8;

  // 创建 SVG 容器
  let viewBoxX = -width/2;
  let viewBoxY = -height/2;
  
  const svg = d3.create("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", [viewBoxX, viewBoxY, width, height])
    .classed("concentric-pie", true)
    .call(d3.drag()
      .on("start", function(event) {
        // 记录拖动起始位置
        this.__dragging = {x: event.x, y: event.y};
      })
      .on("drag", function(event) {
        // 计算拖动距离并更新viewBox
        const dx = event.x - this.__dragging.x;
        const dy = event.y - this.__dragging.y;
        viewBoxX -= dx;
        viewBoxY -= dy;
        this.__dragging = {x: event.x, y: event.y};
        svg.attr("viewBox", [viewBoxX, viewBoxY, width, height]);
      })
      .on("end", function() {
        delete this.__dragging;
      }));

  // 处理数据 - 如果超过9个则添加"更多"项
  let displayData = [...data];
  const MAX_VISIBLE_ITEMS = 9;
  const TOTAL_ITEMS = 10; // 总共显示10个扇形
  
  if(data.length >= TOTAL_ITEMS) {
    displayData = data.slice(0, MAX_VISIBLE_ITEMS); // 取前9个数据项
    // 添加第10个"更多"项，权重为剩余项权重之和
    const remainingWeight = data.slice(MAX_VISIBLE_ITEMS).reduce((sum, d) => sum + d.weight, 0);
    displayData.push({
      geneName: '更多',
      geneSymbol: '...',
      weight: remainingWeight,
      isMoreItem: true,
      hiddenCount: data.length - MAX_VISIBLE_ITEMS
    });
  } else {
    displayData = [...data]; // 不足10个时显示全部
  }

  // 饼图布局
  const pie = d3.pie()
    .value(d => d.weight) // 使用传入的权重值
    .sort(null);

  // 定义弧形生成器
  const arc = d3.arc()
    .innerRadius(radius * 0.4) // 空心环形效果
    .outerRadius(radius);

  // 添加扇形
  const arcs = svg.selectAll(".arc")
    .data(pie(displayData))
    .join("g")
      .attr("class", "arc")
      .attr("transform", "translate(0,0)") // 初始化transform
      .on('mouseover', function(event, d) {
        const centroid = arc.centroid(d);
        const dx = centroid[0] * hoverConfig.offsetRatio; // 沿半径向外计算偏移量
        const dy = centroid[1] * hoverConfig.offsetRatio;

        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', `translate(${dx},${dy}) scale(${hoverConfig.scale})`)
          .select('path')
            .style('filter', 'brightness(1.2)');
      })
      .on('mouseover', function() {       // [!code ++]
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', 'scale(' + hoverConfig.scale + ')') 
          .style('opacity', 1 + hoverConfig.lighten);
      })
      .on('mouseout', function() {        // [!code ++]
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', 'translate(0,0) scale(1)')
          .select('path')
            .style('filter','none')
      })
      .on("click", function(_, d) {
        eventListeners.click?.(d.data);
      });
  // 绘制扇形路径
  arcs.append("path")
    .attr("d", arc)
    .style('transform-origin', '50% 50%') // [!code ++]
    .attr('stroke',hoverConfig.glowStroke)
    .attr("fill", (d) => typeof colors === 'function' ? colors(d.data) : colors[d.index % colors.length])
    .attr("stroke", "white")
    .style("stroke-width", 1)
    .style("cursor", "pointer")
    arcs.append("title")
    .text(d => d.data.isMoreItem 
      ? `更多 (${d.data.hiddenCount}项未显示)` 
      : `${d.data.geneName} (${d.data.geneSymbol})\n相关成分数: ${d.data.weight}`);
  // 有条件地显示标签
  if (showLabels) {
    arcs.append("text")
      .attr("transform", d => `translate(${arc.centroid(d)})`)
      .attr("dy", "0.35em")
      .text(d => {
        const text = labelFormatter(d.data);
        return text.length > 5 ? text.substring(0, 5) + '...' : text;
      })
      .style("font-size", "10px")
      .style("pointer-events", "none");
  }

  // 添加中心统计信息
  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("dy", -10)
    .text(`Total Targets: ${data.length}`)
    .style("font-size", "12px");

  svg.append("text")
    .attr("text-anchor", "middle")
    .attr("dy", 10)
    .text(`Avg Compounds: ${d3.mean(data, d => d.weight).toFixed(1)}`)
    .style("font-size", "12px");

  return svg.node();
}
