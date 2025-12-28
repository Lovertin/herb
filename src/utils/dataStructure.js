// const ROW_TYPE = {
//   SET: "SET_TYPE",
//   SUBSET: "SUBSET_TYPE",
//   GROUP: "GROUP_TYPE",
//   AGGREGATE: "AGGREGATE_TYPE",
//   QUERY_GROUP: "QUERY_GROUP_TYPE",
//   SEPARATOR: "SEPARATOR",
//   UNDEFINED: "UNDEFINED",
// };

// class Element {
//   constructor(id, elementName) {
//     this.id = id;
//     this.elementName = elementName;
//     /** The indices of the data items in this set */
//     this.items = [];
//     /** The number of elements in this (sub)set */
//     this.setSize = 0;
//     /** The ratio of elements that are contained in this set */
//     this.dataRatio = 0.0;

//     /** letiable for set specific boolean letiable **/
//     this.setSpecificAttrs = {};
//   }
// }

// class Separator extends Element {
//   constructor(id, elementName) {
//     super(id, elementName);
//     this.type = ROW_TYPE.SEPARATOR;
//   }
// }

// class BaseSet extends Element {
//   constructor(setID, setName, combinedSets, setData, fake, depth) {
//     super(setID, setName);
//     /** An array of all the sets that are combined in this set. The array contains a 1 if a set at the corresponding position in the sets array is combined. */
//     this.combinedSets = combinedSets;
//     /** The number of combined dataRows */
//     this.nrCombinedSets = 0;
//     for (let i = 0; i < this.combinedSets.length; i++) {
//       if (this.combinedSets[i] !== 0) {
//         this.nrCombinedSets++;
//       }
//     }
//     for (let i = 0; i < setData.length; i++) {
//       this.items.push(setData[i]);
//       this.setSize++;
//     }
//     this.dataRatio = this.setSize / depth;
//   }
// }

// class Set extends BaseSet {
//   constructor(setID, setName, combinedSets, setSpecificAttributes, itemList, depth, isOpr, oprSet1, oprSet2, opr) {
//     super(setID, setName, combinedSets, [], 1);
//     for (let i = 0; i < itemList.length; i++) {
//       if (itemList[i] !== 0) {
//         this.items.push(i);
//         this.setSize++;
//         if (setSpecificAttributes.length == 1) {
//           this.setSpecificAttrs[i] = itemList[i];
//         }
//         else {
//           //for mutiple set specific values
//         }
//       }
//     }
//     this.dataRatio = this.setSize / depth;

//     this.type = ROW_TYPE.SET;
//     /** Array of length global.depth where each element that is in this subset is set to 1, others are set to 0 */
//     this.itemList = itemList;
//     this.isSelected = false;
//     this.isOpr = false;
//     if (isOpr != undefined) {
//       this.isOpr = isOpr;
//     }
//     this.opr = null;
//     this.oprSet1 = null;
//     this.oprSet2 = null;

//     if (oprSet1 != undefined) {
//       this.oprSet1 = oprSet1;
//       this.oprSet2 = oprSet2;
//       this.opr = opr;
//     }
//   }
// }

// class SubSet extends BaseSet {
//   constructor(setID, setName, combinedSets, itemList, expectedProb, depth) {
//     super(setID, setName, combinedSets, itemList);
//     this.type = ROW_TYPE.SUBSET;
//     this.expectedProb = expectedProb;
//     this.selections = {};

//     let observedProb = this.setSize / depth;
//     this.disproportionality = observedProb - expectedProb;
//   }

//   toString() {
//     return `Subset:${this.id}/Nr Combined Sets: ${this.nrCombinedSets}`;
//   }
// }

// class Group extends Element {
//   constructor(groupID, groupName, level, degree, isOpr, oprSet1, oprSet2, opr, subSets) {
//     super(groupID, groupName);
//     this.type = ROW_TYPE.GROUP;
//     this.isCollapsed = false;
//     this.nestedGroups = undefined;
//     this.subSets = subSets;
//     if (degree != undefined) {
//       this.degree = degree;
//     }
//     /** the nesting level of the group, 1 is no nesting, 2 is one level down */
//     this.level = 1;
//     if (level) {
//       this.level = level;
//     }
//     if (level == 2) {
//       this.coOrdinates = [];
//     }
//     if (isOpr != undefined) {
//       this.isOpr = isOpr;
//       this.oprSet1 = oprSet1;
//       this.oprSet2 = oprSet2;
//       this.opr = opr;
//     }
//     /** all subsets */
//     this.subSets = [];
//     /** the visible subsets */
//     this.visibleSets = [];
//     this.aggregate = new Aggregate('empty' + groupID, ' Subsets', level + 1);
//     /** the hidden/aggregated subsets */
//     this.hiddenSets = [];
//     this.expectedProb = 0;
//     this.disproportionality = 0;
//     this.disproportionalitySum = 0;
//   }

//   addSubSet(subSet) {
//     this.subSets.push(subSet);
//     if (subSet.setSize > 0) {
//       this.visibleSets.unshift(subSet);
//     }
//     else {
//       this.hiddenSets.unshift(subSet);
//       this.aggregate.addSubSet(subSet);
//     }
//     this.items = this.items.concat(subSet.items);
//     this.setSize += subSet.setSize;
//     this.expectedProb += subSet.expectedProb;
//     this.disproportionality += subSet.disproportionality;
//   }

//   contains(element) {
//     if (this.subSets.indexOf(element) >= 0) {
//       return true;
//     }
//     if (element === this.aggregate) {
//       return true;
//     }
//     return false;
//   }
// }

// class QueryGroup extends Group {
//   constructor(groupID, groupName, orClauses) {
//     super(groupID, groupName, 1);
//     this.type = ROW_TYPE.QUERY_GROUP;
//     this.orClauses = orClauses;
//     // if simple OR Group.. create combinedSet Element
//     if (orClauses.length == 1) {
//       this.combinedSets = Object.keys(orClauses[0]).map(function (key) {
//         return orClauses[0][key].state
//       })
//     }
//   }
// }

// class Aggregate extends Element {
//   constructor(aggregateID, aggregateName, level) {
//     super(aggregateID, aggregateName);
//     this.type = ROW_TYPE.AGGREGATE;
//     this.subSets = [];
//     this.isCollapsed = true;
//     /** the nesting level of the group, 1 is no nesting, 2 is one level down */
//     this.level = level;
//     this.expectedProb = 0;
//     this.disproportionality = 0;
//   }

//   addSubSet(subSet) {
//     this.subSets.push(subSet);
//     this.items = this.items.concat(subSet.items);
//     this.setSize += subSet.setSize;
//     this.expectedProb += subSet.expectedProb;
//     this.disproportionality += subSet.disproportionality;
//   }

// }

class TreeNode {
  static ROOT = 0;
  static LEAF = 1;

  constructor(val, type, size = 0, lChild = null, rChild = null) {
    this.type = type;
    this.val = val;
    this.size = size;
    this.lChild = lChild;
    this.rChild = rChild;
  }
}

class Point {
  constructor(x, y, direction) {
    this.x = x;
    this.y = y;
    this.direction = direction;
  }
}

export { TreeNode, Point }