/* CAIRME country scenario, 2026-10-31. Source observations are separate from model assumptions.
   Employment shares: World Bank WDI / ILOEST 2025, SL.AGR.EMPL.ZS, SL.IND.EMPL.ZS,
   SL.SRV.EMPL.ZS, accessed 2026-10-31; internet use: IT.NET.USER.ZS, 2024 except SUR 2023.
   CC BY 4.0. Missing ILOEST sector shares remain null. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./cairme-model.js'));else root.CAIRME_COUNTRY=factory(root.CAIRME);})(typeof globalThis!=='undefined'?globalThis:this,function(M){
  'use strict';
  const raw={
    ATG:null,BHS:[.7749709105122,14.7900390405635,84.4354393074231],
    BRB:[1.24533440580262,16.1717079779015,82.5829576162959],
    BLZ:[16.1329308733263,15.3488482856752,68.5182208409985],
    CUB:[15.5279603346471,16.9089579880263,67.5630816773266],DMA:null,
    DOM:[7.00888333168325,18.9706856552867,74.0204119000483],GRD:null,
    GUY:[12.2137112617045,31.0942514507846,56.6920372875109],
    HTI:[46.6145273090021,8.80043026686365,44.5850424241342],
    JAM:[13.9407748671765,17.1305898214937,68.9286353113298],KNA:null,
    LCA:[7.47352200711867,16.2101744943137,76.3163034985676],
    VCT:[9.07480180814574,21.1321354746383,69.7907911773391],
    SUR:[6.97515444080613,26.1034500219424,66.9213955372514],
    TTO:[4.49480655681181,24.180757682417,71.3244357607712]
  };
  const sectorNames=['Agriculture','Industry','Services'];
  const manufacturing=[
    {name:'Planning and records',weight:20,capability:.75,feasibility:.65,coupling:.35},
    {name:'Quality inspection and analysis',weight:25,capability:.60,feasibility:.55,coupling:.55},
    {name:'Physical production and maintenance',weight:40,capability:.25,feasibility:.30,coupling:.90},
    {name:'Coordination and procurement',weight:15,capability:.60,feasibility:.60,coupling:.55}
  ];
  function taskRates(tasks){const total=tasks.reduce((a,t)=>a+t.weight,0);return tasks.reduce((a,t)=>{let e=t.weight/total*t.capability*t.feasibility;a.exposure+=e;a.substitution+=e*(1-t.coupling);a.augmentation+=e*t.coupling;return a;},{exposure:0,substitution:0,augmentation:0});}
  const serviceRoles=['Customer support / BPO','Insurance claims','Bank operations','Investment analysis','Hotel reservations / tourism','Teacher / trainer','Nurse / care worker','Retail / cashier','Public administration','Software / IT'];
  const service=serviceRoles.map(r=>taskRates(M.roles[r])).reduce((a,v)=>({exposure:a.exposure+v.exposure/serviceRoles.length,substitution:a.substitution+v.substitution/serviceRoles.length,augmentation:a.augmentation+v.augmentation/serviceRoles.length}),{exposure:0,substitution:0,augmentation:0});
  const sectorTasks=[taskRates(M.roles['Agriculture / farm operations']),taskRates(manufacturing),service];
  const countries=M.countries.map(c=>({...c,shares:raw[c.code]||null}));
  // Five-year adoption is extrapolated from an explicit access proxy and annual growth assumption.
  // Internet use is population access, not observed employer AI adoption. It has a deliberately
  // bounded role; all factors below are scenario choices, not estimated causal parameters.
  const params={initialBase:.12,initialAccessWeight:.18,annualGrowth:.15,reduction:.45,creationCapture:.30};
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  function seeded(seed){let x=seed>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
  function project(c,scenario='central',draws=1600){
    if(!c||!c.shares)return null;
    const share=c.shares.map(v=>v/100),initial=params.initialBase+params.initialAccessWeight*c.internet/100;
    const mult=scenario==='faster'?1.25:scenario==='slower'?.75:1;
    function one(growth,reduction,capture,taskScale){
      const adoption=clamp(initial*Math.pow(1+growth,5)*mult,0,1);
      const sectors=share.map((w,i)=>({name:sectorNames[i],employmentShare:w,
        displaced:w*adoption*reduction*sectorTasks[i].substitution*taskScale,
        created:w*adoption*capture*sectorTasks[i].augmentation*taskScale,
        substitution:sectorTasks[i].substitution,augmentation:sectorTasks[i].augmentation}));
      return {adoption,sectors,displaced:sectors.reduce((a,s)=>a+s.displaced,0),created:sectors.reduce((a,s)=>a+s.created,0)};
    }
    const central=one(params.annualGrowth,params.reduction,params.creationCapture,1);
    const rng=seeded([...c.code].reduce((a,x)=>a*31+x.charCodeAt(0),scenario.length));
    const d=[],j=[];
    for(let i=0;i<draws;i++){
      const o=one(.08+.16*rng(),.28+.35*rng(),.15+.35*rng(),.72+.56*rng());
      d.push(o.displaced);j.push(o.created);
    }
    d.sort((a,b)=>a-b);j.sort((a,b)=>a-b);
    const q=(x,p)=>x[Math.floor((x.length-1)*p)];
    return {...central,interval:[q(d,.1),q(d,.9)],creationInterval:[q(j,.1),q(j,.9)],simulationDraws:draws};
  }
  return {countries,sectorNames,sectorTasks,manufacturing,params,project,taskRates};
});

