import {get} from '@/api/request'

export const getKeywordSuggestion = (match) => {
  return get(`/data/keyword/${match}`);
}