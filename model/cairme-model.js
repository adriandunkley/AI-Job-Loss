/* CAIRME research prototype, 2026-10-31. All coefficients are illustrative
   scenario assumptions, not fitted Caribbean employment probabilities. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CAIRME = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const countries = [
    ['Antigua and Barbuda','ATG',73,2024],['The Bahamas','BHS',92,2024],['Barbados','BRB',70,2024],
    ['Belize','BLZ',80,2024],['Cuba','CUB',70,2024],['Dominica','DMA',82,2024],
    ['Dominican Republic','DOM',91,2024],['Grenada','GRD',70,2024],['Guyana','GUY',83,2024],
    ['Haiti','HTI',48,2024],['Jamaica','JAM',90,2024],['Saint Kitts and Nevis','KNA',77,2024],
    ['Saint Lucia','LCA',68,2024],['Saint Vincent and the Grenadines','VCT',76,2024],
    ['Suriname','SUR',87,2023],['Trinidad and Tobago','TTO',82,2024]
  ].map(([name,code,internet,year])=>({name,code,internet,year}));
  const territories = ['Anguilla','Aruba','Bermuda','Bonaire','British Virgin Islands','Cayman Islands',
    'Curaçao','Guadeloupe','Martinique','Montserrat','Puerto Rico','Saba','Saint Barthélemy',
    'Saint Martin / Sint Maarten','Sint Eustatius','Turks and Caicos Islands','United States Virgin Islands'];
  const t=(name,weight,capability,feasibility,coupling,action)=>({name,weight,capability,feasibility,coupling,action});
  const roles={
    'Customer support / BPO':[
      t('Routine questions and scripts',35,.90,.85,.15,'Own complex cases and service recovery; document an escalation pathway.'),
      t('Account lookup and summaries',25,.85,.75,.25,'Learn to audit AI summaries against source records and privacy rules.'),
      t('Complaints and exceptions',25,.55,.60,.70,'Build judgment in complaints, fraud signals and vulnerable-customer support.'),
      t('Relationship and quality coaching',15,.40,.55,.75,'Coach colleagues on quality, empathy and verified handoffs.')],
    'Insurance claims':[
      t('Intake and document extraction',25,.90,.80,.20,'Review extracted fields against policy documents and original evidence.'),
      t('Triage and standard estimates',30,.75,.65,.40,'Specialise in exceptions, loss causation and difficult claims.'),
      t('Coverage decisions and disputes',30,.55,.50,.80,'Keep accountable human review and a documented appeal route.'),
      t('Customer and adjuster coordination',15,.45,.55,.75,'Strengthen field evidence and sensitive claimant communication.')],
    'Bank operations':[
      t('Reconciliation and routine processing',35,.80,.80,.25,'Own exception queues and verify automated reconciliations.'),
      t('Document and transaction review',25,.80,.70,.35,'Learn traceable review of alerts, source records and sanctions matches.'),
      t('Fraud and compliance exceptions',25,.55,.55,.80,'Build investigation and escalation judgment for unusual cases.'),
      t('Client resolution',15,.40,.50,.75,'Handle complex client needs and complaints.')],
    'Investment analysis':[
      t('Data gathering and first drafts',30,.85,.75,.20,'Verify sources, calculations and stale market data.'),
      t('Modelling and scenario analysis',30,.70,.65,.45,'Own model assumptions, sensitivity analysis and challenge.'),
      t('Investment judgment and governance',25,.45,.45,.85,'Document suitability, fiduciary reasoning and approval.'),
      t('Client communication',15,.45,.55,.70,'Translate uncertainty and trade-offs for clients.')],
    'Hotel reservations / tourism':[
      t('Bookings and routine enquiries',40,.90,.80,.15,'Move toward complex itineraries and service recovery.'),
      t('Pricing and availability updates',25,.75,.65,.30,'Validate exceptions, inventory and seasonal pricing.'),
      t('Guest experience and local advice',25,.40,.55,.75,'Build local knowledge and high-trust guest relationships.'),
      t('On-site coordination',10,.30,.35,.90,'Take ownership of live service coordination.')],
    'Teacher / trainer':[
      t('Lesson preparation and materials',25,.80,.75,.25,'Use AI for drafts, then check curriculum, accuracy and accessibility.'),
      t('Assessment and feedback drafts',25,.75,.55,.60,'Design authentic assessment and audit feedback for fairness.'),
      t('Classroom teaching',35,.35,.35,.90,'Strengthen facilitation and individual support.'),
      t('Pastoral and parent contact',15,.25,.30,.95,'Own safeguarding and family communication.')],
    'Nurse / care worker':[
      t('Records and scheduling',25,.80,.65,.35,'Check generated notes against observations and patient consent.'),
      t('Clinical assessment support',25,.60,.45,.85,'Develop clinical escalation and safety review skills.'),
      t('Hands-on care',35,.15,.20,.98,'Strengthen direct care and patient education.'),
      t('Team and family communication',15,.35,.40,.85,'Lead compassionate coordination and handoffs.')],
    'Agriculture / farm operations':[
      t('Planning and market records',25,.75,.55,.35,'Use forecasts with local weather, soil and price checks.'),
      t('Field monitoring and sorting',25,.50,.45,.65,'Learn practical sensor use and quality verification.'),
      t('Physical cultivation and harvest',40,.20,.20,.95,'Build resilient field operations and equipment care.'),
      t('Sales and supplier relationships',10,.45,.50,.75,'Diversify buyers and preserve customer trust.')],
    'Retail / cashier':[
      t('Transactions and stock entry',40,.80,.75,.25,'Learn inventory exceptions and payment-fraud spotting.'),
      t('Routine customer queries',25,.75,.70,.35,'Handle difficult returns and product suitability.'),
      t('Merchandising and physical stock',25,.35,.40,.85,'Own in-store merchandising and loss prevention.'),
      t('Customer relationships',10,.40,.50,.80,'Build repeat customer relationships.')],
    'Public administration':[
      t('Forms, summaries and correspondence',35,.85,.70,.25,'Verify outputs against records and retention rules.'),
      t('Case triage and records',25,.75,.60,.45,'Own evidence quality and explainable case handling.'),
      t('Eligibility and appeals',25,.50,.40,.90,'Keep accountable human decisions and appeal access.'),
      t('Community service',15,.35,.45,.85,'Build accessible, multilingual citizen support.')],
    'Software / IT':[
      t('Routine code and documentation',35,.85,.75,.25,'Own testing, security review and maintainability.'),
      t('Systems integration and debugging',30,.65,.55,.55,'Develop architecture and production incident skills.'),
      t('Security, reliability and governance',20,.45,.45,.85,'Lead threat modelling and audit trails.'),
      t('Stakeholder discovery',15,.40,.50,.80,'Translate business needs into accountable specifications.')],
    'Other / describe my tasks':[
      t('Routine digital work',30,.75,.65,.30,'Identify routine outputs to verify and improve.'),
      t('Analysis and decisions',25,.55,.50,.65,'Document decisions and test AI-assisted work.'),
      t('Human interaction',25,.35,.45,.80,'Develop relationships and exception handling.'),
      t('Physical or local work',20,.20,.30,.90,'Strengthen local, hands-on services.')]
  };
  const settings={
    adoption:{unlikely:[.12,.03,.28],possible:[.40,.20,.62],likely:[.68,.45,.88],unknown:[.50,.12,.86]},
    infrastructure:{limited:[.65,.40,.85],mixed:[.83,.65,1],strong:[1,.85,1],unknown:[.82,.45,1]},
    integration:{none:[.68,.45,.85],read:[.85,.65,1],write:[1,.85,1],unknown:[.85,.50,1]},
    response:{redeploy:[.10,.03,.22],growth:[.18,.06,.35],mixed:[.38,.18,.60],cuts:[.68,.45,.85],unknown:[.46,.10,.82]}
  };
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,Number(x)||0));
  function estimate(input){
    const tasks=input.tasks || roles[input.role] || roles['Other / describe my tasks'];
    const total=tasks.reduce((n,t)=>n+Math.max(0,+t.weight||0),0)||1;
    const rows=tasks.map(t=>({
      ...t,share:Math.max(0,+t.weight||0)/total,
      substitutable:clamp(t.capability)*clamp(t.feasibility)*(1-clamp(t.coupling))
    }));
    const S=rows.reduce((n,t)=>n+t.share*t.substitutable,0);
    const get=(key)=>settings[key][input[key]]||settings[key].unknown;
    const A=get('adoption'),I=get('infrastructure'),G=get('integration'),R=get('response');
    const remote=input.remote === 'yes' ? 1.12 : input.remote === 'no' ? .90 : 1;
    // Cap after multiplying: remote outsourcing can matter even where local infrastructure is weak.
    const calc=(i)=>clamp(A[i]*I[i]*G[i]*remote)*S*R[i];
    return {central:calc(0),low:calc(1),high:calc(2),substitution:S,
      rows:rows.map(t=>({...t,contribution:t.share*t.substitutable})).sort((a,b)=>b.contribution-a.contribution),
      unknowns:['adoption','infrastructure','integration','response'].filter(k=>!input[k]||input[k]==='unknown'),
      assumptions:{adoption:A,infrastructure:I,integration:G,response:R,remote}};
  }
  return {countries,territories,roles,settings,estimate};
});

