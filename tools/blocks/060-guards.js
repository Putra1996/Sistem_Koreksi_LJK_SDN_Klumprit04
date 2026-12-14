// Save guard works on per-number rows instead of single characters.

must(
  "save-guard",
  "const m=[];for(let A=0;A<F;A++)(re[A]||\"-\")===\"-\"&&m.push(A+1);if(m.length>0){ro(m),Jt(!0);return}fc()",
  "const m=[];SDN04_SPLIT(re,F).forEach(function(x,i2){SDN04_CANON(x)===\"-\"&&m.push(i2+1)});if(m.length>0){ro(m),Jt(!0);return}fc()");
