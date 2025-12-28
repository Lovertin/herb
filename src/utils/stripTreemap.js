
export class StripTreemap {
  constructor(items, bounds, lookahead) {
    this.items = items;
    this.bounds = bounds;
    this.itemLen = this.items.length;
    this.lookahead = lookahead;
  }

  layout() {
    let totalSize = this.items.reduce((sum, i) => sum + i.size, 0);
    let area = this.bounds.width * this.bounds.height;
    const scaleFactor = Math.sqrt(area / totalSize);

    let finishedIndex = 0;
    let numItems = 0;
    let width;
    let xOffset = 0;

    let box = {
      x: 0,
      y: 0,
      w: this.bounds.width / scaleFactor,
      h: this.bounds.height / scaleFactor,
    }

    while (finishedIndex < this.itemLen) {
      numItems = this.layoutStrip(box, finishedIndex);
      
      if (this.lookahead) {
        if ((finishedIndex + numItems) < this.itemLen) {
          let numItems2 = this.layoutStrip(box, finishedIndex + numItems);
          let ar2a = this.computeAverageAspectRatio(finishedIndex, numItems + numItems2);
          
          this.computeVerticalBoxLayout(box, finishedIndex, numItems + numItems2);
          let ar2b = this.computeAverageAspectRatio(finishedIndex, numItems + numItems2);

          if (ar2a > ar2b) {
            numItems += numItems2;
          } else {
            this.computeVerticalBoxLayout(box, finishedIndex, numItems);
          }
        }
      }

      for (let i = finishedIndex; i < finishedIndex + numItems; i++) {
        this.items[i].bounds.x += xOffset;
      }
      width = this.items[finishedIndex].bounds.w;
      xOffset += width;
      box.x += width;
      box.w -= width;
      
      finishedIndex += numItems;
    }

    this.items.forEach(item => {
      item.bounds.x *= scaleFactor;
      item.bounds.y *= scaleFactor;
      item.bounds.w *= scaleFactor;
      item.bounds.h *= scaleFactor;
    });
    
  }

  layoutStrip(box, index) {
    let numItems = 0;
    let prevAspectRatio;
    let aspectRatio = Number.MAX_VALUE;

    do {
      prevAspectRatio = aspectRatio;
      numItems++;
      this.computeVerticalBoxLayout(box, index, numItems);
      aspectRatio = this.computeAverageAspectRatio(index, numItems);
    } while ((aspectRatio < prevAspectRatio) && ((index + numItems) < this.itemLen));
    if (aspectRatio >= prevAspectRatio) {
      numItems--;
      this.computeVerticalBoxLayout(box, index, numItems);
      this.computeAverageAspectRatio(index, numItems);
    }

    return numItems;
  }

  computeVerticalBoxLayout(box, index, numItems) {
    let totalSize = this.computeSize(index, numItems);
    let width = totalSize / box.h;
    let height;
    let y = 0;
    for (let i = 0; i < numItems; i++) {
      height = this.items[i + index].size / width;
      this.items[i + index].bounds = {
        x: 0,
        y: y,
        w: width,
        h: height,
      }
      y += height;
    }
    return width;
  }

  computeSize(index, num) {
    let size = 0;
    for (let i = 0; i < num; i++) {
      size += this.items[index + i].size;
    }
    return size;
  }

  computeAverageAspectRatio(index, numItems) {
    let ar;
    let tar = 0;
    let w, h;
    
    for (let i = 0; i < numItems; i++) {
      w = this.items[i + index].bounds.w;
      h = this.items[i + index].bounds.h;
      ar = Math.max(w / h, h / w);
      tar += ar;
    }
    tar /= numItems;
    return tar;
  }
}