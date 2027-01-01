const {R}=require('./replay.js'); for(const k in R.cases) console.log(k,JSON.stringify(R.cases[k].find(c=>c.RQ[0]).RQ[0].q.S).slice(0,900));
