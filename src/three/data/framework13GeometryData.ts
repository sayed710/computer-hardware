/**
 * Verified Official Framework Laptop 13 Engineering Geometry Data
 *
 * Sources (Creative Commons Attribution 4.0 International — Framework Computer Inc.):
 *  1. Mainboard outer PCB perimeter (233.30 x 105.83 mm, 129 vertices):
 *     Extracted directly from official DXF engineering drawing:
 *     https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf
 *  2. Mainboard fastener mounting boss coordinates:
 *     Extracted directly from official OpenSCAD reference tray:
 *     https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/OpenSCAD/tray.scad
 *  3. 78 ANSI keycap top-face coordinates (scene units, 1 unit = 100mm):
 *     Extracted directly from official Framework Laptop 13 mechanical STEP CAD:
 *     https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Framework%20Laptop%2013%20CAD.stp
 */

export interface Fw13AnsiKeycapSpec {
  label: string;
  sub: string;
  homing?: boolean;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const FW13_DXF_MAINBOARD_DIMS_MM = {
  width: 233.3,
  height: 105.83,
} as const;

export const FW13_DXF_MAINBOARD_OUTLINE_MM: ReadonlyArray<readonly [number, number]> = [[-116.65,-41.81],[-116.58,-39.16],[-114.15,-38.41],[-114.08,-27.16],[-112.72,-26.66],[-112.4,-24.13],[-108.61,-23.64],[-107.81,-22.54],[-107.81,-21.19],[-108.61,-20.09],[-112.13,-19.41],[-112.13,-13.89],[-106.95,-13.64],[-107,-4.09],[-111.7,-4.24],[-112.2,-3.74],[-112.13,-0.41],[-109.59,0.2],[-108.36,1.22],[-107.15,3.48],[-107.15,12.14],[-106.25,13.13],[-106.25,18.63],[-107.58,19.37],[-108.18,21.29],[-109.45,22.49],[-112.13,23.19],[-112.2,26.46],[-111.7,26.96],[-107,26.81],[-106.95,36.36],[-112.13,36.61],[-112.13,39.69],[-108.61,40.36],[-107.81,41.46],[-107.81,42.81],[-108.61,43.91],[-112.58,44.59],[-112.65,48.23],[-113.55,49.22],[-113.3,52.85],[-89.25,52.91],[-88.38,52.41],[-88.17,37.67],[-82.61,32.41],[-81.65,30.21],[-81.82,26],[-86.16,18.75],[-88.25,11.6],[-88.25,8.41],[-84.9,-6.07],[-75.29,-17.88],[-75.1,-19.46],[-73.91,-20.72],[-71.5,-20.38],[-57.79,-24.49],[-43.97,-22.6],[-31.86,-14.96],[-30.07,-15.05],[-28.38,-13.83],[-28.35,-10.69],[-25.54,-5.95],[-23.57,-0.81],[-22.11,-0.17],[-22.19,1.01],[-22.94,1.54],[-22.42,5.03],[-22.25,51.91],[-21.75,52.78],[-4.81,52.91],[-3.56,52.64],[-0.83,50.59],[1.25,50.14],[3.33,50.59],[6.06,52.64],[7.31,52.91],[110.1,52.85],[110.6,50.25],[114.65,50.18],[115.15,49.68],[114.63,36.56],[109.46,36.31],[109.5,26.76],[114.45,26.84],[114.7,23.34],[112.09,22.47],[109.68,19.37],[109.65,10.53],[108.75,9.53],[108.75,4.03],[110.08,3.3],[110.68,1.38],[111.95,0.18],[114.7,-0.77],[114.45,-4.22],[109.5,-4.14],[109.46,-13.69],[114.2,-13.69],[114.7,-14.19],[114.63,-18.31],[110.96,-18.99],[110.16,-20.09],[110.16,-21.44],[110.96,-22.54],[114.9,-23.03],[115.22,-26.66],[116.65,-27.41],[116.65,-49.91],[115.65,-51.65],[107.15,-51.91],[106.15,-52.91],[80.5,-52.91],[79.5,-51.91],[32.55,-51.91],[32.05,-51.41],[31.61,-48.21],[30.46,-47.38],[29.04,-47.38],[27.89,-48.21],[27.45,-51.41],[26.95,-51.91],[11.42,-51.91],[6.25,-51.01],[1.08,-51.91],[-76,-51.91],[-77,-50.91],[-108.33,-50.91],[-109.15,-50.49],[-114.22,-42.56]];

export const FW13_TRAY_SCAD_MOUNT_HOLES_MM: ReadonlyArray<readonly [number, number]> = [
  [-111.15, 41.63],
  [-111.15, -22.37],
  [110.50, 46.43],
  [111.00, -21.27],
  [28.50, -49.12],
];

export const FW13_KEYBOARD_BOUNDS = {
  minX: -1.384,
  maxX: 1.384,
  minZ: -0.857,
  maxZ: 0.193,
  topY: 0.1356,
} as const;

export const FW13_ANSI_KEYCAPS: ReadonlyArray<Fw13AnsiKeycapSpec> = [
  {
    "label": "esc",
    "sub": "",
    "minX": -1.3838,
    "maxX": -1.1562,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F1",
    "sub": "×",
    "minX": -1.1238,
    "maxX": -0.9662,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F2",
    "sub": "−",
    "minX": -0.9338,
    "maxX": -0.7762,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F3",
    "sub": "+",
    "minX": -0.7438,
    "maxX": -0.5862,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F4",
    "sub": "«",
    "minX": -0.5538,
    "maxX": -0.3962,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F5",
    "sub": "▶",
    "minX": -0.3638,
    "maxX": -0.2062,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F6",
    "sub": "»",
    "minX": -0.1738,
    "maxX": -0.0162,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F7",
    "sub": "☼",
    "minX": 0.0162,
    "maxX": 0.1738,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F8",
    "sub": "☀",
    "minX": 0.2062,
    "maxX": 0.3638,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F9",
    "sub": "▣",
    "minX": 0.3962,
    "maxX": 0.5538,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F10",
    "sub": "✈",
    "minX": 0.5862,
    "maxX": 0.7438,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F11",
    "sub": "Prt",
    "minX": 0.7762,
    "maxX": 0.9338,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "F12",
    "sub": "⚙",
    "minX": 0.9662,
    "maxX": 1.1238,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "delete",
    "sub": "",
    "minX": 1.1562,
    "maxX": 1.3838,
    "minZ": -0.8566,
    "maxZ": -0.7566
  },
  {
    "label": "`",
    "sub": "~",
    "minX": -1.3838,
    "maxX": -1.2262,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "1",
    "sub": "!",
    "minX": -1.1938,
    "maxX": -1.0362,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "2",
    "sub": "@",
    "minX": -1.0038,
    "maxX": -0.8462,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "3",
    "sub": "#",
    "minX": -0.8138,
    "maxX": -0.6562,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "4",
    "sub": "$",
    "minX": -0.6238,
    "maxX": -0.4662,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "5",
    "sub": "%",
    "minX": -0.4338,
    "maxX": -0.2762,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "6",
    "sub": "^",
    "minX": -0.2438,
    "maxX": -0.0862,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "7",
    "sub": "&",
    "minX": -0.0538,
    "maxX": 0.1038,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "8",
    "sub": "*",
    "minX": 0.1362,
    "maxX": 0.2938,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "9",
    "sub": "(",
    "minX": 0.3262,
    "maxX": 0.4838,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "0",
    "sub": ")",
    "minX": 0.5162,
    "maxX": 0.6738,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "-",
    "sub": "_",
    "minX": 0.7062,
    "maxX": 0.8638,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "=",
    "sub": "+",
    "minX": 0.8962,
    "maxX": 1.0538,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "backspace",
    "sub": "",
    "minX": 1.0862,
    "maxX": 1.3838,
    "minZ": -0.7242,
    "maxZ": -0.5666
  },
  {
    "label": "tab",
    "sub": "",
    "minX": -1.3838,
    "maxX": -1.1362,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "Q",
    "sub": "",
    "minX": -1.1038,
    "maxX": -0.9462,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "W",
    "sub": "",
    "minX": -0.9138,
    "maxX": -0.7562,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "E",
    "sub": "",
    "minX": -0.7238,
    "maxX": -0.5662,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "R",
    "sub": "",
    "minX": -0.5338,
    "maxX": -0.3762,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "T",
    "sub": "",
    "minX": -0.3438,
    "maxX": -0.1862,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "Y",
    "sub": "",
    "minX": -0.1538,
    "maxX": 0.0038,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "U",
    "sub": "",
    "minX": 0.0362,
    "maxX": 0.1938,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "I",
    "sub": "",
    "minX": 0.2262,
    "maxX": 0.3838,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "O",
    "sub": "",
    "minX": 0.4162,
    "maxX": 0.5738,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "P",
    "sub": "",
    "minX": 0.6062,
    "maxX": 0.7638,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "[",
    "sub": "{",
    "minX": 0.7962,
    "maxX": 0.9538,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "]",
    "sub": "}",
    "minX": 0.9862,
    "maxX": 1.1438,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "\\",
    "sub": "|",
    "minX": 1.1762,
    "maxX": 1.3838,
    "minZ": -0.5342,
    "maxZ": -0.3766
  },
  {
    "label": "caps lock",
    "sub": "",
    "homing": false,
    "minX": -1.3838,
    "maxX": -1.0862,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "A",
    "sub": "",
    "homing": false,
    "minX": -1.0538,
    "maxX": -0.8962,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "S",
    "sub": "",
    "homing": false,
    "minX": -0.8638,
    "maxX": -0.7062,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "D",
    "sub": "",
    "homing": false,
    "minX": -0.6738,
    "maxX": -0.5162,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "F",
    "sub": "",
    "homing": true,
    "minX": -0.4838,
    "maxX": -0.3262,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "G",
    "sub": "",
    "homing": false,
    "minX": -0.2938,
    "maxX": -0.1362,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "H",
    "sub": "",
    "homing": false,
    "minX": -0.1038,
    "maxX": 0.0538,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "J",
    "sub": "",
    "homing": true,
    "minX": 0.0862,
    "maxX": 0.2438,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "K",
    "sub": "",
    "homing": false,
    "minX": 0.2762,
    "maxX": 0.4338,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "L",
    "sub": "",
    "homing": false,
    "minX": 0.4662,
    "maxX": 0.6238,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": ";",
    "sub": ":",
    "homing": false,
    "minX": 0.6562,
    "maxX": 0.8138,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "'",
    "sub": "\"",
    "homing": false,
    "minX": 0.8462,
    "maxX": 1.0038,
    "minZ": -0.3442,
    "maxZ": -0.1866
  },
  {
    "label": "enter",
    "sub": "",
    "homing": false,
    "minX": 1.0362,
    "maxX": 1.3838,
    "minZ": -0.3716,
    "maxZ": -0.1866
  },
  {
    "label": "shift",
    "sub": "",
    "minX": -1.3838,
    "maxX": -0.9862,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "Z",
    "sub": "",
    "minX": -0.9538,
    "maxX": -0.7962,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "X",
    "sub": "",
    "minX": -0.7638,
    "maxX": -0.6062,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "C",
    "sub": "",
    "minX": -0.5738,
    "maxX": -0.4162,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "V",
    "sub": "",
    "minX": -0.3838,
    "maxX": -0.2262,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "B",
    "sub": "",
    "minX": -0.1938,
    "maxX": -0.0362,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "N",
    "sub": "",
    "minX": -0.0038,
    "maxX": 0.1538,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "M",
    "sub": "",
    "minX": 0.1862,
    "maxX": 0.3438,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": ",",
    "sub": "<",
    "minX": 0.3762,
    "maxX": 0.5338,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": ".",
    "sub": ">",
    "minX": 0.5662,
    "maxX": 0.7238,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "/",
    "sub": "?",
    "minX": 0.7562,
    "maxX": 0.9138,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "shift",
    "sub": "",
    "minX": 0.9462,
    "maxX": 1.3838,
    "minZ": -0.1542,
    "maxZ": 0.0034
  },
  {
    "label": "ctrl",
    "sub": "",
    "minX": -1.3838,
    "maxX": -1.1762,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "fn",
    "sub": "",
    "minX": -1.1438,
    "maxX": -0.9862,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "⚙",
    "sub": "",
    "minX": -0.9538,
    "maxX": -0.7962,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "alt",
    "sub": "",
    "minX": -0.7638,
    "maxX": -0.6062,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "",
    "sub": "",
    "minX": -0.5738,
    "maxX": 0.3408,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "alt",
    "sub": "",
    "minX": 0.3762,
    "maxX": 0.5338,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "ctrl",
    "sub": "",
    "minX": 0.5662,
    "maxX": 0.7238,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "◄",
    "sub": "",
    "minX": 0.7562,
    "maxX": 0.9438,
    "minZ": 0.0358,
    "maxZ": 0.1934
  },
  {
    "label": "▲",
    "sub": "",
    "minX": 0.9762,
    "maxX": 1.1638,
    "minZ": 0.0358,
    "maxZ": 0.1121
  },
  {
    "label": "▼",
    "sub": "",
    "minX": 0.9792,
    "maxX": 1.1608,
    "minZ": 0.1201,
    "maxZ": 0.1904
  },
  {
    "label": "►",
    "sub": "",
    "minX": 1.1962,
    "maxX": 1.3838,
    "minZ": 0.0358,
    "maxZ": 0.1934
  }
];
