import * as T from "three";
import fs from "node:fs";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const cfg = { nation: 0, uniform: 0 },
  cube = new T.BoxGeometry(),
  pipe = new T.CylinderGeometry(0.5, 0.5, 1, 22),
  scene = new T.Scene(),
  metal = 0x554640,
  rust = 0x815446,
  dark = 0x393839,
  white = 0xffffff,
  half = Math.PI / 2;
const ball = new T.SphereGeometry(0.5, 12, 8),
  black = 0x171b1d,
  olive = 0x586044,
  blue = 0x425668;
function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function piece(parent, x, y, z, w, h, d, c, g = cube, rx = 0, ry = 0, rz = 0) {
  let o = new T.Mesh(g, new T.MeshLambertMaterial({ color: c }));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(rx, ry, rz);
  parent.add(o);
  return o;
}
const flatMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.79,
  metalness: 0.12,
});
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const V = T.Vector3,
  rb = new RoundedBoxGeometry(1, 1, 1, 1, 0.135),
  sph = new T.SphereGeometry(0.5, 20, 14),
  halfpi = Math.PI / 2;
function bake(obj) {
  let gs = [];
  for (let o of [...obj.children])
    if (o.isMesh) {
      o.updateMatrix();
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrix);
      let p = g.attributes.position,
        n = g.attributes.normal,
        a = new Float32Array(p.count * 3),
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        o.material.color.toArray(a, i * 3);
        let x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          nx = Math.abs(n.getX(i)),
          ny = Math.abs(n.getY(i)),
          nz = Math.abs(n.getZ(i));
        uv.setXY(i, nx > nz ? z : x, ny > 0.72 ? (nx > nz ? x : z) : y);
      }
      g.setAttribute("color", new T.BufferAttribute(a, 3));
      gs.push(g);
      obj.remove(o);
    }
  obj.add(new T.Mesh(mergeVertices(mergeGeometries(gs)), flatMat));
  return obj;
}
function loft(parent, rows, col, ns = 20, square = 1, fold = 0.004) {
  let pts = [],
    index = [];
  rows.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i < ns; i++) {
      let a = (i * 2 * Math.PI) / ns,
        shape = (x) => Math.sign(x) * Math.pow(Math.abs(x), square),
        wrinkle = fold * Math.sin(i * 1.5 + j * 3.5);
      pts.push(
        shape(Math.sin(a)) * (w + wrinkle),
        y,
        z + shape(Math.cos(a)) * (d + wrinkle),
      );
      if (j) {
        let ia = j * ns + i,
          ib = j * ns + ((i + 1) % ns);
        index.push(ia - ns, ib - ns, ia, ia, ib - ns, ib);
      }
    }
  });
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(new Float32Array((pts.length / 3) * 2), 2),
  );
  g.setIndex(index);
  g.computeVertexNormals();
  piece(parent, 0, 0, 0, 1, 1, 1, col, g);
}
function rod(o, a, b, d, c) {
  let f = new V(...a),
    t = new V(...b),
    p = f.clone().lerp(t, 0.5);
  let m = piece(o, ...p.toArray(), d, t.distanceTo(f), d, c, pipe);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), t.sub(f).normalize());
}
function soldier(parent, team) {
  let root = group(parent),
    body = group(root, 0, 1, 0),
    visor = group(body, 0, 0.708, 0.139),
    c = team ? blue : olive,
    v = team ? 0x424c50 : 0x656345,
    k = 0x302f27,
    skin = 0xa77654;
  let B = (...a) => piece(body, ...a);
  loft(
    body,
    [
      [-0.16, 0.01, 0.01],
      [-0.095, 0.16, 0.13],
      [0, 0.18, 0.131],
      [0.08, 0.173, 0.121],
      [0.23, 0.205, 0.139],
      [0.37, 0.218, 0.148],
      [0.46, 0.201, 0.118],
      [0.53, 0.096, 0.089],
      [0.55, 0.064, 0.065],
    ],
    c,
    24,
    0.82,
  );
  loft(
    body,
    [
      [0.025, 0.12, 0.11],
      [0.06, 0.192, 0.151],
      [0.3, 0.197, 0.163],
      [0.41, 0.156, 0.14],
      [0.46, 0.119, 0.123],
      [0.46, 0.001, 0.001],
    ],
    v,
    20,
    0.45,
  );
  B(0, 0.23, -0.191, 0.343, 0.416, 0.174, c, rb);
  B(0, 0.222, -0.29, 0.285, 0.26, 0.072, v, rb);
  B(0, 0.012, 0, 0.389, 0.075, 0.307, k, rb);
  B(0, 0.01, 0.156, 0.077, 0.055, 0.019, metal, rb);
  for (let j = 0; j < 6; j++) {
    B(0, 0.085 + j * 0.05, 0.16, 0.306, 0.022, 0.012, k);
    B(0, 0.11 + j * 0.051, -0.326, 0.234, 0.022, 0.01, k);
  }
  for (let i = -1; i <= 1; i++) {
    B(i * 0.101, 0.159, 0.187, 0.094, 0.171, 0.072, v, rb);
    B(i * 0.101, 0.204, 0.223, 0.087, 0.066, 0.019, k, rb);
    B(i * 0.101, 0.185, 0.236, 0.031, 0.027, 0.008, 0x928566, rb);
  }
  B(0, 0.36, 0.177, 0.127, 0.051, 0.01, 0x262824);
  for (let i = 0; i < 8; i++)
    B(
      -0.047 + i * 0.013,
      0.36,
      0.184,
      0.006,
      0.021 - 0.008 * (i % 3),
      0.002,
      0xab9b76,
    );
  loft(
    body,
    [
      [0.38, 0.08, 0.09],
      [0.525, 0.08, 0.089],
      [0.568, 0.081, 0.096, 0.02],
      [0.596, 0.084, 0.099, 0.03],
      [0.635, 0.089, 0.105, 0.027],
      [0.695, 0.093, 0.114, 0.012],
      [0.761, 0.099, 0.106, 0],
      [0.812, 0.068, 0.084],
      [0.836, 0.004, 0.006],
    ],
    0x272826,
    24,
    0.81,
    0.002,
  );
  B(0, 0.699, 0.112, 0.161, 0.053, 0.037, skin, sph);
  B(0, 0.68, 0.129, 0.034, 0.048, 0.034, skin, sph);
  B(0, 0.646, 0.127, 0.096, 0.057, 0.035, 0x31342e, sph);
  loft(
    body,
    [
      [0.733, 0.129, 0.149],
      [0.744, 0.132, 0.151],
      [0.793, 0.126, 0.143],
      [0.842, 0.103, 0.123],
      [0.866, 0.073, 0.088],
      [0.877, 0.002, 0.002],
    ],
    c,
    32,
    0.91,
    0.001,
  );
  B(0, 0.752, 0.051, 0.255, 0.022, 0.225, k, rb);
  B(0, 0.788, 0.145, 0.061, 0.058, 0.022, k, rb);
  B(0, 0.797, 0.161, 0.035, 0.034, 0.01, 0x76694c);
  B(0.21, 0.575, -0.206, 0.009, 0.5, 0.009, k, pipe, 0, 0, -0.08);
  piece(visor, 0, 0, 0.015, 0.205, 0.081, 0.072, black, rb);
  for (let s of [-1, 1]) {
    B(s * 0.042, 0.702, 0.129, 0.032, 0.011, 0.006, 0xe4d8c4, sph);
    B(s * 0.043, 0.702, 0.133, 0.011, 0.012, 0.004, 0x271e18, sph);
    B(s * 0.04, 0.719, 0.132, 0.058, 0.009, 0.005, k, rb, 0, 0, s * 0.1);
    B(s * 0.108, 0.682, 0, 0.065, 0.119, 0.095, k, sph);
    B(s * 0.131, 0.685, 0, 0.034, 0.087, 0.077, v, rb);
    B(s * 0.121, 0.775, 0, 0.024, 0.038, 0.142, k, rb);
    B(s * 0.123, 0.775, 0.015, 0.028, 0.018, 0.081, 0x867655);
    rod(body, [s * 0.129, 0.738, 0.032], [s * 0.088, 0.593, 0.066], 0.017, k);
    piece(
      visor,
      s * 0.05,
      0,
      0.055,
      0.086,
      0.049,
      0.022,
      0x273945,
      rb,
      0,
      s * 0.18,
    );
    B(s * 0.133, 0.418, 0.128, 0.064, 0.163, 0.052, v, rb, 0, 0, -s * 0.2);
    B(s * 0.133, 0.414, 0.158, 0.047, 0.059, 0.017, k, rb);
    B(s * 0.199, 0.012, 0.023, 0.083, 0.149, 0.163, v, rb);
    let arm = group(body, s * 0.217, 0.416, 0),
      leg = group(root, s * 0.106, 0.94, 0),
      shin = group(leg, 0, -0.42, 0);
    loft(
      arm,
      [
        [-0.335, 0.041, 0.04],
        [-0.305, 0.068, 0.074],
        [-0.28, 0.071, 0.083],
        [-0.25, 0.065, 0.072],
        [-0.226, 0.083, 0.086],
        [-0.193, 0.075, 0.072],
        [-0.13, 0.084, 0.088],
        [-0.063, 0.094, 0.104],
        [0, 0.086, 0.088],
        [0.048, 0.045, 0.06],
        [0.062, 0.006, 0.01],
      ],
      c,
      16,
      0.9,
    );
    piece(arm, s * 0.08, -0.107, 0, 0.019, 0.141, 0.12, v, rb);
    piece(
      arm,
      s * 0.091,
      -0.081,
      0,
      0.009,
      0.04,
      0.073,
      team ? 0x619dbe : 0xe7a651,
    );
    let fore = group(arm, 0, -0.297, 0);
    fore.rotation.x = -0.64;
    loft(
      fore,
      [
        [-0.267, 0.043, 0.045],
        [-0.235, 0.05, 0.054],
        [-0.212, 0.058, 0.061],
        [-0.17, 0.053, 0.059],
        [-0.125, 0.069, 0.073],
        [-0.082, 0.065, 0.078],
        [-0.052, 0.07, 0.075],
        [-0.017, 0.062, 0.064],
        [0.017, 0.05, 0.05],
        [0.04, 0.007, 0.01],
      ],
      c,
      16,
    );
    piece(fore, 0, -0.236, 0, 0.109, 0.042, 0.125, k, rb);
    piece(fore, 0, -0.296, 0.015, 0.078, 0.11, 0.11, k, sph);
    for (let q = 0; q < 4; q++)
      piece(
        fore,
        0,
        -0.35,
        0.047 - 0.022 * q,
        0.028,
        0.075,
        0.022,
        k,
        ball,
        0,
        0,
        -s * 0.3,
      );
    piece(fore, -s * 0.028, -0.306, 0.063, 0.035, 0.082, 0.041, v, ball, -0.34);
    loft(
      leg,
      [
        [-0.46, 0.072, 0.084],
        [-0.41, 0.08, 0.088],
        [-0.36, 0.093, 0.098],
        [-0.316, 0.078, 0.092],
        [-0.273, 0.103, 0.11],
        [-0.226, 0.098, 0.112],
        [-0.16, 0.104, 0.126],
        [-0.065, 0.105, 0.124],
        [0.03, 0.099, 0.106],
        [0.07, 0.043, 0.066],
      ],
      c,
      16,
    );
    piece(leg, s * 0.101, -0.198, 0.001, 0.05, 0.189, 0.147, v, rb);
    piece(leg, s * 0.127, -0.146, 0.001, 0.018, 0.043, 0.152, k, rb);
    piece(leg, 0, -0.405, 0.078, 0.146, 0.18, 0.089, k, rb);
    piece(leg, 0, -0.398, 0.118, 0.109, 0.113, 0.026, v, rb);
    loft(
      shin,
      [
        [-0.31, 0.069, 0.078],
        [-0.26, 0.077, 0.089],
        [-0.22, 0.068, 0.074],
        [-0.179, 0.089, 0.103],
        [-0.137, 0.083, 0.094],
        [-0.095, 0.087, 0.09],
        [-0.052, 0.077, 0.084],
        [0, 0.076, 0.08],
        [0.041, 0.065, 0.064],
      ],
      c,
      16,
    );
    piece(shin, 0, -0.344, 0, 0.148, 0.203, 0.165, k, rb);
    piece(shin, 0, -0.43, 0.054, 0.16, 0.117, 0.298, k, rb);
    piece(shin, 0, -0.488, 0.054, 0.167, 0.039, 0.309, black, rb);
    for (let j = 0; j < 6; j++)
      piece(
        shin,
        0,
        -0.293 - j * 0.019,
        0.083,
        0.092,
        0.008,
        0.015,
        0x827863,
        cube,
        0,
        0,
        ((j % 2) - 0.5) * 0.24,
      );
    bake(shin);
    bake(leg);
    bake(fore);
    bake(arm);
  }
  bake(visor);
  bake(body);
  return { root };
}
function cargo(truck, team) {
  let v = group(scene),
    c = team ? 0x536065 : 0x6a674d,
    d = 0x282c26,
    g = 0x29353a,
    sheet = team ? 0x74776c : 0x857c5d;
  let B = (...a) => piece(v, ...a);
  B(0, 0.81, 0, 2.45, 0.366, 6.87, d);
  B(0, 1.16, -1, 2.791, 0.619, 4.32, c);
  B(0, 2.006, -1.05, 2.79, 1.53, 4.28, sheet, rb);
  B(0, 1.62, 2.01, 2.65, 1.38, 1.8, c, rb);
  B(0, 2.18, 1.853, 2.64, 1, 1.546, c, rb);
  B(0, 2.1, 2.62, 2.445, 0.72, 0.107, g, cube, -0.159);
  B(0, 2.09, 2.69, 0.065, 0.703, 0.072, c, cube, -0.159);
  B(0, 2.65, 1.95, 2.74, 0.142, 1.74, c, rb);
  B(0, 1.38, 3.026, 1.93, 0.768, 1.12, c, rb);
  B(0, 1.27, 3.614, 1.33, 0.732, 0.055, d);
  for (let i = 0; i < 11; i++)
    B(0, 0.977 + i * 0.058, 3.65, 1.27, 0.026, 0.063, steelColor());
  function steelColor() {
    return 0x595950;
  }
  B(0, 0.725, 3.722, 2.94, 0.293, 0.227, 0x343930);
  for (let s of [-1, 1]) {
    B(s * 1.334, 2.135, 1.925, 0.039, 0.678, 1.185, g);
    B(s * 1.361, 1.642, 1.59, 0.051, 0.061, 0.25, black);
    B(s * 1.52, 2.13, 2.511, 0.128, 0.44, 0.218, d, rb);
    rod(v, [s * 1.238, 2.249, 2.48], [s * 1.53, 2.35, 2.51], 0.04, d);
    B(s * 1.16, 1.189, 3.36, 0.77, 0.473, 0.289, c);
    B(s * 1.151, 1.173, 3.542, 0.34, 0.123, 0.34, 0xbbb599, pipe, halfpi);
    B(s * 1.397, 1.2, 3.528, 0.129, 0.096, 0.13, 0xb5732b, pipe, halfpi);
    B(s * 1.202, 1.35, 2.654, 0.782, 0.127, 1.735, c);
    B(s * 1.341, 0.863, 1.351, 0.566, 0.13, 1.024, d);
    for (let j = 0; j < 7; j++) {
      let z = -3.06 + j * 0.65;
      B(s * 1.403, 1.32, z, 0.061, 0.642, 0.061, d);
      B(s * 1.399, 1.998, z, 0.041, 0.956, 0.057, 0x4c4b3b);
      B(s * 0.698, 2.765, z, 1.41, 0.034, 0.066, 0x4c4b3b);
    }
    for (let z of [-2.35, -0.865, 2.58]) {
      let x = s * 1.2;
      B(x, 0.603, z, 1.192, 0.57, 1.192, black, pipe, 0, 0, halfpi);
      B(x + s * 0.268, 0.604, z, 0.743, 0.104, 0.743, c, pipe, 0, 0, halfpi);
      B(x + s * 0.325, 0.604, z, 0.424, 0.107, 0.424, d, pipe, 0, 0, halfpi);
      for (let j = 0; j < 21; j++) {
        let a = (j * 6.283) / 21;
        B(
          x,
          0.605 + 0.57 * Math.cos(a),
          z + 0.57 * Math.sin(a),
          0.597,
          0.101,
          0.117,
          0x24231e,
          cube,
          a,
          0,
          0.026,
        );
      }
    }
  }
  return bake(v);
}
function vehicle(truck, team) {
  if (truck) return cargo(true, team);
  let v = group(scene),
    c = team ? 0x596563 : 0x736f4d,
    v2 = team ? 0x3d4849 : 0x484a34,
    rubber = 0x252621,
    steel = 0x555248;
  function B(...a) {
    return piece(v, ...a);
  }
  function slab(points, y, h, k, col) {
    let shape = new T.Shape();
    points.forEach(([x, z], i) =>
      i ? shape.lineTo(x, -z) : shape.moveTo(x, -z),
    );
    shape.closePath();
    let g = new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelThickness: 0.036,
      bevelSize: 0.036,
      bevelSegments: 1,
    });
    let p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let q = 1 - (k * p.getZ(i)) / h;
      p.setXY(i, p.getX(i) * q, p.getY(i) * q);
    }
    g.computeVertexNormals();
    let o = B(0, y, 0, 1, 1, 1, col, g, -halfpi);
  }
  slab(
    [
      [-1.4, -3.41],
      [1.4, -3.41],
      [1.4, 2.94],
      [1.22, 3.56],
      [-1.22, 3.56],
      [-1.4, 2.94],
    ],
    0.48,
    0.61,
    -0.04,
    v2,
  );
  slab(
    [
      [-1.81, -3.51],
      [1.81, -3.51],
      [1.81, 2.69],
      [1.4, 3.51],
      [-1.4, 3.51],
      [-1.81, 2.69],
    ],
    1.09,
    0.39,
    0.14,
    c,
  );
  slab(
    [
      [-1.32, -2.14],
      [1.32, -2.14],
      [1.58, -1.49],
      [1.49, 0.48],
      [0.59, 1.65],
      [-0.59, 1.65],
      [-1.49, 0.48],
      [-1.58, -1.49],
    ],
    1.51,
    0.78,
    0.19,
    c,
  );
  B(0, 1.94, 1.33, 0.85, 0.59, 0.87, v2, rb);
  for (let [z, len, d, col] of [
    [3.75, 4.79, 0.174, c],
    [2.02, 1.16, 0.31, v2],
    [4.14, 0.62, 0.241, v2],
    [6.14, 0.36, 0.212, steel],
  ])
    B(0, 1.98, z, d, len, d, col, pipe, halfpi);
  for (let j = 0; j < 13; j++)
    B(0, 1.98, 2.49 + j * 0.277, 0.202, 0.036, 0.202, steel, pipe, halfpi);
  for (let s of [-1, 1]) {
    let x = 1.534 * s;
    for (let i = 0; i < 8; i++) {
      let h = group(v, x, i === 0 || i === 7 ? 0.79 : 0.535, -2.98 + i * 0.85);
      h.name = "hub" + (s + 1) + "_" + i;
      for (let [dx, r, w, col] of [
        [0, 0.97, 0.63, rubber],
        [0.29, 0.82, 0.108, v2],
        [0.37, 0.49, 0.114, c],
        [0.432, 0.21, 0.055, steel],
      ])
        piece(h, s * dx, 0, 0, r, w, r, col, pipe, 0, 0, halfpi);
      for (let j = 0; j < 8; j++)
        piece(
          h,
          s * 0.43,
          Math.cos(j * 0.785) * 0.181,
          Math.sin(j * 0.785) * 0.181,
          0.046,
          0.059,
          0.059,
          steel,
        );
      bake(h);
    }
    let track = group(v, x, 0, 0);
    track.name = "belt" + (s + 1);
    for (let i = 0; i < 32; i++) {
      let z = i * 0.193 - 3,
        h = 0.062 + Math.max(0, Math.abs(z) - 2.25) * 0.46;
      piece(
        track,
        0,
        h,
        z,
        0.744,
        0.115,
        0.187,
        steel,
        cube,
        -Math.sign(z) * (h > 0.07 ? 0.46 : 0),
      );
      piece(track, 0, h - 0.047, z, 0.563, 0.066, 0.123, rubber);
      piece(track, 0.374 * s, h, z, 0.075, 0.106, 0.074, v2);
    }
    for (let k of [-1, 1])
      for (let j = 0; j < 11; j++) {
        let a = -1.45 + j * 0.29;
        piece(
          track,
          0,
          0.837 + 0.49 * Math.sin(a),
          k * (2.97 + 0.5 * Math.cos(a)),
          0.79,
          0.128,
          0.142,
          steel,
          cube,
          k * a,
        );
      }
    bake(track);
    for (let i = 0; i < 7; i++) {
      let z = -2.79 + i * 0.887;
      B(
        s * 1.824,
        1.18,
        z,
        0.186,
        0.483,
        0.854,
        i % 2 ? c : v2,
        cube,
        0,
        0,
        s * 0.119,
      );
      B(s * 1.93, 1.34, z, 0.023, 0.03, 0.78, steel);
      B(s * 1.56, 1.46, z, 0.71, 0.103, 0.877, c);
      for (let y of [1.04, 1.32])
        for (let k of [-1, 1])
          B(s * 1.933, y, z + k * 0.33, 0.046, 0.044, 0.044, steel);
    }
    B(s * 0.62, 2.34, -0.34, 0.79, 0.124, 0.79, v2, pipe);
    B(s * 0.62, 2.42, -0.34, 0.69, 0.061, 0.69, c, pipe);
    for (let j = 0; j < 5; j++) {
      B(
        s * 1.38,
        1.89,
        -1.47 + j * 0.35,
        0.34,
        0.62,
        0.329,
        v2,
        cube,
        0,
        0,
        s * 0.25,
      );
      B(s * 1.544, 1.95, -1.47 + j * 0.35, 0.061, 0.056, 0.06, metal);
    }
    for (let j = 0; j < 4; j++)
      B(
        s * 0.951,
        2.23,
        0.48 + j * 0.138,
        0.118,
        0.38,
        0.118,
        black,
        pipe,
        0.67,
        0,
        -s * 0.32,
      );
    for (let j = 0; j < 12; j++)
      B(s * 0.91, 1.51, -3.09 + j * 0.083, 1.079, 0.054, 0.046, black);
    B(s * 1.126, 1.48, 2.46, 0.321, 0.2, 0.249, v2);
    B(s * 1.126, 1.49, 2.6, 0.158, 0.065, 0.158, 0xffdfa8, pipe, halfpi);
    rod(v, [s * 1.01, 2.21, -1.579], [s * 1.082, 3.82, -1.81], 0.018, rubber);
    rod(v, [s * 0.65, 1.48, 2.87], [s * 0.65, 1.31, 3.14], 0.079, steel);
    for (let j = 0; j < 4; j++)
      B(s * 1.11, 2.19, -1.17 + j * 0.228, 0.299, 0.14, 0.209, steel);
  }
  B(0, 2.45, -0.94, 0.51, 0.31, 0.38, v2, rb);
  B(0, 2.51, -0.73, 0.427, 0.098, 0.084, 0x162526);
  return bake(v);
}
for (let i = 0; i < 2; i++)
  for (let j = 0; j < 3; j++) {
    let a = j ? vehicle(j === 2, i) : soldier(scene, i).root;
    a.name = ["pilot", "armor", "truck"][j] + i;
    if (!j) {
      let [b, l, r] = a.children;
      b.name = "torso";
      b.children[0].name = "visor";
      b.children[1].name = "armL";
      b.children[2].name = "armR";
      l.name = "legL";
      r.name = "legR";
      l.children[0].name = "shinL";
      r.children[0].name = "shinR";
    }
  }
fs.writeFileSync(
  "models.glb",
  Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true })),
);
