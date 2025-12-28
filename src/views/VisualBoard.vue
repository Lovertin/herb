<template>
  <el-container
    id="main-container"
    ref="mainContainer"
  >
    <el-aside
      class="view-container align-left"
      width="15%"
    >
      <section class="view control-view">
        <p class="view-title">Query Panel</p>
        <el-collapse>
          <el-collapse-item
            name="ingredient"
            title="Ingredient View"
          >
            <slider-vue
              label="Degree"
              detail="The number of herbs the ingredient sets belong to."
              :range="[1,maxDegree]"
              :value="degreeRange"
              @input="updateDegreeRange"
            ></slider-vue>
            <div class="set-query-container">
              <div class="query-tip pull-right">
                <p>AND</p>
                <p>OR</p>
                <p>NOT</p>
              </div>
              <query-radio  
                v-for="(set, idx) in gridSets"
                :key="set.id + idx"
                ref="queryRadio"
                :set-info="{
              setName: set.pinyinName,
              id: set.id,
              index: idx,
              }"
                @query-set-update="querySetUpdate"
              ></query-radio>
              <div
                class="pull-right"
                style="padding: 5px;"
              >
                <el-button
                  class="clear-btn"
                  size="mini"
                  @click="clearQuerySet"
                >Clear links</el-button>
              </div>
            </div>
            <slider-vue
              v-for="(attr, index) in ingredientAttrs"
              :key="attr.attrName + index"
              :label="attr.attrName"
              :detail="attr.attrDetail"
              :range="attr.range"
              :value="attr.val"
              @input="updateAttrVal(index, $event)"
            >
            </slider-vue>
          </el-collapse-item>
          <el-collapse-item
            name="target"
            title="Target View"
          >
            <el-form
              size="mini"
              style="margin-left: 5px; margin-top: 5px;"
            >
              <slider-vue
                label="Freq. Th."
                detail="The frequency threshold can control the targets that displayed in the target view"
                :disabled="activeIngredients.length === 0"
                :range="[0, activeIngredients.length]"
                :value="targetDegreeThreshold"
                @input="updateTarDegTh"
              >
              </slider-vue>
            </el-form>
          </el-collapse-item>
        </el-collapse>
      </section>
      <section class="view chart-view">
        <p class="view-title view-item">Herb View</p>
        <div class="filter-bar view-item">
          <el-input
            size="mini"
            style="width: 50%;"
            placeholder="search"
            v-model="barListKeyword"
          ></el-input>
          <icon-button
            :btn-icon="sortBtn.alpha"
            :active="sortBtn.active === 'alpha'"
            @btn-click="sortByAlpha"
          ></icon-button>
          <icon-button
            :btn-icon="sortBtn.amount"
            :active="sortBtn.active === 'amount'"
            @btn-click="sortByAmount"
          ></icon-button>
          <icon-button
            :btn-icon="sortBtn.mainAmount"
            :active="sortBtn.active === 'mainAmount'"
            @btn-click="sortByMainAmount"
          ></icon-button>
        </div>
        <div id="bar-list">
          <bar-list 
            :list="processedBarListData"
            :active-items="usedHerbs"
          ></bar-list>
        </div>
      </section>
    </el-aside>
    <el-container id="content-container">
      <el-main class="main">
        <div :style="{height: `${ingredientViewLength}%`}">
          <div class="panel-container">
            <div
              class="panel"
              @dragover.prevent
              @drop="updateGridSet"
            >
              <grid-set
                v-if="reloadGridSet"
                ref="gridSet"
                :elements="ingredients"
                :sets="gridSets"
                :combinations="gridCombinations"
                :active-pixels="activeIngredients"
                :set-location-info="gridSetLocationInfo"
                :active-items-by-connet="activeIngredientsByTarget"
                :active-sub-groups="activeSubGroups"
                :filter-conditions="filterConditions"
                :filter-attrs="ingredientAttrs"
                :max-degree="maxDegree"
                @update-setLocation="updateSetLocation"
                @remove-usedHerbs="removeUsedHerb"
                @update-active-pixels="updateActiveIngredients"
                @update-active-subgroups="updateActiveSubGroups"
              ></grid-set>
            </div>
          </div>
        </div>
        <div
          class="split horizontal"
          :style="{height: splitLength + 'px'}"
        ></div>
        <div style="flex: 1; display: flex; overflow: hidden;">
          <div
            class="panel-container sub-panel-container"
            :style="{width: `${targetViewLength}%`}"
          >
            <div class="panel">
              <concentric-net
                :data="targets"
                :degree-threshold="targetDegreeThreshold"
                :grid-set-active-items="activeIngredients"
                :active-elements="activeTargets"
                :active-items-by-elements="activeIngredientsByTarget"
                :active-targets-by-disease="activeTargetsByDisease"
                @update-active-items-by-elements="updateActiveIngredientsByTarget"
                @update-active-elements="updateActiveTargets"
              ></concentric-net>
            </div>
          </div>
          <div
            class="split vertical"
            :style="{
              width: splitLength + 'px',
              display: 'inline-block',
            }"
          >
          </div>
          <div
            class="panel-container sub-panel-container"
            style="flex: 1;"
          >
            <div class="panel">
              <treemap
                :data="mmSymptoms"
                :active-targets="activeTargets"
                :active-disease="activeDisease"
                :active-targets-by-disease="activeTargetsByDisease"
                :meta="treemapMeta"
                @update-active-disease="updateActiveDisease"
              ></treemap>
            </div>
          </div>
        </div>
      </el-main>
    </el-container>
    <el-aside
      class="view-container align-right"
      width="15%"
    >
      <section class="view data-view">
        <p class="view-title">Data View</p>
        <el-collapse v-model="activeDataViews">
          <grid-list
            :columnDefs="prescriptionColumns"
            :rawData="prescriptionTableData"
            data-key="pid"
            title="Prescription"
          ></grid-list>
          <grid-list
            :columnDefs="herbColumns"
            :rawData="herbTableData"
            data-key="herbId"
            :active-rows="usedHerbs"
            title="Herb"
          ></grid-list>
          <grid-list
            :columnDefs="ingredientColumns"
            :rawData="ingredients"
            data-key="id"
            :active-rows="activeIngredients"
            :active-rows-by-other-data="activeIngredientsByTargetArray"
            title="Ingredient"
          >
            <div
              slot="extra-btn"
              class="list-tab-btn extra-btn"
              slot-scope="scope"
              v-show="scope.mode === '1'"
              @click="drawerShow = true"
            >Structure</div>  
          </grid-list>
          <grid-list
            :columnDefs="targetColumns"
            :rawData="targets"
            data-key="geneId"
            :active-rows="activeTargets"
            :active-rows-by-other-data="activeTargetsByDisease"
            title="Target"
          ></grid-list>
          <!-- <grid-list
            :columnDefs="diseaseColumns"
            :rawData="diseases"
            data-key="diseaseId"
            :active-rows="[activeDisease]"
            title="Disease"
          ></grid-list> -->
          <detail-box title="Disease/Symptom"></detail-box>
        </el-collapse>
      </section>
      <el-drawer
        :visible.sync="drawerShow"
        :direction="drawerDirection"
      >
        <div
          slot="title"
          class="drawer-title"
        >
          Selected Ingredient Structure
        </div>
        <div style="width: 100%; height: 100%; position: relative;">
          <ul
            class="structure-container"
            ref="structureContainer"
          >
            <li
              v-for="(item) in activeIngredientStructure"
              :key="item.molId"
            >
              <div
                class="image-title"
                :title="item.moleculeName"
              >
                {{item.moleculeName}}
              </div>
              <el-image :src="`/structure/${item.molId}.png`">
                <div
                  slot="placeholder"
                  class="image-slot"
                >
                  Loading<span class="dot">...</span>
                </div>
                <div
                  slot="error"
                  class="image-slot"
                >
                  <i class="el-icon-picture-outline">No Data</i>
                </div>
              </el-image>
            </li>
          </ul>
        </div>

      </el-drawer>
    </el-aside>
  </el-container>
</template>

<script>
import _ from "lodash";
import * as d3 from "d3";
import { extractCombinations } from "@upsetjs/vue";
import { getKeywordSuggestion } from "@/api/keyword";
import { getPrescriptionsByKeyword } from "@/api/prescription";
import { TABLE_SETTING } from "@/constant/tableSetting";
import GridList from "@/components/GridList";
import { getIngredientsByHerbId } from "@/api/ingredient";
import { getTargetsByIngredientId } from "@/api/target";
import { getDiseasesByTargetId } from "@/api/disease";
import GridSet from "@/components/GridSet";
import ConcentricNet from "@/components/ConcentricNet";
import Treemap from "@/components/Treemap";
import IconButton from "@/components/IconButton";
import BarList from "@/components/BarList";
import QueryRadio from "@/components/QueryRadio";
import SliderVue from "@/components/Slider";
import DetailBox from "@/components/DetailBox";
import { mapState } from "vuex";
// import { Loading } from "element-ui";

export default {
  name: "VisualBoard",
  data() {
    return {
      prescriptions: [],
      prescriptionTableData: [],
      herbTableData: [],
      barListData: [],
      barListKeyword: "",
      ingredients: [],
      targets: [],
      diseases: [],
      sortBtn: {
        amount: "icon-sortamountdesc",
        alpha: "icon-sort-alpha-asc",
        mainAmount: "icon-sort-amount-desc",
        active: "",
        direction: 0, //0: normal 1: asc 2: desc
      },
      gridSetLocationInfo: {},
      usedHerbs: [],
      gridCombinations: [],
      gridSets: [],

      maxDegree: 10,
      degreeRange: [1, 10],
      reloadGridSet: true,
      filterSets: [],
      ingredientAttrs: [
        {
          attrName: "OB Score",
          field: "obScore",
          attrDetail: "Oral bioavailability score",
          type: "number",
          range: [0, 100],
          val: [0, 100],
        },
      ],

      // GridSet
      activeIngredients: [],
      activeSubGroups: [],
      activeIngredientsByTarget: new Map(),
      activeIngredientsByTargetArray: [],
      // ConcentricNet
      activeTargets: [],
      targetDegreeThreshold: [0, 0],
      activeTargetsByDisease: [],
      targetViewLimit: 40,
      targetOptimalDegree: 0,
      // Treemap
      activeDisease: "",
      activeDataViews: [],
      treemapMeta: {
        id: "mmSymptomId",
        name: "mmSymptomName",
        definition: "mmSymptomDefinition",
        subMeta: {
          field: "diseases",
          id: "diseaseId",
          name: "diseaseName",
          definition: "diseaseDefinition",
          relationship: "targets",
        },
      },
      // diseaseTreemapData: [],

      ingredientViewLength: 55,
      splitLength: 2,
      targetViewLength: 40,

      loading: null,
      drawerShow: false,
      drawerDirection: "rtl",
    };
  },

  watch: {
    condition: {
      async handler() {
        this.clearData();
        if (this.condition) {
          try {
            this.startLoading();
            const res = await getPrescriptionsByKeyword(this.condition);
            console.log("数据。。。。。。。。。。")
            console.log(res.data)
            
            this.prescriptions = res.data;
            this.prescriptionTableData = this.prescriptions.slice(0);
          } catch (e) {
            console.log(e);
          } finally {
            this.closeLoading();
          }
        }
        this.reloadCharts();
      },
    },

    herbs: {
      handler() {
        this.herbTableData = this.herbs.slice(0);
        this.sortBtn = {
          amount: "icon-sortamountdesc",
          active: "",
          direction: 0, //0: normal 1: asc 2: desc
          alpha: "icon-sort-alpha-asc",
          mainAmount: "icon-sort-amount-desc",
        };
        this.barListData = this.generateBarListData(
          this.prescriptions,
          this.herbs
        );
      },
      deep: true,
    },

    usedHerbs: {
      async handler() {
        this.activeIngredients = [];
        if (this.usedHerbs.length === 0) {
          this.ingredients = [];
          this.gridSets = [];
          this.gridCombinations = [];
          this.gridSetLocationInfo = {};
        } else {
          try {
            this.startLoading();
            const res = await getIngredientsByHerbId(this.usedHerbs);
            if (res.code === "0") { 
              this.ingredients = res.data;
              this.parseGridSetData();
            } else {
              throw new Error(res.msg);
            }
          } catch (e) {
            console.log(e);
          } finally {
            this.closeLoading();
          }
        }
      },
    },

    activeIngredients: {
      async handler() {
        let ingredientIds = this.ingredients
          .filter((i) => this.activeIngredients.includes(i.id))
          .map((i) => i.molId);
        this.targets = [];
        this.activeTargets = [];
        this.targetOptimalDegree = 0;
        this.targetDegreeThreshold = [0, 0];
        this.activeTargetsByDisease = [];
        this.activeIngredientsByTarget.clear();
        this.activeIngredientsByTargetArray = [];
        if (ingredientIds.length > 0) {
          try {
            this.startLoading();
            const res = await getTargetsByIngredientId(ingredientIds);
            if (res.code === "0") {
              this.targets = res.data;
              this.targets.forEach((t) => {
                t.compounds.forEach((c) => {
                  let index = _.findIndex(this.ingredients, { molId: c.molId });
                  if (index >= 0) c.id = this.ingredients[index].id;
                });
                t.degree = t.compounds.length;
              });
              // 保证target view bar不重叠
              if (this.targets.length > this.targetViewLimit) {
                const tmp = _.cloneDeep(this.targets);
                tmp.sort((a, b) => b.degree - a.degree);
                let i = this.targetViewLimit;
                while (tmp[i - 1] && tmp[i].degree === tmp[i - 1].degree) i--;
                this.targetOptimalDegree = tmp[i - 1].degree;
                this.targetDegreeThreshold = [
                  this.targetOptimalDegree,
                  this.activeIngredients.length,
                ];
              } else {
                this.targetDegreeThreshold = [0, this.activeIngredients.length];
              }
            } else {
              throw new Error(res.msg);
            }
          } catch (e) {
            if (e) {
              console.log(e.message);
            }
          } finally {
            this.closeLoading();
          }
        }
      },
    },

    activeTargets: {
      async handler() {
        this.diseases = [];
        this.$bus.$emit("detail-box-change", { name: "", definition: "" });
        // this.diseaseTreemapData = [];
        this.activeDisease = "";
        this.activeTargetsByDisease = [];
        if (this.activeTargets.length > 0) {
          try {
            this.startLoading();
            const res = await getDiseasesByTargetId(this.activeTargets);
            if (res.code === "0") {
              this.diseases = res.data;
              this.diseases.forEach((d) => {
                d.size = d.targets.length;
              });
              // this.diseaseTreemapData = this.diseases.map((d) => ({
              //   ...d,
              //   size: d.targets.length,
              // }));
            } else {
              throw new Error(res.msg);
            }
          } catch (e) {
            if (e) console.log(e.message);
          } finally {
            this.closeLoading();
          }
        }
      },
    },

    degreeRange: {
      handler() {
        this.activeSubGroups = [];
      },
    },
  },

  computed: {
    ...mapState(["condition"]),

    herbs() {
      let herbs = [];
      for (const pres of this.prescriptions) {
        herbs = _.unionWith(herbs, pres.components, (h1, h2) => {
          return h1.herbId === h2.herbId;
        });
      }
      return herbs;
    },

    mmSymptoms() {
      let mmSymptoms = [];
      this.diseases.forEach((d) => {
        let sym = d.mmSymptoms;
        sym.forEach((s) => {
          let idx = _.findIndex(
            mmSymptoms,
            (o) => o.mmSymptomId === s.mmSymptomId
          );
          if (idx < 0) {
            let sy = _.cloneDeep(s);
            sy.diseases = [d];
            sy.size = 1;
            mmSymptoms.push(sy);
          } else {
            mmSymptoms[idx].diseases.push(d);
            mmSymptoms[idx].size++;
          }
        });
      });
      return mmSymptoms;
    },

    processedBarListData() {
      let processedBarListData = [];
      if (this.barListKeyword === "")
        processedBarListData = this.barListData.slice(0);
      else
        processedBarListData = this.barListData.filter((d) => {
          return d.pinyinName.includes(this.barListKeyword);
        });
      let { active, direction } = this.sortBtn;
      switch (active) {
        case "alpha": {
          if (direction === 1)
            processedBarListData.sort((d1, d2) =>
              d1.pinyinName.localeCompare(d2.pinyinName)
            );
          else if (direction === 2)
            processedBarListData.sort((d1, d2) =>
              d2.pinyinName.localeCompare(d1.pinyinName)
            );
          break;
        }
        case "amount": {
          if (direction === 1)
            processedBarListData.sort((d1, d2) => d1.standard - d2.standard);
          else if (direction === 2)
            processedBarListData.sort((d1, d2) => d2.standard - d1.standard);
          break;
        }
        case "mainAmount": {
          if (direction === 1)
            processedBarListData.sort((d1, d2) => d1.main - d2.main);
          else if (direction === 2)
            processedBarListData.sort((d1, d2) => d2.main - d1.main);
          break;
        }
        default:
          break;
      }
      return processedBarListData;
    },

    prescriptionColumns() {
      return TABLE_SETTING["prescription"];
    },

    herbColumns() {
      return TABLE_SETTING["herb"];
    },

    ingredientColumns() {
      return TABLE_SETTING["ingredient"];
    },

    targetColumns() {
      return TABLE_SETTING["target"];
    },

    diseaseColumns() {
      return TABLE_SETTING["disease"];
    },

    filterConditions() {
      return {
        setFilter: this.filterSets,
        degreeFilter: this.degreeRange,
      };
    },

    maxTargetDegree() {
      const maxDegree = this.targets?.reduce(
        (max, cur) => (cur.degree > max ? cur.degree : max),
        0
      );
      return maxDegree ?? 0;
    },

    activeIngredientStructure() {
      return this.ingredients.filter((d) => {
        return this.activeIngredients.includes(d.id);
      });
    },
  },

  methods: {
    /**
     * 向conditions中添加条件
     */
    // addCondition() {
    //   if (this.keyword !== "") {
    //     if (!this.conditions.includes(this.keyword)) {
    //       this.conditions = [...this.conditions, this.keyword];
    //     } else {
    //       showMessage("warning", "Duplicated condition", this);
    //     }
    //   }
    // },

    clearData() {
      this.prescriptions = [];
      this.prescriptionTableData = [];
      this.usedHerbs = [];
      this.activeSubGroups = [];
      this.maxDegree = 10;
      this.degreeRange = [1, 10];
      this.ingredientAttrs.forEach((attr) => {
        attr.range = [0, 100];
        attr.val = [0, 100];
      });
      // this.upSetElements = [];
      // d3.select(this.$refs.stackBar).select("svg").selectAll("g").remove();
    },

    // removeCondition(condition) {
    //   let removeIndex = this.conditions.indexOf(condition);
    //   this.conditions = [
    //     ...this.conditions.slice(0, removeIndex),
    //     ...this.conditions.slice(removeIndex + 1),
    //   ];
    // },

    /**
     * 获取搜索框建议选项
     * @param {string} query
     */
    querySearchAsync(query) {
      if (query === "") this.queryOptions = [];
      else {
        this.queryLoading = true;

        clearTimeout(this.queryTimer);
        this.queryTimer = setTimeout(() => {
          getKeywordSuggestion(query).then((res) => {
            this.queryLoading = false;
            this.queryOptions = res.data;
          });
        }, 1500);
      }
    },

    generateBarListData(prescriptions, herbs) {
      const freq = {};
      prescriptions.forEach((p) => {
        p.components.forEach((h, i) => {
          if (h.herbId in freq) {
            freq[h.herbId].standard = freq[h.herbId].standard + 1;
            if (i === 0) freq[h.herbId].main = freq[h.herbId].main + 1;
          } else {
            freq[h.herbId] = {
              standard: 1,
              main: i === 0 ? 1 : 0,
            };
          }
        });
      });
      let data = herbs.map((h) => {
        return {
          ...h,
          ...freq[h.herbId],
        };
      });
      return data;
    },

    parseGridSetData() {
      for (let i = 0; i < this.ingredients.length; i++) {
        let current = this.ingredients[i];
        // current["sets"] = current["source"].map((s) => s.herbId);
        current["id"] = `E_${i + 1}`;
      }

      this.updateFilterNumericAttrs(this.ingredients);

      let { sets, combinations } = extractCombinations(
        this.ingredients,
        (ele) => {
          return ele.source.map((s) => s.herbId);
        },
        { type: "distinctIntersection" }
      );
      this.gridSets = sets.map((s, i) => ({
        id: `S_${i + 1}`,
        ...s,
      }));

      for (let set of this.gridSets) {
        let i = _.findIndex(this.herbs, (h) => h.herbId === set.name);
        for (let key in this.herbs[i]) {
          if (key === "herbId" || key === "ingredients") continue;
          set[key] = this.herbs[i][key];
        }
      }

      this.filterSets = new Array(this.gridSets.length).fill(2);
      this.$refs.queryRadio?.forEach((qr) => {
        qr.resetRadioVal();
      });

      let maxDegree = 0;
      this.gridCombinations = combinations.map((c, i) => {
        let id = `C_${i + 1}`;
        let binary = new Array(this.gridSets.length).fill(0);
        let subsetName = [];
        const sets = [...c.sets];
        sets.forEach((s) => {
          let index = _.findIndex(this.gridSets, (e) => e.name === s.name);
          subsetName.push(s.name);
          binary[index] = 1;
        });
        subsetName.sort();
        subsetName = subsetName.join("_");
        let elements = _.cloneDeep(c["elems"]).map((e) => ({
          ...e,
          subGroupName: subsetName,
        }));
        if (c.degree > maxDegree) {
          maxDegree = c.degree;
        }
        return {
          id,
          subsetName,
          binary,
          ...c,
          elems: elements,
        };
      });

      this.maxDegree = maxDegree;
      this.degreeRange = [1, maxDegree];
    },

    updateFilterNumericAttrs(items) {
      for (let attr of this.ingredientAttrs) {
        if (attr.type !== "number") continue;
        let key = attr.field;
        let minVal = Number.MAX_VALUE;
        let maxVal = 0;
        for (let item of items) {
          let val = item[key];
          if (val === null) {
            continue;
          }
          val = +val;
          // console.log(val);
          if (val < minVal) minVal = val;
          if (val > maxVal) maxVal = val;
        }

        attr.range = [Math.floor(minVal), Math.ceil(maxVal)];
        attr.val = attr.range;
      }
    },

    updateDegreeRange(e) {
      this.degreeRange = e.val;
    },

    updateAttrVal(index, e) {
      this.$set(this.ingredientAttrs[index], "val", e.val);
    },

    updateActiveSubGroups(opr) {
      let val = opr.value;
      if (opr.type === "add") {
        this.activeSubGroups.push(val);
      } else if (opr.type === "remove") {
        this.activeSubGroups.splice(val, 1);
        // console.log(this.activeSubGroups.length);
      }
    },

    updateActiveIngredients(opr) {
      let val = opr.value;
      if (opr.type === "add") {
        if (Array.isArray(val)) {
          this.activeIngredients.push(...val);
        } else {
          this.activeIngredients.push(val);
        }
      } else if (opr.type === "remove") {
        if (Array.isArray(val)) {
          val.sort((idx1, idx2) => idx2 - idx1);
          val.forEach((id) => {
            this.activeIngredients.splice(id, 1);
          });
        } else {
          this.activeIngredients.splice(val, 1);
        }
      }
    },

    updateActiveTargets(opr) {
      let val = opr.value;
      if (opr.type === "add") {
        if (Array.isArray(val)) {
          this.activeTargets.push(...val);
        } else {
          this.activeTargets.push(val);
        }
      } else if (opr.type === "remove") {
        if (Array.isArray(val)) {
          val.sort((idx1, idx2) => idx2 - idx1);
          val.forEach((id) => {
            this.activeTargets.splice(id, 1);
          });
        } else {
          this.activeTargets.splice(val, 1);
        }
      }
    },

    updateActiveIngredientsByTarget(opr) {
      let val = opr.value;
      if (opr.type === "add") {
        val.forEach((v) => {
          let cnt = this.activeIngredientsByTarget.get(v) || 0;
          this.activeIngredientsByTarget.set(v, ++cnt);
        });
      } else if (opr.type === "remove") { 
        val.forEach((v) => {
          let cnt = this.activeIngredientsByTarget.get(v) || 0;
          if (cnt - 1 === 0) this.activeIngredientsByTarget.delete(v);
          else this.activeIngredientsByTarget.set(v, --cnt);
        });
      }

      this.activeIngredientsByTargetArray = [
        ...this.activeIngredientsByTarget.keys(),
      ];
      // console.log(this.activeIngredientsByTarget);
    },

    updateActiveDisease(opr) {
      let val = opr.value;
      if (opr.type === "add") {
        this.activeDisease = val.diseaseId;
        this.activeTargetsByDisease = val.targets;
      } else if (opr.type === "remove") {
        this.activeDisease = "";
        this.activeTargetsByDisease = [];
      }
    },

    async updateGridSet(e) {
      let t = e.target;
      while (t.tag !== "body") {
        if (t.id === "grid-set") {
          let herbId = e.dataTransfer.getData("herbId");
          if (this.usedHerbs.includes(herbId)) return;

          let offsetLeft = this.$el.offsetWidth * 0.15;
          let offsetTop = 60 + 45;
          let x = e.x - offsetLeft;
          let y = e.y - offsetTop;
          let svgTransform = d3.zoomTransform(d3.select(".main-svg").node());
          const newTransform = svgTransform.invert([x, y]);
          this.usedHerbs.push(herbId);
          this.gridSetLocationInfo[herbId] = {
            x: newTransform[0],
            y: newTransform[1],
          };
          // console.log(this.gridSetLocationInfo[herbId]);
          break;
        }
        t = t.parentNode;
      }
    },

    removeUsedHerb(e) {
      let index = this.usedHerbs.indexOf(e);
      this.usedHerbs.splice(index, 1);
    },

    updateSetLocation(e) {
      this.gridSetLocationInfo[e.setId] = e.location;
    },

    sortByAlpha() {
      if (this.sortBtn.active === "alpha")
        this.sortBtn.direction = (this.sortBtn.direction + 1) % 3;
      else this.sortBtn.direction = 1;
      // not sort
      if (this.sortBtn.direction === 0) {
        this.sortBtn.active = "";
        this.sortBtn.alpha = "icon-sort-alpha-asc";
      } else {
        this.sortBtn.active = "alpha";
        if (this.sortBtn.direction === 1)
          this.sortBtn.alpha = "icon-sort-alpha-asc";
        else {
          this.sortBtn.alpha = "icon-sort-alpha-desc";
        }
      }
    },

    sortByAmount() {
      if (this.sortBtn.active === "amount")
        this.sortBtn.direction = (this.sortBtn.direction - 1) % 3;
      else this.sortBtn.direction = 2;

      // not sort
      if (this.sortBtn.direction === 0) {
        this.sortBtn.active = "";
        this.sortBtn.amount = "icon-sortamountdesc";
      } else {
        // sort
        this.sortBtn.active = "amount";
        if (this.sortBtn.direction === 2)
          this.sortBtn.amount = "icon-sortamountdesc";
        else {
          this.sortBtn.amount = "icon-sortamountasc";
        }
      }
    },

    sortByMainAmount() {
      if (this.sortBtn.active === "mainAmount")
        this.sortBtn.direction = (this.sortBtn.direction - 1) % 3;
      else this.sortBtn.direction = 2;

      // not sort
      if (this.sortBtn.direction === 0) {
        this.sortBtn.active = "";
        this.sortBtn.mainAmount = "icon-sort-amount-desc";
      } else {
        // sort
        this.sortBtn.active = "mainAmount";
        if (this.sortBtn.direction === 2)
          this.sortBtn.mainAmount = "icon-sort-amount-desc";
        else {
          this.sortBtn.mainAmount = "icon-sort-amount-asc";
        }
      }
    },

    reloadCharts() {
      this.reloadGridSet = false;
      this.$nextTick(() => {
        this.reloadGridSet = true;
      });
    },

    querySetUpdate(e) {
      this.activeSubGroups = [];
      this.$set(this.filterSets, e.index, e.value);
    },

    clearQuerySet() {
      if (this.$refs.queryRadio) {
        this.$refs.queryRadio.forEach((qr) => {
          qr.resetRadioVal();
        });
      }

      this.degreeRange = [1, this.maxDegree];
      this.activeSubGroups = [];
    },

    startLoading() {
      this.loading = this.$loading({
        body: true,
        fullscreen: true,
        lock: true,
        text: "loading",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.8)",
      });
    },

    closeLoading() {
      this.$nextTick(() => {
        this.loading.close();
      });
    },

    updateTarDegTh({ val }) {
      this.targetDegreeThreshold = val;
    },
  },
  /* eslint-disable */
  components: {
    GridSet,
    IconButton,
    BarList,
    GridList,
    ConcentricNet,
    Treemap,
    QueryRadio,
    SliderVue,
    DetailBox,
  },
  /* eslint-disable */

  created() {},

  mounted() {
    this.$store.commit("UPDATE_ACTIVE_MENU", "/visual");
  },

  beforeRouteLeave(...args) {
    this.$confirm(
      "If you leave this page, the content will lose. Do you want to leave this page?",
      "Warning",
      {
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    )
      .then(() => {
        this.$store.commit("UPDATE_CONDITION", null);
        this.$store.commit("UPDATE_ACTIVE_MENU", "/");
        this.$bus.$emit("clear-keyword");
        args[2]();
      })
      .catch(() => {
        this.$store.commit("UPDATE_ACTIVE_MENU", "/visual");
        return false;
      });
  },
};
</script>

<style lang="scss">
// 主色调
$primary-blue: #5B8FF9;
$primary-purple: #6C5CE7;
$accent-teal: #00CEC9;
$background-light: #F8F9FA;

// 渐变
$gradient-btn: linear-gradient(135deg, $primary-blue 0%, $primary-purple 100%);

// 文字
$text-primary: #2D3436;
$text-secondary: #636E72;
#main-container {
  background: $background-light;
  font-family: 'Segoe UI', system-ui; // 更现代字体
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  font-size: 12px;
  overflow: hidden;

  .search-bar {
    // background-color: #000;
    padding: 6px 0;
    display: flex;
    align-items: center;
  }

  .tag-container {
    margin-left: 15px;

    .tag-item {
      margin-left: 5px;
    }
  }

  .main {
    padding: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .panel-container {
      width: 100%;
      height: 100%;

      .panel {
        width: 100%;
        height: 100%;
      }
    }

    .sub-panel-container {
      display: inline-block;
    }
  }
}
#content-container {
  background: transparent !important;
  .panel-container {
    border: none;
    background: rgba(255, 255, 255, 0);
    border-radius: 14px;
    box-shadow: 0 6px 20px rgba(91, 143, 249, 0.12);
    transition: transform 0.3s, box-shadow 0.3s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(91, 143, 249, 0.15);
    }

    // GridSet网格特效
    .grid-set {
      border-radius: 14px;
      overflow: hidden;
      .grid-cell {
        transition: all 0.3s;
        &:hover {
          filter: brightness(1.05);
          box-shadow: inset 0 0 0 2px rgba(108, 92, 231, 0.3);
        }
      }
    }
  }

  // 分割线的科技感改造
  .split {
    &.horizontal {
      height: 1px;
      background: linear-gradient(to right, transparent, rgba(108, 92, 231, 0.15), transparent);
    }
    &.vertical {
      width: 1px;
      background: linear-gradient(to bottom, transparent, rgba(108, 92, 231, 0.15), transparent);
    }
  }

  // 树状图容器
  .treemap-container {
    border-radius: 14px;
    overflow: hidden;
    box-shadow: inset 0 0 12px rgba(108, 92, 231, 0.1);
  }
}
.align-right.view-container {
  background: linear-gradient(160deg, #f8fbff 0%, #f2f6ff 100%) !important;
  box-shadow: -4px 0 15px rgba(91, 143, 249, 0.08);
  
  .data-view {
    .view-title {
      background: linear-gradient(135deg, #00CEC9 0%, #5B8FF9 100%);
      color: rgb(255, 255, 255);
      border-radius: 0 0 3px 3px;     
    }

    // 网格列表现代改造
    .grid-list {
      margin: 10px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 3px 12px rgba(0, 206, 201, 0.1);
      
      .el-table {
        --el-table-header-bg-color: rgba(108, 92, 231, 0.05);
        --el-table-row-hover-bg-color: rgba(108, 92, 231, 0.03);
        th.el-table__cell {
          color: $primary-purple;
        }
      }
    }

    // 分子结构抽屉特效
    .el-drawer {
      border-radius: 24px 0 0 24px;
      box-shadow: -8px 0 30px rgba(0, 0, 0, 0.1);
      .structure-container li {
        transition: all 0.3s;
        &:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 15px rgba(0, 206, 201, 0.2);
        }
      }
    }
  }
}
.filter-bar {
  width: 100%;
  display: flex;
  align-items: center;
}

.view-container {
  outline: 1px solid #a9a9a9;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  min-width: 150px;
  background: white;
  border-radius: 12px;
  margin: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05); // 柔和的阴影
  border: none; // 去除原始边框
}

.align-left {
  border-right: 3.5px solid #dcdcdc;
}
// 左侧控制面板
.align-left.view-container {
  background: linear-gradient(160deg, #f8fbff 0%, #f2f6ff 100%) !important;
  border-right: none;
  box-shadow: 4px 0 15px rgba(91, 143, 249, 0.08); // 添加右测光晕
  
  .view-title {
    background: linear-gradient(135deg, #6C5CE7 0%, #5B8FF9 100%);
    color: white;
    font-weight: 600;
    letter-spacing: 1px;
    padding: 8px 0;
    border-radius: 0 0 12px 12px;
  }

  .el-collapse-item {
    margin: 10px;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(108, 92, 231, 0.1);
    
    &__header {
      background: rgba(white, 0.9);
      padding: 0 15px;
      color: $primary-purple;
      &::before { // 左侧装饰条
        content: '';
        width: 4px;
        height: 100%;
        background: linear-gradient(#6C5CE7, #5B8FF9);
        margin-right: 12px;
      }
    }

    // 滑块组件
    .slider-vue {
      margin: 18px 0;
      .el-slider__button {
        width: 16px;
        height: 16px;
        border: 3px solid white;
        transition: transform 0.2s;
        &:hover {
          transform: scale(1.2);
        }
      }
    }

    // 查询条件区块
    .set-query-container {
      border: 1px solid rgba(108, 92, 231, 0.15);
      border-radius: 8px;
      padding: 12px;
      margin: 15px 0;
      background: rgba(white, 0.95);
    }
  }
}
.view-container.align-left {
  display: flex;
  flex-direction: column;
}

.align-right {
  border-left: 3.5px solid #dcdcdc;
}

.el-radio__label {
  font-size: 12px !important;
}

.el-radio {
  margin-right: 15px !important;
}

.el-collapse-item__header {
  font-weight: bolder;
  padding-left: 5px !important;
  line-height: 25px !important;
  height: 25px !important;
}

.el-collapse-item__content {
  padding-bottom: 5px !important;
}

.chart-view {
  overflow: auto;
  height: 50vh;
  flex: 1;
}

#bar-list {
  flex: 1;
  overflow-y: auto;
}

#content-container {
  position: relative;
}

#grid-set-container {
  height: 100%;
}

.split {
  background-color: rgb(220, 220, 220);
  outline: 1px solid gray;
  flex-grow: 0;
  flex-shrink: 0;
}

.horizontal {
  width: 100%;
}

.vertical {
  height: 100%;
  box-sizing: content-box;
  outline: none;
  border-left: 1px solid gray;
  border-right: 1px solid gray;
}

.view {
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #a9a9a9;

  .view-item {
    flex: 0;
  }

  .view-title {
    margin: 0;
    line-height: 25px;
    text-align: center;
    font-size: 14px;
    background-color: #dcdfe6;
  }

  .list-container {
    text-align: center;

    .list-title {
      line-height: 20px;
      margin: 0;
      border-bottom: 1px solid black;
      padding-left: 5px;
      text-align: left;
    }

    .cell-style {
      font-size: 12px !important;
      line-height: 10px;
    }
  }

  .el-form-item__label {
    font-size: 13px;
  }
}

.query-tip {
  height: 15px;

  & > p {
    line-height: 15px;
    margin-right: 3px;

    &:last-child {
      margin-right: 0;
    }
  }
}

.pull-right {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
}

.attr-slider {
  height: 25px;
  display: flex;
  align-items: center;

  .slider-container {
    padding: 0 10px;
  }
}

.vertical-center {
  align-items: center;
}

.el-slider__runway {
  margin: 6px 0 !important;
}

.slider-label {
  margin-top: 3px;
  width: 100%;
  line-height: 15px;
  display: inline-block;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.drawer-title {
  font-size: 14px;
}

.structure-container {
  width: 100%;
  position: absolute;
  top: 0;
  bottom: 0;
  overflow-y: auto;
  overflow-x: hidden;

  .image-title {
    width: 100%;
    height: 25px;
    white-space: nowrap;
    line-height: 25px;
    overflow: hidden;
  }

  & > li {
    list-style: none;
  }
  // 全局灵动微交互
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-4px); }
  }

  .active-float {
    animation: float 3s ease-in-out infinite;
  }

  // 按钮光效
.el-button:not(.is-plain) {
  position: relative;
  overflow: hidden;
  &::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(45deg, 
      transparent 25%,
      rgba(255,255,255,0.3) 50%,
      transparent 75%
    );
    animation: shine 3s infinite;
  }
}

@keyframes shine {
  to { transform: translate(50%, 50%); }
}
}
</style>
