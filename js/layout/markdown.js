// Local Markdown subset for project documentation. Escape all source HTML.
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function inline(s){return esc(s).split(/(`[^`]+`)/g).map((v,i)=>i%2?`<code>${v.slice(1,-1)}</code>`:v.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')).join('');}
const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
export function renderMarkdown(source){const lines=source.split(/\r?\n/);let out='',i=0;while(i<lines.length){const l=lines[i++];if(!l.trim())continue;
 if(/^```/.test(l)){let code=[];while(i<lines.length&&!/^```/.test(lines[i]))code.push(lines[i++]);if(i<lines.length)i++;out+=`<pre><code>${esc(code.join('\n'))}</code></pre>`;continue;}
 const h=l.match(/^(#{1,6})\s+(.*)$/);if(h){const n=h[1].length;out+=`<h${n}>${inline(h[2])}</h${n}>`;continue;}
 if(l.includes('|')&&/^\s*\|?[\s:|-]+\|[\s:|-]+$/.test(lines[i]||'')&&lines[i].includes('-')){i++;const head=cells(l),matrix=head.includes('Pending Approval');out+=`<div class="version-table-wrap"><table${matrix?' class="task-matrix"':''}><thead><tr>${head.map(v=>`<th>${inline(v)}</th>`).join('')}</tr></thead><tbody>`;while(i<lines.length&&lines[i].trim().startsWith('|')){out+='<tr>'+cells(lines[i++]).map((v,j)=>`<td${matrix&&j&&v==='✓'?` class="task-state state-${j}"`:''}>${inline(v)}</td>`).join('')+'</tr>';}out+='</tbody></table></div>';continue;}
 const item=l.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);if(item){const ordered=/^\s*\d+\./.test(l),tag=ordered?'ol':'ul';out+=`<${tag}><li>${inline(item[1])}</li>`;while(i<lines.length){const m=lines[i].match(ordered?/^\s*\d+\.\s+(.*)$/:/^\s*[-*]\s+(.*)$/);if(!m)break;i++;out+=`<li>${inline(m[1])}</li>`;}out+=`</${tag}>`;continue;}
 if(/^\s*---+\s*$/.test(l)){out+='<hr>';continue;}out+=`<p>${inline(l)}</p>`;
 }return out;}
