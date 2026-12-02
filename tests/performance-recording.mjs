import assert from 'node:assert/strict';
import {summarize} from '../js/core/performance-monitor.js';
const s=summarize([{cpuMs:10,calls:20,triangles:30},{cpuMs:20,calls:40,triangles:50}],[{frames:2,durationMs:1000,fps:2,movingMs:500,movingFrames:2},{frames:0,durationMs:1000,fps:0,movingMs:0,movingFrames:0}],2000);
assert.equal(s.averageCpuMs,15);assert.equal(s.p95CpuMs,20);assert.equal(s.idleSamplePercent,50);assert.equal(s.movingFps,4);assert.equal(s.activeFps,2);assert.equal(s.averageDrawCalls,30);assert.equal(summarize([],[],0).averageCpuMs,null);console.log('recording statistics passed');
