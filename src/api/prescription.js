//import { get, post } from '@/api/request'
// import qs from 'qs';

import localData from '@/assets/data.json';

// export const getPrescriptionsByKeywords = (keywords) => {
//   return post('/data/prescriptions', qs.stringify({
//     keywords: keywords,
//   }, { indices: false }));
// }

// export const getPrescriptionsByKeyword = (keyword) => {
//   return get(`/data/prescriptions/${keyword}`);
// }

// export const getNumOfPrescriptionByKeyword = (keyword) => {
//   return get(`/data/prescription/num/${keyword}`);
// }

export const getPrescriptionsByKeyword = () => {
  return localData;
}
