export const arrayToObject = collection => {
    let headers = collection[0];
    let items = [];
    for (let i = 1; i < collection.length; i++) {
        let item = {};
        for (let j = 0; j < collection[i].length; j++) {
            item[headers[j]] = collection[i][j];
        }
        items.push(item);
    }
    return items;
}

export const norm = (yMin, yMax, xMin, xMax, x) => {
    return (yMax - yMin) * (x - xMin) / ((xMax - xMin) + Number.MIN_VALUE) + yMin;
}

export const strPropToArray = (key, obj, delimiter) => {
  if (!obj[key] || typeof obj[key] != 'string') return obj;
  let val = obj[key];
  obj[key] = val.split(delimiter);
  return obj;
}

export const standardize = (x, mean, std) => {
  return (x - mean) / std;
}

export const camelToNormal = (str) => {
  let a = [];
  const uppercase = /[A-Z]/;
  let start = 0;
  for (let end = 0; end < str.length; end++) {
    if (uppercase.test(str[end])) {
      a.push(str.substring(start, end))
      start = end;
    }
  }
  a.push(str.substring(start, str.length));
  let res = a.join(' ');
  res = res.substring(0, 1).toUpperCase() + res.substring(1);
  return res;
}




