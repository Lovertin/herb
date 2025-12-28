import Papa from 'papaparse'
import { arrayToObject } from "@/utils/transfer";

export const readCsv = (file) => {
  if (!file) return false;
  return new Promise(
    function (resolve) {
      let reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        Papa.parse(file, {
          complete: res => {
            let data = res.data;
            if (data[data.length - 1].length === 0 || data[data.length - 1][0] === '') {
              data.pop();
            }
            let items = arrayToObject(data);
            resolve(items);
            // switch (type) {
            //   case 'formula':
            //     store.commit('UPDATE_FORMULAS', { data: items });
            //     break;
            //   case 'herb':
            //     store.commit('UPDATE_HERBS', { data: items });
            //     break;
            //   case 'relation':
            //     store.commit('UPDATE_RELATIONS', { data: items });
            //     break;
            //   default:
            //     break;
            // }
          }
        });
      }
    }
  )
}