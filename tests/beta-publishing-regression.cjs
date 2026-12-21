'use strict';
const {test}=require('node:test');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
test('generated Beta artifacts exactly match their pinned sources',()=>{
 execFileSync(process.execPath,[path.join(__dirname,'../beta/build.cjs'),'--check']);
});
require('../beta/release-regression.cjs');
require('../beta/editor-regression.cjs');
