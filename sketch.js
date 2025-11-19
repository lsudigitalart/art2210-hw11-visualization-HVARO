let usage;

function preload() {

  usage = loadTable("EBRP_Library_Wifi_Usage_Stats_20251117.csv", "csv", "header");
}

function setup() {
  createCanvas(800,400);
  noLoop();
  noStroke();
}


function draw() {
  background(245);

  if (!usage || usage.getRowCount() === 0) {
    fill(50);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("No data loaded", width/2, height/2);
    return;
  }

  let colCount = usage.getColumnCount();
  let bestCol = -1;
  let bestCount = -1;
  for (let c = 0; c < colCount; c++) {
    let cnt = 0;
    for (let r = 0; r < usage.getRowCount(); r++) {
      let s = usage.getString(r, c).replace(/,/g, "");
      if (s !== "" && !isNaN(parseFloat(s))) cnt++;
    }
    if (cnt > bestCount) {
      bestCount = cnt;
      bestCol = c;
    }
  }

  if (bestCount <= 0) {
    fill(50);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("No numeric column found in table", width/2, height/2);
    return;
  }

  let values = [];
  let labels = [];
  for (let r = 0; r < usage.getRowCount(); r++) {
    let s = usage.getString(r, bestCol).replace(/,/g, "");
    let n = parseFloat(s);
    if (!isNaN(n)) {
      values.push(n);
      labels.push(usage.getColumnCount() > 0 ? usage.getString(r, 0) : "");
    }
  }

  if (values.length < 2) {
    fill(50);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("Not enough numeric rows to draw a line", width/2, height/2);
    return;
  }

  let margin = 50;
  let gx = margin;
  let gy = margin;
  let gw = width - margin * 2;
  let gh = height - margin * 2;

  let minV = Math.min(...values);
  let maxV = Math.max(...values);
  if (minV === maxV) { 
    minV = 0;
  }

  stroke(180);
  strokeWeight(1);
  line(gx, gy, gx, gy + gh);
  line(gx, gy + gh, gx + gw, gy + gh);
  noStroke();
  fill(30);

  fill(60);
  textAlign(RIGHT, CENTER);
  for (let i = 0; i <= 4; i++) {
    let t = lerp(minV, maxV, 1 - i / 4);
    let y = map(i, 0, 4, gy, gy + gh);
    text(nf(t, 0, 0), gx - 8, y);
  }

  stroke(20, 100, 200);
  strokeWeight(2);
  noFill();
  beginShape();
  for (let i = 0; i < values.length; i++) {
    let x = gx + map(i, 0, values.length - 1, 0, gw);
    let y = map(values[i], minV, maxV, gy + gh, gy);
    vertex(x, y);
  }
  endShape();

  fill(20, 100, 200);
  noStroke();
  for (let i = 0; i < values.length; i++) {
    let x = gx + map(i, 0, values.length - 1, 0, gw);
    let y = map(values[i], minV, maxV, gy + gh, gy);
    circle(x, y, 4);
  }

  fill(60);

  let step = 1;
  let n = values.length;
  let availablePer = n > 1 ? gw / (n - 1) : gw;

  let chosenSize = 16;
  let minSize = 6;
  let fits = false;
  for (let s = chosenSize; s >= minSize; s--) {
    textSize(s);
    let ok = true;
    for (let i = 0; i < n; i += step) {
      let lbl = labels[i] ? labels[i] : String(i);
      if (textWidth(lbl) > availablePer * 0.95) { ok = false; break; }
    }
    if (ok) { chosenSize = s; fits = true; break; }
  }

  let rotateLabels = false;
  let rotateAngle = -PI / 3; 
  if (!fits) {
    for (let s = chosenSize; s >= minSize; s--) {
      textSize(s);
      let ok = true;
      let projFactor = Math.cos(Math.abs(rotateAngle)); 
      for (let i = 0; i < n; i += step) {
        let lbl = labels[i] ? labels[i] : String(i);
        if (textWidth(lbl) * projFactor > availablePer * 0.95) { ok = false; break; }
      }
      if (ok) { chosenSize = s; rotateLabels = true; break; }
    }

    if (!rotateLabels) {
      chosenSize = minSize;
      rotateLabels = true;
    }
  }

  textSize(chosenSize);

  for (let i = 0; i < n; i += step) {
    let x = gx + map(i, 0, n - 1, 0, gw);
    let lbl = labels[i] ? labels[i] : String(i);

    if (!rotateLabels) {
      textAlign(CENTER, TOP);
      text(lbl, x, gy + gh + 6);
    } else {
      push();
      translate(x, gy + gh + 6);
      rotate(rotateAngle);
      textAlign(LEFT, TOP);
      text(lbl, 0, 0);
      pop();
    }
  }
}
