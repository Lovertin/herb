import { post } from '@/api/request'

export const coreHerbAnalysis_1 = (fileUrls, threshold, removeIsolatedNode) => {
  return post('/visual/analysis', {
    formulaUrl: fileUrls.formula,
    herbUrl: fileUrls.herb,
    relationUrl: fileUrls.relation,
    threshold: threshold,
    removeIsolatedNode: removeIsolatedNode,
  });
}

export const coreHerbAnalysis = (params) => {
  return post('/visual/analysis', {
    parameters: params,
  }, {
    withCredentials: true,
  });
}

export const correlationAnalysis = (params) => {
  return post('/visual/correlation', {
    parameters: params,
  }, {
    withCredentials: true,
  });
}