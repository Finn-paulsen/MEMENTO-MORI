'use strict';
const V=new Uint8Array(MMHost.W*MMHost.D*MMHost.H), SEEN=new Uint8Array(MMHost.W*MMHost.D*MMHost.H), HM=new Uint8Array(MMHost.W*MMHost.D);
const idx=(x,y,z)=>(y|0)*MMHost.WD+(z<<MMHost.SB)+(x|0),voxelY=i=>Math.floor(i/MMHost.WD),voxelZ=i=>(i%MMHost.WD)>>>MMHost.SB;
