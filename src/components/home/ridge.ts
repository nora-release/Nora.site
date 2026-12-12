import { type Brush, fill, gradient, stroke } from "./paint";

// Coordinates in the painting, from the sky down to the foot of the ridge.
// The camera shows a 960 × 540 window at 16:9. Leave room on either side
// for wide windows, without changing the proportions of the climbers.
export const width = 1280;
export const height = 1558;
export const horizon = 540;
const margin = (width - 960) / 2;

// The cold face of the ridge and the shelves of blue ice below the cornice.
function shade(ctx: Brush) {
  const face = new Path2D(`M-240 1600L-30 1350 Q-9 1213 36 1162 L86 1114
    Q115 1029 120 986 L145 957 Q202 908 228 823 L277 748 282 715
    Q347 639 360 581 L367 543 388 521 403 469 435 448 615 508
    L784 802 898 1690Z`);
  ctx.fillStyle = gradient(ctx, 310, 522, 565, 560, "#1d79bc", "#2175b5", "#3885c6");
  ctx.fill(face);
  ctx.save();
  ctx.clip(face);
  fill(ctx, gradient(ctx, 374, 516, 500, 454, "#1b75b2", "#75a9d6", "#bad6ef"),
    "M398 454L441 422 526 532 550 646 466 567 409 535 393 512Z");
  fill(ctx, "#1265a899", "M235 843Q321 744 398 569L458 629 382 706 364 756Z");
  fill(ctx, "#2469a5", "M111 1058Q187 922 309 820L248 904 200 1004 100 1143Z");
  fill(ctx, gradient(ctx, 505, 659, 660, 766, "#5796cf", "#98bddc", "#357fbd"),
    "M468 546Q506 585 563 579L684 740 514 882 553 820 497 776Q548 729 509 650Z");
  fill(ctx, "#236dad", "M324 1055Q473 890 498 808L562 876 425 964Z");
  fill(ctx, gradient(ctx, 514, 800, 636, 882, "#3277b4", "#5b98d3", "#98b8df"),
    "M532 757L692 761 625 984 389 1057Q471 988 513 919L565 885 527 852 572 805Z");
  fill(ctx, "#2677b6", "M125 1260L423 1045 348 1125 288 1155Z");
  fill(ctx, gradient(ctx, 288, 1292, 445, 1258, "#2472b4", "#5b9ed8", "#85afd4"),
    "M284 1181L363 1147 528 1343 537 1505 300 1613 348 1473 305 1392 331 1340Z");
  fill(ctx, "#176aab", "M-68 1640L207 1321 312 1225 250 1332 201 1490 117 1608Z");
  fill(ctx, "#206caa90", "M12 1600L296 1276 305 1385 274 1428 329 1490 262 1600Z");

  // Wind scours narrow flutes through the broad shadow.
  fill(ctx, "#4997d6aa", "M-72 1564L124 1292Q199 1192 361 1158L222 1229Z");
  fill(ctx, "#599fdd88", "M42 1474L210 1252 365 1176 192 1290Z");
  fill(ctx, "#559dd999", "M66 1380Q258 1176 333 974L414 904 333 1055Z");
  fill(ctx, "#388dcc88", "M-40 1314L186 990 336 799 227 1005Z");
  fill(ctx, "#0d5d99aa", "M204 1228L416 1030 359 1110 394 1109Z");
  ctx.restore();
}

function snow(ctx: Brush) {
  const ridge = new Path2D(`M423 450L438 438 459 431 468 413 482 419 507 426
    L527 415 525 406 544 403 566 420 592 451 605 487 633 497
    Q687 535 695 590 L727 633 759 664 780 700 813 723 842 762
    L862 824 902 872Q955 905 1014 1031L1210 1408 1210 1600
    H368L454 1515 499 1463 504 1400 464 1360 409 1328 396 1249 379 1206
    L336 1168 413 1153 462 1111 514 1092 426 1043 534 997 589 960
    L613 910 627 846 615 801 590 764 574 752 629 724 609 688
    L588 678 598 645 537 608 516 571 468 542 473 504 460 481Z`);
  ctx.fillStyle = gradient(ctx, 480, 650, 655, 610, "#c3c7d9", "#eee0dd", "#fff9ed");
  ctx.fill(ridge);
  ctx.save();
  ctx.clip(ridge);

  // The two knife edges of the summit meet at the sunlit lip.
  fill(ctx, gradient(ctx, 452, 438, 567, 508, "#b3b7d1", "#e6d6d5", "#fff9ef"),
    "M400 443L470 414 513 455 569 557 630 631 464 568Z");
  fill(ctx, "#fffdf3", "M471 414L516 427 548 478 637 596 563 531 522 465Z");
  fill(ctx, gradient(ctx, 562, 462, 611, 440, "#d6c6cf", "#fffff6", "#fff7e7"),
    "M522 397L615 434 720 593 655 532 589 494Z");
  fill(ctx, "#91b0cf80", "M428 445L478 431 536 467 518 461 466 447Z");
  fill(ctx, "#849fc966", "M470 451L508 463 541 487 497 465Z");
  fill(ctx, "#d4bfd288", "M475 475L518 496 553 537 538 536Z");
  fill(ctx, "#fefbf2", "M462 452L486 463 528 489 551 528 481 466Z");
  fill(ctx, "#c9b8cd99", "M551 424L577 443 593 483 653 514 616 501 578 485Z");
  fill(ctx, "#c7bacb88", "M596 513Q619 536 673 549L708 609 670 562Z");

  // Alternating ridges and hollows on the east face.
  fill(ctx, gradient(ctx, 599, 658, 703, 720, "#b6bfd9", "#e6d7d7", "#fffefa"),
    "M567 644L638 623 696 671 730 745 612 752Z");
  fill(ctx, "#ead7d888", "M657 558L741 654 833 763 740 683Z");
  fill(ctx, gradient(ctx, 585, 800, 757, 816, "#b1bfd6", "#fff2e4", "#fffdf2"),
    "M560 716L646 741 733 771 825 919 562 934Z");
  fill(ctx, gradient(ctx, 778, 922, 911, 845, "#e6d9d6", "#fffdfa", "#d4c5d2"),
    "M719 782L852 801 978 934 979 1122 808 982Z");
  fill(ctx, gradient(ctx, 629, 958, 677, 1048, "#b5bfdb", "#fff8eb", "#f9e6df"),
    "M411 1047L517 981 675 914 941 1023 1131 1332 872 1152 664 1021 523 1103Z");
  fill(ctx, "#c2acc494", "M638 975L814 996 944 1177 850 1098 734 1055Z");
  fill(ctx, gradient(ctx, 795, 1143, 908, 1115, "#fffcf3", "#cbbed0", "#f5e0da"),
    "M749 980Q862 1047 995 1074L1201 1548 933 1364 824 1160Z");
  fill(ctx, gradient(ctx, 403, 1357, 555, 1264, "#c1b5cd", "#f4dfdf", "#fffef4"),
    "M294 1198L437 1113 546 1130 715 1380 880 1594H319Z");

  // A deep fold splits the lower snowfield into two planes.
  fill(ctx, gradient(ctx, 543, 996, 605, 1095, "#aab3ce", "#4286bf", "#78a9d4"),
    `M428 1044L541 1007 588 993Q622 1028 595 1071L581 1166
     Q602 1200 694 1230L779 1284 916 1490 829 1466 742 1378
     L616 1318 540 1231 494 1163 527 1100Z`);
  fill(ctx, "#377ab8", "M463 1047L548 1024 519 1055 552 1092 482 1066Z");
  fill(ctx, "#e2cbd6", "M427 1042L604 972 561 1002 496 1021Z");
  fill(ctx, "#dbc4d2", "M433 1044L540 1082 519 1098Z");
  fill(ctx, gradient(ctx, 459, 1112, 526, 1186, "#afadc7", "#f3d9dc", "#fff8e6"),
    "M402 1146L478 1104 539 1085 515 1173 566 1261 471 1177Z");
  fill(ctx, "#5594ce99", "M524 1194L646 1299 757 1350 866 1468 776 1412 619 1327Z");
  fill(ctx, "#a8b2d077", "M685 1229L767 1260 802 1328 956 1471 799 1365Z");
  fill(ctx, "#fffdf3", "M653 1209Q775 1232 809 1312L875 1410 753 1278Z");
  fill(ctx, "#f1dddf", "M828 1212L867 1293 922 1371 866 1328Z");
  fill(ctx, "#e3cdd4", "M331 1162L402 1190 458 1378 344 1322Z");
  fill(ctx, "#fffefa", "M394 1190L481 1289 508 1380 417 1315Z");
  ctx.restore();
}

function tracks(ctx: Brush) {
  // Bootprints, their shaded edges and the long shadows cast downhill.
  const path = `M564 419Q570 455 541 484T547 554Q628 580 632 633
    C655 680 690 660 708 718L727 794Q655 895 568 964
    C534 1002 625 1018 555 1117Q521 1182 556 1246L586 1394Q517 1485 440 1566`;
  stroke(ctx, "#b2aec870", 4, path);
  ctx.setLineDash([2, 6]);
  stroke(ctx, "#839fc3af", 3, path);
  ctx.setLineDash([]);
  const shadows = [
    "M548 556L474 596",
    "M631 634L514 678",
    "M729 798Q681 849 588 885",
    "M587 1392Q542 1431 441 1475",
  ];
  shadows.forEach((line, i) => {
    stroke(ctx, "#729fd1ad", 14 + i * 2, line);
    stroke(ctx, "#3376ae", 6 + i * 2, line);
  });
  const trench = "M631 636Q665 652 692 691L725 798Q689 875 602 930L541 990 M586 1395Q555 1494 447 1567";
  stroke(ctx, "#93b2d3cc", 16, trench);
  stroke(ctx, "#498cc4", 7, trench);
  ctx.setLineDash([5, 5]);
  stroke(ctx, "#235f9c", 6, trench);
  ctx.setLineDash([]);
}

// Local origin is the planted boot. A hood, pack, jacket, gloves, two
// differently bent legs and poles stay legible even at the top of the ridge.
function climber(ctx: Brush, x: number, y: number, size: number, jacket: string, facing: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * size, size);
  const ink = "#171737";
  stroke(ctx, ink, 1.6, "M-28 -50L-22 -1 M24 -57L30 -4");
  stroke(ctx, "#391d40", 10, "M-7 -36L-12 -23 -10 -10 M6 -35L3 -18 5 -3");
  stroke(ctx, ink, 6, "M-15 -10L-8 -11 M2 -3L10 -4");
  stroke(ctx, jacket, 9, "M-9 -70L-19 -54 -28 -48 M12 -71L20 -61 23 -50");
  stroke(ctx, ink, 7, "M-27 -50L-29 -46 M22 -51L25 -50");
  fill(ctx, jacket, "M-14 -76L-4 -83 9 -82 18 -71 15 -54 18 -36 6 -30 -12 -36 -18 -54Z");
  fill(ctx, "#243258", "M-15 -72Q-9 -81 5 -74L11 -49 6 -37 -11 -39 -17 -59Z");
  stroke(ctx, ink, 5, "M-14 -56L7 -57 M-12 -45L8 -46");
  fill(ctx, "#461d35", "M-10 -89Q-10 -103 3 -100L9 -91 6 -80 -7 -79Z");
  fill(ctx, jacket, "M-7 -97L-2 -101 5 -98 9 -90 3 -84Z");
  stroke(ctx, "#f5b776", 3, "M1 -97L4 -94 M12 -78L16 -69");
  ctx.restore();
}

export function paintRidge() {
  const paper = document.createElement("canvas");
  paper.width = width;
  paper.height = height;
  const ctx = paper.getContext("2d", { willReadFrequently: true })!;
  ctx.translate(margin, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = gradient(ctx, 0, 505, 0, 1260, "#4092cb", "#61a2d5", "#92b9dd", "#cebfd0");
  ctx.fillRect(-margin, 0, width, height);
  const mist = ctx.createRadialGradient(557, 468, 0, 557, 468, 220);
  mist.addColorStop(0, "#8fb9df38");
  mist.addColorStop(1, "#8fb9df00");
  ctx.fillStyle = mist;
  ctx.fillRect(310, 220, 500, 500);
  shade(ctx);
  snow(ctx);
  tracks(ctx);
  climber(ctx, 584, 1396, 0.73, "#9f1932", 1);
  climber(ctx, 727, 798, 0.54, "#402441", 1);
  climber(ctx, 631, 634, 0.44, "#b81735", -1);
  climber(ctx, 546, 557, 0.37, "#bc3041", 1);
  ctx.globalAlpha = 0.82;
  climber(ctx, 565, 420, 0.32, "#ff752e", -1);
  // Spindrift blows off the sunlit lip of the cornice.
  for (let i = 0; i < 260; i++) {
    const length = 9 + (i * 17) % 61;
    const x = 476 - length * (0.45 + 0.45 * Math.cos(i * 4.3));
    const y = 424 - length * (0.37 + 0.34 * Math.sin(i * 7.5));
    ctx.globalAlpha = (1 - length / 82) * 0.5;
    ctx.fillStyle = "#ebf3fc";
    ctx.fillRect(x, y, 1.8, 1.4);
  }
  return ctx.getImageData(0, 0, width, height).data;
}
