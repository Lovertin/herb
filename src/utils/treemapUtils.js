import { round } from "mathjs";
export const generateGrids = (
  dimCount = 5, 
  baseLeft = 5, 
  baseTop = 10,
  baseRight = 10,
  gap = 2,
  symbolSize = 4,
  rawData,
  axisNames,
) => {
  let baseBottom = 5;
  let gridWidth = (100 - baseLeft - baseRight - (dimCount - 1) * gap) / (dimCount - 1);
  let gridHeight = axisNames.length <= 2 ? 30 : (100 - baseTop - baseBottom - (dimCount - 1) * gap) / (dimCount - 1);
  let index = 0;
  const grid = [];
  const xAxis = [];
  const yAxis = [];
  const series = [];
  const axisTextStyle = {
    fontStyle: 'normal',
    width: 35,
    overflow: 'truncate',
    ellipsis: '...'
  };
  for (let i = 0; i < dimCount; i++) {
    for (let j = 0; j < dimCount; j++) {
      if (dimCount - i + j >= dimCount) {
        continue;
      }
      grid.push({
        right: baseRight + (dimCount - 1 - i) * (gridWidth + gap) + '%',
        top: baseTop + j * (gridHeight + gap) + '%',
        width: gridWidth + '%',
        height: gridHeight + '%',
      });
      xAxis.push({
        splitNumber: 3,
        position: 'top',
        name:  j === 0 ? axisNames[i] : null,
        nameLocation: 'middle',
        nameGap: 25,
        nameTextStyle: axisTextStyle,
        axisLine: {
          show: j === 0,
          onZero: false
        },
        axisTick: {
          show: j === 0,
          inside: true
        },
        axisLabel: {
          show: j === 0,
        },
        type: 'value',
        gridIndex: index,
        scale: true,
      });
      yAxis.push({
        splitNumber: 3,
        position: 'right',
        name: i === dimCount - 1 ? axisNames[j] : null,
        nameLocation: 'middle',
        nameGap: 30,
        nameRotate: 30,
        nameTextStyle: axisTextStyle,
        axisLine: {
          show: i === dimCount - 1,
          onZero: false
        },
        axisTick: {
          show: i === dimCount - 1,
          inside: true
        },
        axisLabel: {
          show: i === dimCount - 1,
        },
        type: 'value',
        gridIndex: index,
        scale: true,
      });
      series.push({
        type: 'scatter',
        symbolSize: symbolSize,
        xAxisIndex: index,
        yAxisIndex: index,
        data: retrieveScatterData(rawData, i, j),
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
          opacity: 0.5
        },
        emphasis: {
          itemStyle: {
            opacity: 1,
            symbolSize: 10
          }
        },
        tooltip: {
          formatter: info => {
            let [normX, normY, x, y] = info.value;
            return `<div>
                      <div style="line-height: 30px; font-weight: 800; font-size: 16px">
                        Real usage
                      </div>
                      <div style="line-height: 30px;">
                        <span style="font-weight: bolder">${axisNames[i]}: </span><span>${x.toFixed(2)}g</span>
                      </div>
                      <div style="line-height: 30px;">
                        <span style="font-weight: bolder">${axisNames[j]}: </span><span>${y.toFixed(2)}g</span>
                      </div>
                      <div style="line-height: 30px; font-weight: 800;font-size: 16px">
                        Normalized usage
                      </div>
                      <div style="line-height: 30px;">
                        <span style="font-weight: bolder">${axisNames[i]}: </span><span>${normX.toFixed(2)}</span>
                      </div>
                      <div style="line-height: 30px;">
                        <span style="font-weight: bolder">${axisNames[j]}: </span><span>${normY.toFixed(2)}</span>
                      </div>
                    </div>`;
          }
        },
      });
      index++;
    }
  }
  return {
    grid,
    xAxis,
    yAxis,
    series
  };
}

const retrieveScatterData = (data, dimX, dimY) => {
  let result = [];
  for (let i = 0; i < data.length; i++) {
    let item = {
      value:[data[i][dimX].normValue, data[i][dimY].normValue, data[i][dimX].value, data[i][dimY].value],
      itemStyle: {
        color: '#22c3aa',
      }
    }
    result.push(item);
  }
  return result;
}


export const generateLineGrids = (
  dimCount = 5, 
  baseLeft = 5, 
  baseTop = 10,
  baseRight = 10,
  gap = 2,
  symbolSize = 4,
  rawData,
  axisNames,
) => {
  let baseBottom = 5;
  let gridWidth = (100 - baseLeft - baseRight - (dimCount - 1) * gap) / (dimCount - 1);
  let gridHeight = axisNames.length <= 2 ? 30 : (100 - baseTop - baseBottom - (dimCount - 1) * gap) / (dimCount - 1);
  let index = 0;
  const grid = [];
  const xAxis = [];
  const yAxis = [];
  const series = [];
  const axisTextStyle = {
    fontStyle: 'normal',
    width: 35,
    overflow: 'truncate',
    ellipsis: '...'
  };

  let data = new Array(dimCount).fill(0).map(() => new Array(dimCount));

  // let minX = Number.MAX_VALUE,
  //     minY = Number.MAX_VALUE,
  //     maxX = 0,
  //     maxY = 0;

  for (let i = 0; i < dimCount; i++) {
    for (let j = 0; j < dimCount; j++) {
      if (dimCount - i + j >= dimCount) {
        continue;
      }
      data[i][j] = retrieveLineData(rawData, i, j);
      // for (let item of data[i][j]) {
      //   if (item[0] > maxX) maxX = item[0];
      //   if (item[0] < minX) minX = item[0];
      //   if (item[1] > maxY) maxY = item[1];
      //   if (item[1] < minY) minY = item[1];
      // }
    }
  }

  for (let i = 0; i < dimCount; i++) {
    for (let j = 0; j < dimCount; j++) {
      if (dimCount - i + j >= dimCount) {
        continue;
      }
      grid.push({
        right: baseRight + (dimCount - 1 - i) * (gridWidth + gap) + '%',
        top: baseTop + j * (gridHeight + gap) + '%',
        width: gridWidth + '%',
        height: gridHeight + '%',
      });
      xAxis.push({
        splitNumber: 3,
        position: 'top',
        name:  j === 0 ? axisNames[i] : null,
        nameLocation: 'middle',
        nameGap: 25,
        nameTextStyle: axisTextStyle,
        // min: minX,
        // max: maxX,
        axisLine: {
          show: j === 0,
          onZero: false
        },
        axisTick: {
          show: j === 0,
          inside: true
        },
        axisLabel: {
          hideOverlap: true,
          show: j === 0,
        },
        type: 'value',
        gridIndex: index,
        scale: true,
      });
      yAxis.push({
        splitNumber: 3,
        position: 'right',
        name: i === dimCount - 1 ? axisNames[j] : null,
        nameLocation: 'middle',
        nameGap: 30,
        // min: minY,
        // max: maxY,
        nameRotate: 30,
        nameTextStyle: axisTextStyle,
        axisLine: {
          show: i === dimCount - 1,
          onZero: false
        },
        axisTick: {
          show: i === dimCount - 1,
          inside: true
        },
        axisLabel: {
          hideOverlap: true,
          show: i === dimCount - 1,
        },
        type: 'value',
        gridIndex: index,
        scale: true,
      });
      series.push({
        type: 'line',
        symbol: 'circle',
        symbolSize: symbolSize,
        itemStyle: {
          color: 'rgba(255, 196, 53, 1)',
        },
        showSymbol: true,
        smooth: true,
        xAxisIndex: index,
        yAxisIndex: index,
        data: data[i][j],
        lineStyle: {
          width: 2,
          color: "rgba(25,163,223,1)", // 线条颜色
          shadowColor: 'rgba(158,135,255, 0.3)',
          shadowBlur: 10,
          shadowOffsetY: 20,
        },
      });
      index++;
    }
  }
  return {
    grid,
    xAxis,
    yAxis,
    series
  };
}

const retrieveLineData = (data, dimX, dimY) => {
  let map = new Map();
  for (let i = 0; i < data.length; i++) {
    if (data[i][dimX].value === 0 || data[i][dimY].value === 0)
      continue;
    let p = round(data[i][dimX].value / data[i][dimY].value, 0);
    let n = map.has(p) ? map.get(p) : 0;
    map.set(p, n + 1);
  }

  let result = [];
  for (let entry of map) {
    result.push(entry);
  }
  result.sort((o1, o2) => o1[0] - o2[0]);
  return result;
}
// , removeIsolate
export const communityDivide = (communities) => {
  let communityMap = new Map();
  for (const key in communities) {
    const val = communities[key];
    if (communityMap.has(val)) {
      let communityMembers = communityMap.get(val);
      communityMembers.push(Number(key));
      communityMap.set(val, communityMembers);
    } else {
      communityMap.set(val, [Number(key)]);
    }
  }
  let communityList = Array.from(communityMap);
  communityList.sort((a, b) => b[1].length - a[1].length);
  // console.log(communityList);
  // // 如果不排除孤立节点，则需要将孤立节点归到一个社区中
  // if (!removeIsolate) {
  //   let splitIndex = 0;
  //   // 社区列表已从大到小排序，所以某个社区大小小于等于1，则后面都只可能比它更小
  //   for (let i = 0; i < communityList.length; i++) {
  //     if (communityList[i][1].length <= 1) break;
  //     splitIndex++;     
  //   }
  //   // 截取孤立节点社区列表，对其进行合并
  //   let isolateCommunities = communityList.slice(splitIndex);
  //   // console.log(isolateCommunities);
  //   let isolateCommunity = [splitIndex + 1, isolateCommunities.reduce((tar, cur) => tar.concat(cur[1]), [])];

  //   let realCommunities = communityList.slice(0, splitIndex);
  //   // console.log(realCommunities);
  //   communityList = realCommunities.concat([isolateCommunity]);
  // }
  return communityList;
}