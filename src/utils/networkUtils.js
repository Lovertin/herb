import { norm } from '@/utils/transfer';
import { extend } from '@/utils/common';
import { product } from './common';

export const hhNode = (
  collection,
  name,
  communities,
  centrality,
  centralityType,
  mapSize = [10, 30],
  categories,
  labelThreshold
) => {
  // 获取节点中心度范围以便归一化
  let [yMin, yMax] = mapSize;
  let centralityValue = [];
  for (let key in centrality) {
    centralityValue.push(centrality[key][centralityType]);
  }
  let [min, max] = extend(centralityValue);
  let nodes = [];
  for (let i = 0; i < communities.length; i++) {
    for (const herbId of communities[i][1]) {
      let { [name]: nodeName, ...rest } = collection[herbId];
      nodes.push({
        name: nodeName,
        category: communities[i][1].length <= 1 ? categories.length - 1 : i,
        centrality: centrality[herbId],
        symbolSize: norm(yMin, yMax, min, max, centrality[herbId][centralityType]),
        properties: rest,
        label: {
          // show: false,
          show: centrality[herbId][centralityType] >= min + (max - min) * (1 - labelThreshold),
          position: 'inside',
          formatter: params => {
            return params.data['name'];
          }
        },
        emphasis: {
          label: {
            show: true
          }
        },
        tooltip: {
          formatter: params => {
            let str = `<div style="width: auto">
                        <div style="margin-bottom: 10px; margin-right: 15px;">
                          <span style="font-weight: 800; font-size: 16px;">
                            ${params.data['name']}
                          </span>   
                        </div>
                        <div>
                          <span>Importance:</span> 
                            ${params.data['centrality'][centralityType].toFixed(2)}
                        </div>`
            for (let key in params.data['properties']) {
              str += `<div>
                      <span>${key}</span> 
                      ${params.data['properties'][key]}
                    </div>`
            }
            str += '</div>'
            return str;
          }
        },
      });
    }

  }
  return nodes;
}

export const hhLink = (collection, nodes, name) => {
  return collection.map(e => {
    let val = e.normValue.toFixed(2);
    return {
      source: nodes[e.source][name],
      target: nodes[e.target][name],
      value: val,
      label: {
        show: false,
        formatter: `Support: ${val}`
      },
      emphasis: {
        label: {
          show: true,
        }
      },
      lineStyle: {
        width: e.normValue * 2.5,
      }
    }
  });
}

export const relatedNode = (params, links) => {
  let highlight = [];

  if (params.dataType === 'node') {
    let cur = params.data.name;
    highlight.push(cur);
    for (let link of links) {
      if (link.source === cur) {
        highlight.push(link.target);
      }
      if (link.target === cur) {
        highlight.push(link.source);
      }
    }
  } else if (params.dataType === 'edge') {
    highlight.push(params.data.source, params.data.target);
  }
  return highlight;
}

export const updateHHNodeStyle = (
  collection,
  centralityType,
  mapSize = [10, 30],
  labelThreshold
) => {
  let [yMin, yMax] = mapSize;
  let centralityValue = collection.map(e => e.centrality[centralityType]);
  let [min, max] = extend(centralityValue);
  let nodes = collection.map(e => {
    let { symbolSize, label, tooltip, ...rest } = e;
    symbolSize = norm(yMin, yMax, min, max, e.centrality[centralityType]);
    label.show = e.centrality[centralityType] >= min + (max - min) * (1 - labelThreshold);
    tooltip.formatter = params => {
      let str = `<div style="width: auto">
                    <div style="margin-bottom: 10px; margin-right: 15px;">
                      <span style="font-weight: 800; font-size: 16px;">
                        ${params.data['name']}
                      </span>   
                    </div>
                    <div>
                      <span>Importance:</span> 
                        ${params.data['centrality'][centralityType].toFixed(2)}
                    </div>`
      for (let key in params.data['properties']) {
        str += `<div>
                  <span>${key}</span> 
                  ${params.data['properties'][key]}
                </div>`
      }
      str += '</div>'
      return str;
    };
    return {
      symbolSize,
      label,
      tooltip,
      ...rest,
    }
  });
  return nodes;
}

export const hdNode = (
  collection,
  name,
  extraOptions
) => {
  return collection.map(e => ({
    name: e[name],
    data: e,
    ...extraOptions
  }));
}

export const constructHDLink = (
  collections,
  pairNames,
  separator
) => {
  let [sourceName, targetName] = pairNames;
  // let targetFreq = collections.reduce((pre, cur) => {
  //   let targetList = cur[targetName].split(separator);
  //   targetList.forEach(e => {
  //     if (e in pre) {
  //       pre[e]++;
  //     } else {
  //       pre[e] = 1;
  //     }
  //   });
  //   return pre;
  // }, {});
  let links = collections.reduce((pre, cur) => {
    let sourceList = cur[sourceName].split(separator);
    let targetList = cur[targetName].split(separator);
    let curLinks = product([
      sourceList,
      targetList
    ])
    return pre.concat(curLinks);
  }, []);
  let cnt = new Map();
  links.forEach(l => {
    let lStr = JSON.stringify(l);
    cnt.set(lStr, cnt.has(lStr) ? cnt.get(lStr) + 1 : 1);
  });
  let res = [];
  for (let e of cnt) {
    e[0] = JSON.parse(e[0]);
    res.push([...e[0], e[1]]);
  }
  return res;
}

export const hdLink = (
  collection,
  extraOptions,
  mapSize = [0.5, 3]
) => {
  let [yMin, yMax] = mapSize;
  let valueList = collection.reduce((pre, cur) => {
    pre.push(cur[2])
    return pre;
  }, []);
  // console.log(valueList);
  let [min, max] = extend(valueList);
  return [collection.map(e => {
    let link = {
      source: e[0],
      target: e[1],
      lineStyle: {
        width: norm(yMin, yMax, min, max, e[2]),
      },
      value: e[2],
      ...extraOptions
    }
    return link;
  }), max];
}

export const networkNode = (
  data,
  combos,
  centrality,
  centralityType,
  mapSize = [10, 30],
  labelThreshold
) => {
  // 获取节点中心度范围以便归一化
  let [yMin, yMax] = mapSize;
  let centralityValue = [];
  for (let key in centrality) {
    centralityValue.push(centrality[key][centralityType]);
  }
  let [min, max] = extend(centralityValue);
  let nodes = [];
  for (let i = 0; i < combos.length; i++) {
    let comboElements = combos[i][1];
    for (const ele of comboElements) {
      let node = {
        id: "Herb" + ele,
        index: ele,
        name: data[ele],
        size: norm(yMin, yMax, min, max, centrality[ele][centralityType]),
        label: centrality[ele][centralityType] >= min + (max - min) * (1 - labelThreshold) ? data[ele] : '',
        importance: `${centrality[ele][centralityType].toFixed(2)} (${centralityType})`,
      };
      if (comboElements.length > 1) 
        node.comboId = "Group" + combos[i][0];
      nodes.push(node);
    }
  }
  return [nodes, max, min];
}

export const networkEdge = (data, edges) => {
  return edges.map(e => {
    return {
      source: "Herb" + e.source,
      target: "Herb" + e.target,
      sourceName: data[e.source],
      targetName: data[e.target],
      style: {
        lineWidth: e.normValue * 2.5,
      },
      support: e.normValue.toFixed(2),
    }
  });
}