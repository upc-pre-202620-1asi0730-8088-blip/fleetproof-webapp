import Papa from 'papaparse';
const required=['plate','type','site','owner'];
const allowed=new Set([...required,'risk']);
export function planVehicleCsv(text,existing=[]) {
  if(!text.trim()) throw new Error('emptyFile');
  const parsed=Papa.parse(text.replace(/^\uFEFF/,''),{header:true,skipEmptyLines:'greedy',transformHeader:key=>key.trim().toLowerCase()});
  if(required.some(key=>!parsed.meta.fields?.includes(key)) || parsed.meta.fields.some(key=>!allowed.has(key)) || Object.keys(parsed.meta.renamedHeaders||{}).length) throw new Error('headers');
  if(parsed.data.length>500) throw new Error('tooManyRows');
  if(!parsed.data.length) throw new Error('emptyFile');
  if(parsed.errors.some(error=>error.type!=='FieldMismatch')) throw new Error('malformed');
  const malformed=new Set(parsed.errors.map(error=>error.row));
  const seen=new Set(existing.map(value=>String(value).trim().toUpperCase()));
  const rows=[],rejected=[];
  parsed.data.forEach((row,index)=>{
    const rowNumber=index+2;
    const fail=code=>rejected.push({rowNumber,code});
    if(malformed.has(index)) return fail('columns');
    if(required.some(key=>typeof row[key]!=='string'||!row[key].trim())) return fail('required');
    const vehicle=Object.fromEntries(required.map(key=>[key,row[key].trim()]));
    vehicle.plate=vehicle.plate.toUpperCase(); vehicle.risk=row.risk?.trim().toLowerCase()||'low';
    if(!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(vehicle.plate)) return fail('plate');
    if(vehicle.type.length>80||vehicle.site.length>100||vehicle.owner.length>120) return fail('length');
    if(!['low','medium','high'].includes(vehicle.risk)) return fail('risk');
    if(seen.has(vehicle.plate)) return fail('duplicate');
    seen.add(vehicle.plate); rows.push({rowNumber,vehicle});
  });
  return {rows,rejected,total:parsed.data.length};
}
export async function importVehiclePlan(plan,save) {
  let accepted=0; const rejected=[...plan.rejected];
  for(const [index,row] of plan.rows.entries()) {
    try { await save(row.vehicle); accepted++; }
    catch(error) {
      rejected.push({rowNumber:row.rowNumber,code:error.response?.status===409?'duplicate':'saveFailed'});
      if(!error.response || [401,403].includes(error.response.status)) {
        rejected.push(...plan.rows.slice(index+1).map(item=>({rowNumber:item.rowNumber,code:'notAttempted'})));break;
      }
    }
  }
  return {accepted,rejected:rejected.sort((a,b)=>a.rowNumber-b.rowNumber),total:plan.total};
}
