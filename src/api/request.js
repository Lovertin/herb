import axios from 'axios'
import qs from 'qs';


const pendingRequest = new Map();
const CancelToken = axios.CancelToken;

// 获取请求key
function getReqKey(config) {
  const { method, url, params, data } = config;
  const requestKey = [method, url, qs.stringify(params), qs.stringify(data)].join(`&`);
  return requestKey;
}

function removeReqKey(key) {
  if (pendingRequest.has(key)) {
    const cancelToken = pendingRequest.get(key);
    cancelToken(key);
    pendingRequest.delete(key);
  }
}

const instance = axios.create({
    baseURL: '/api',
    timeout: 60000,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
})

/**
 * request 拦截器
 * @param {*} config 
 * @returns 
 */
const requestInterceptor = (config) => {
  let requestKey = getReqKey(config);
  if (pendingRequest.has(requestKey)) {
    removeReqKey(requestKey);
  } else {
    config.cancelToken = new CancelToken(cancel => {
      pendingRequest.set(requestKey, cancel);
    });
  }
  return config;
}

/**
 * response 响应拦截器
 * @param {*} response 
 * @returns 
 */
const responseInterceptor = (response) => {
  let requestKey = getReqKey(response.config);
  removeReqKey(requestKey);

  return response;
}

/**
 * request 错误处理
 * @param {*} error 
 */
const errorRequest = (error) => {
  return Promise.reject(error)
}

/**
 * response 错误处理
 * @param {*} error 
 */
const errorResponse = (error) => {
  let requestKey = getReqKey(error.config);
  removeReqKey(requestKey);

  return Promise.reject(error);
}

instance.interceptors.request.use(requestInterceptor, errorRequest);
instance.interceptors.response.use(responseInterceptor, errorResponse);


/**
 *封装post方法
 *@param{String} url 请求地址
 *@param{Object} params 请求参数
 */
export function post(url, params) {
    return new Promise((resolve, reject) => {
        instance.post(url, params).then((res) => {
            resolve(res.data);
        }).catch((error) => {
            reject(error.data);
        })
    })
}


/*
 *封装get方法
 *@param{String} url [请求地址]
 *@param{Object} params 请求参数
 */
export function get(url, params) {
    return new Promise((resolve, reject) => {
        instance.get(url, {
            params: params
        }).then((res) => {
            resolve(res.data);
        }).catch((error) => {
            reject(error.data);
        })
    })
}

