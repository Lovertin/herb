export const TABLE_SETTING = {
  prescription: [
    {
      field: 'pid',
      headerName: 'Pid',
      sortable: true,
      hide: true,
    },
    {
      field: 'chineseName',
      headerName: 'Name(CN)',
      sortable: true,
    },
    {
      field: 'englishName',
      headerName: 'Name(EN)',
      sortable: true,
    },
    {
      field: 'composition',
      headerName: 'Composition',
      tooltipField: 'composition',
    },
    {
      field: 'function',
      headerName: 'Function',
      tooltipField: 'function',
    },
    {
      field: 'indication',
      headerName: 'Indication',
      tooltipField: 'indication',
    },
  ],
  herb: [
    {
      field: 'herbId',
      headerName: 'Herb ID',
      sortable: true,
      hide: true,
    },
    {
      field: 'chineseName',
      headerName: 'Name(CN)',
      sortable: true,
    },
    {
      field: 'pinyinName',
      headerName: 'Pinyin',
      sortable: true,
    },
    {
      field: 'latinName',
      headerName: 'Latin Name',
      sortable: true,
    },
    {
      field: 'englishName',
      headerName: 'Name(EN)',
      sortable: true,
    },
    {
      field: 'propertiesChinese',
      headerName: 'Properties(CN)',
    },
    {
      field: 'propertiesEnglish',
      headerName: 'Properties(EN)',
    },
    {
      field: 'meridiansChinese',
      headerName: 'Meridians(CN)',
    },
    {
      field: 'meridiansEnglish',
      headerName: 'Meridians(EN)',
    },
    {
      field: 'classChinese',
      headerName: 'Class(CN)',
    },
    {
      field: 'classEnglish',
      headerName: 'Class(EN)',
    },
    {
      field: 'usepart',
      headerName: 'Use part',
    },
    {
      field: 'alias',
      headerName: 'Alias',
    },
  ],

  ingredient: [
    {
      field: 'molId',
      headerName: 'ID',
      hide: true,
    },
    {
      field: 'moleculeName',
      headerName: 'Name',
      sortable: true,
      tooltipField: 'moleculeName',
    },
    {
      field: 'moleculeFormula',
      headerName: 'Molecule Formula',
      tooltipField: 'moleculeFormula',
    },
    {
      field: 'moleculeWeight',
      headerName: 'Molecule Weight',
    },
    {
      field: 'obScore',
      headerName: 'OB score',
      sortable: true,
    },
    {
      field: 'type',
      headerName: 'Type',
    },
  ],

  target: [
    {
      field: 'geneId',
      headerName: 'ID',
      hide: true,
    },
    {
      field: 'geneSymbol',
      headerName: 'Gene Symbol',
      sortable: true,
    },
    {
      field: 'geneName',
      headerName: 'Gene Name',
      tooltipField: 'geneName',
      sortable: true,
    },
    {
      field: 'proteinName',
      headerName: 'Protein Name',
      tooltipField: 'proteinName',
      sortable: true,
    },
    {
      field: 'chromosome',
      headerName: 'Chromosome',
      sortable: true,
    },
  ],

  disease: [
    {
      field: 'diseaseId',
      headerName: 'ID',
      hide: true,
    },
    {
      field: 'diseaseName',
      headerName: 'Disease Name',
      sortable: true,
      tooltipField: 'diseaseName',
    },
    {
      field: 'diseaseDefinition',
      headerName: 'Disease Definition',
      tooltipField: 'diseaseDefinition',
    }
  ]
}