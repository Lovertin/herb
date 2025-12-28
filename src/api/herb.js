import { post } from '@/api/request'
import qs from 'qs';

export const getHerbsById = (idList) => {
  return post('/data/herbs', qs.stringify({
    idList: idList,
  }, { indices: false }));
}