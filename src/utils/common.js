export const extend = (arr) => {
  arr.sort((a, b) => a - b);
  return [arr[0], arr[arr.length - 1]];
}

export const showMessage = (type, message, context) => {
  context.$message({
    type: type,
    message: message,
    showClose: true
  })
}


export function throttle(fn, time) {
  let _arguments = arguments
  let canRun = true 
  return function () {
      if (!canRun) return
      canRun = false
      setTimeout(() => {
          fn.apply(this, _arguments);
          canRun = true
      }, time);
  }
}

export function product(lists) {
  return lists.reduce((x,y) =>{
    let arr = [];
    x.forEach(x => y.forEach(y => arr.push(x.concat([y]))))
    return arr;
  },[[]])
}

//保留n位小数
export function round(value, n) {
  return Math.round(value * Math.pow(10, n))/ Math.pow(10, n);
}

/**
 * 
 * @param {Array} list 
 * @returns mean of the list
 */
export const mean = (list) => {
  if (list.length === 0) return -1;
  return list.reduce((sum, cur) => sum + cur) / list.length;
}

/**
 * 
 * @param {Array} list 
 * @returns standard deviation of the list
 */
export const std = (list) => {
  if (list.length === 0) return -1;
  if (list.length === 1) return 0;
  let u = mean(list);
  return Math.sqrt(list.map(e => (e - u) ** 2).reduce((sum, cur) => sum + cur) / list.length);
}