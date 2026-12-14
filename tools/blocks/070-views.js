// Leftover per-character views: blank counter, half split, raport PDF grid.

must(
  "x-blank-count",
  "for(let pe=0;pe<F;pe++)(re[pe]||\"-\")===\"-\"&&A++;",
  "for(let pe=0;pe<F;pe++)SDN04_CANON(SDN04_ROW(re,pe))===\"-\"&&A++;");

must(
  "x-half-compare",
  "D.forEach(Xe=>{const Je=Xe.jawabanSiswa||\"\",nt=Xe.kunciDipakai||\"\";Je[q]&&nt[q]&&Je[q]===nt[q]&&pe++});let ye=0;V.forEach(Xe=>{const Je=Xe.jawabanSiswa||\"\",nt=Xe.kunciDipakai||\"\";Je[q]&&nt[q]&&Je[q]===nt[q]&&ye++});",
  "var aaz=function(aa1){return SDN04_CHECK(SDN04_ROW(aa1.kunciDipakai||\"\",q),SDN04_ROW(aa1.jawabanSiswa||\"\",q))};D.forEach(Xe=>{aaz(Xe)&&pe++});let ye=0;V.forEach(Xe=>{aaz(Xe)&&ye++});");

must(
  "x-pdf-raport-rows",
  "const Le=je+1,Fe=pe[je]||\"-\",qe=ye[je]||\"-\";let Xe=\"Salah\",Je=[220,38,38];Fe===\"-\"?(Xe=\"Lewat\",Je=[100,116,139]):Fe===qe&&(Xe=\"Benar\",Je=[16,185,129]);",
  "const Le=je+1,Fe=SDN04_ROW(pe,je),qe=SDN04_ROW(ye,je);let Xe=\"Salah\",Je=[220,38,38];Fe===\"-\"?(Xe=\"Lewat\",Je=[100,116,139]):SDN04_CHECK(qe,Fe)&&(Xe=\"Benar\",Je=[16,185,129]);");

must(
  "x-detail-grid",
  "Y=(m,A)=>{const D=m.jawabanSiswa||\"\",V=[];for(let ne=0;ne<F;ne++){const q=D[ne]||\"-\",X=A[ne]||\"-\";let pe=\"skipped\";",
  "Y=(m,A)=>{const V=[];for(let ne=0;ne<F;ne++){const q=SDN04_ROW(m.jawabanSiswa||\"\",ne),X=SDN04_ROW(A,ne);let pe=SDN04_IS_EMPTY(q)?\"skipped\":SDN04_IS_EMPTY(X)?\"no_key\":SDN04_CHECK(X,q)?\"correct\":\"incorrect\";");

must(
  "x-keyboard-card",
  "const D=A+1,V=Ut===D,ne=re[A]||\"-\";",
  "const D=A+1,V=Ut===D,ne=SDN04_ROW(re,A);");

must(
  "x-item-blank",
  "let X=0;X<F;X++){const pe=Pr[X];if(!pe||pe===\"-\")",
  "let X=0;X<F;X++){const pe=SDN04_ROW(Pr,X);if(SDN04_IS_EMPTY(pe))");
