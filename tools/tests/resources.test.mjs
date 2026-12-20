import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { root } from './load-arkts.mjs';
const locales=['base','zh_CN','en_US','de_DE','es_ES','fr_FR','ja_JP','ko_KR'];
for(const name of ['entry','watch']){
  test(name+' languages define each visible ArkUI resource without duplicates',()=>{
    const dir=path.join(root,name,'src/main');
    const required=new Set();
    for(const file of fs.readdirSync(path.join(dir,'ets'),{recursive:true})){
      if(!file.endsWith('.ets')) continue;
      const source=fs.readFileSync(path.join(dir,'ets',file),'utf8');
      for(const match of source.matchAll(/\$r\('app\.string\.(\w+)'\)/g)) required.add(match[1]);
    }
    for(const locale of locales){
      const strings=JSON.parse(fs.readFileSync(path.join(dir,'resources',locale,'element/string.json'),'utf8')).string;
      const keys=new Map(strings.map(item=>[item.name,item.value]));
      assert.equal(keys.size,strings.length, locale+' duplicate keys');
      for(const key of required) {
        if(key==='app_name') continue; // AppScope supplies the bundle name.
        assert.ok(keys.get(key)?.trim(),locale+' missing '+key);
      }
    }
  });
}
