const fs=require('fs');const L=require('../engine-lab/lib');const f=L.CACHE+'/model-int8.onnx';fs.copyFileSync(f,process.env.OUT+'/model-int8.onnx');console.log(fs.statSync(f).size);process.exit(0);
