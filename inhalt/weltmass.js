'use strict';
/* ------------------------------------------------------------------ Welt */
// 1 Voxel = 25 cm. Welt: 512 x 512 m, 40 m hoch, rund 671 Mio. Voxel. W und D müssen gleiche Zweierpotenzen sein.
const SB=11,W=1<<SB,D=3072,WD=W*D,XM=W-1,H=160,SICHT=1400,CW=W>>5,CD=D>>5,CH=H>>5;
